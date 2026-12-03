import { LIBRARY } from '../data/books';
import { ALL_IDS } from '../data/people';
import { resolveEvents } from '../engine/events';
import { ctx, getState, setState, type Ctx, type Tab, type Theme } from '../state';
import type { Sojourn, TextId } from '../types';
import { PRESETS, applyPreset } from './explorer';
import { bottomCounts } from './panels';
import { setYear } from './timeline';
import { selectAny } from './views';
import { $, ICON, esc, nm, relLabel } from './util';

export const SHELL = `
<div class="app" id="app-root">
  <header class="titlebar">
    <span class="brand"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 7h10M6 12h15M3 17h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span id="brand"></span></span>
    <button type="button" class="cmdbox" id="open-palette">${ICON.search}<span id="cmd-hint"></span><kbd>Ctrl K</kbd></button>
    <div class="tb-right">
      <button type="button" class="icon-btn" id="tg-theme"></button>
      <div class="seg sm" role="group" aria-label="Language / Idioma"><button type="button" data-lang="en">EN</button><button type="button" data-lang="pt">PT</button></div>
      <button type="button" class="icon-btn" id="tg-side">${ICON.panelLeft}</button>
      <button type="button" class="icon-btn" id="tg-bottom">${ICON.panelBottom}</button>
      <button type="button" class="icon-btn" id="tg-insp">${ICON.panelRight}</button>
    </div>
  </header>
  <div class="workbench" id="wb">
    <nav class="activity" aria-label="Views">
      <button type="button" class="act" data-side="explorer">${ICON.explorer}</button>
      <button type="button" class="act" data-side="settings">${ICON.settings}</button>
      <span class="grow"></span>
      <button type="button" class="act" id="act-method">${ICON.method}</button>
    </nav>
    <aside class="sidebar" id="sidebar"><section id="explorer-view" class="side-view"></section><section id="settings-view" class="side-view"></section></aside>
    <div class="split v" id="split-side" role="separator" aria-orientation="vertical"></div>
    <main class="center">
      <div class="tabs" role="tablist" id="tabs"></div>
      <div class="editor">
        <section id="view-timeline" class="view" role="tabpanel"></section>
        <section id="view-compare" class="view" role="tabpanel"></section>
        <section id="view-table" class="view" role="tabpanel"></section>
        <section id="view-about" class="view scroll" role="tabpanel"></section>
      </div>
      <div class="split h" id="split-bottom" role="separator" aria-orientation="horizontal"></div>
      <section class="bottom" id="bottom"><div class="ptabs" role="tablist" id="ptabs"></div><div class="pbody" id="pbody"></div></section>
    </main>
    <div class="split v" id="split-insp" role="separator" aria-orientation="vertical"></div>
    <aside class="inspector" id="inspector"><div class="pane-head"><span id="insp-title"></span><button type="button" class="icon-btn sm" id="insp-close"></button></div><div class="insp-body" id="insp-body"></div></aside>
    <div class="scrim" id="scrim"></div>
  </div>
  <footer class="statusbar" id="statusbar"></footer>
  <div class="palette-wrap" id="palette" hidden>
    <div class="palette" role="dialog" aria-modal="true" aria-labelledby="pal-input">
      <input type="text" id="pal-input" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="pal-list">
      <ul id="pal-list" role="listbox"></ul>
    </div>
  </div>
  <div id="toast" class="toast" role="status" hidden></div>
</div>`;

const narrow = () => window.matchMedia('(max-width: 820px)').matches;

/* Colors. The page host may set data-theme on <html> itself; "auto" restores what it set. */
const root = document.documentElement;
const hostTheme = root.getAttribute('data-theme');
const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches;
export function effectiveTheme(t: Theme): 'light' | 'dark' {
  if (t !== 'auto') return t;
  if (hostTheme === 'light' || hostTheme === 'dark') return hostTheme;
  return systemDark() ? 'dark' : 'light';
}
function applyTheme(t: Theme) {
  const want = t === 'auto' ? hostTheme : t;
  if (want == null) root.removeAttribute('data-theme');
  else if (root.getAttribute('data-theme') !== want) root.setAttribute('data-theme', want);
}

export function mountShell() {
  document.querySelectorAll<HTMLElement>('[data-lang]').forEach(b => { b.onclick = () => setState({ lang: b.dataset.lang as 'en' | 'pt' }); });
  document.querySelectorAll<HTMLElement>('[data-side]').forEach(b => {
    b.onclick = () => setState(s => ({ side: s.side === b.dataset.side ? null : b.dataset.side as 'explorer' | 'settings' }));
  });
  $('act-method').onclick = () => setState({ tab: 'about', ...(narrow() ? { side: null } : {}) });
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (getState().theme === 'auto') setState({}); });
  $('tg-theme').onclick = () => setState({ theme: effectiveTheme(getState().theme) === 'dark' ? 'light' : 'dark' });
  $('tg-side').onclick = () => setState(s => ({ side: s.side ? null : 'explorer' }));
  $('tg-bottom').onclick = () => setState(s => ({ bottom: !s.bottom }));
  $('tg-insp').onclick = () => setState(s => ({ inspector: !s.inspector }));
  $('scrim').onclick = () => setState({ side: null, inspector: false });
  $('tabs').onclick = e => {
    const t = (e.target as Element).closest<HTMLElement>('[data-tab]');
    if (t) setState({ tab: t.dataset.tab as Tab });
  };
  $('tabs').onkeydown = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const order: Tab[] = ['timeline', 'compare', 'table', 'about'];
    const i = order.indexOf(getState().tab);
    const next = order[(i + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length];
    setState({ tab: next });
    requestAnimationFrame(() => $(`tab-${next}`).focus());
  };
  $('statusbar').onclick = e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-st]');
    if (!b) return;
    const s = getState();
    const k = b.dataset.st;
    if (k === 'text') { const o: TextId[] = ['mt', 'lxx', 'sp']; setState({ text: o[(o.indexOf(s.text) + 1) % 3] }); }
    if (k === 'soj') { const o: Sojourn[] = ['auto', 'egypt', 'canaan']; setState({ sojourn: o[(o.indexOf(s.sojourn) + 1) % 3] }); }
    if (k === 'people') setState({ side: 'explorer' });
    if (k === 'year') setState({ bottom: true, bottomTab: 'alive' });
    if (k === 'problems') setState({ bottom: true, bottomTab: 'problems' });
    if (k === 'lang') setState({ lang: s.lang === 'en' ? 'pt' : 'en' });
    if (k === 'palette') openPalette();
  };
  mountSplitters();
  mountPalette();
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'k' || (e.shiftKey && k === 'p'))) { e.preventDefault(); openPalette(); }
    else if (e.key === 'Escape' && !$('palette').hidden) closePalette();
    else if (e.key === 'Escape' && narrow()) setState({ side: null, inspector: false });
  });
}

export function updateShell(x: Ctx = ctx()) {
  const { s, L, c } = x;
  document.documentElement.lang = s.lang === 'pt' ? 'pt-BR' : 'en';
  applyTheme(s.theme);
  const dark = effectiveTheme(s.theme) === 'dark';
  const tl = dark ? L.toLight : L.toDark;
  $('tg-theme').innerHTML = dark ? ICON.sun : ICON.moon; $('tg-theme').title = tl; $('tg-theme').setAttribute('aria-label', tl);
  document.title = L.docTitle;
  $('brand').textContent = L.app;
  $('cmd-hint').textContent = L.search;
  document.querySelectorAll<HTMLElement>('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === s.lang)));
  const sideLabels: Record<string, string> = { explorer: L.explorer, settings: L.settings };
  document.querySelectorAll<HTMLElement>('[data-side]').forEach(b => {
    const on = s.side === b.dataset.side;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    b.title = sideLabels[b.dataset.side!]; b.setAttribute('aria-label', b.title);
  });
  $('act-method').title = L.method; $('act-method').setAttribute('aria-label', L.method);
  $('act-method').classList.toggle('on', s.tab === 'about');
  const tg: [string, boolean, string][] = [['tg-side', !!s.side, L.cmd.sidebar], ['tg-bottom', s.bottom, L.cmd.bottom], ['tg-insp', s.inspector, L.cmd.inspector]];
  tg.forEach(([id, on, label]) => { $(id).classList.toggle('on', on); $(id).setAttribute('aria-pressed', String(on)); $(id).title = label; $(id).setAttribute('aria-label', label); });

  // layout
  const wb = $('wb');
  $('explorer-view').hidden = s.side !== 'explorer';
  $('settings-view').hidden = s.side !== 'settings';
  wb.classList.toggle('side-open', !!s.side);
  wb.classList.toggle('insp-open', s.inspector);
  wb.classList.toggle('bottom-open', s.bottom);
  wb.style.setProperty('--sideW', `${s.sideW}px`);
  wb.style.setProperty('--inspW', `${s.inspW}px`);
  wb.style.setProperty('--bottomH', `${s.bottomH}px`);

  const icons: Record<Tab, string> = { timeline: ICON.timeline, compare: ICON.compare, table: ICON.table, about: ICON.method };
  $('tabs').innerHTML = (Object.keys(icons) as Tab[]).map(t => `<button type="button" role="tab" id="tab-${t}" class="tab${s.tab === t ? ' on' : ''}" aria-selected="${s.tab === t}" tabindex="${s.tab === t ? 0 : -1}" data-tab="${t}">${icons[t]}<span>${esc(L.tabs[t])}</span></button>`).join('');
  (['timeline', 'compare', 'table', 'about'] as Tab[]).forEach(t => { $(`view-${t}`).hidden = s.tab !== t; });

  // status bar
  const { probs } = bottomCounts(x);
  const w = probs.filter(p => p.sev === 'warn').length;
  const st = (k: string, html: string, title = '') => `<button type="button" class="st" data-st="${k}"${title ? ` title="${esc(title)}"` : ''}>${html}</button>`;
  $('statusbar').innerHTML = `<div class="st-l">
      ${st('text', `<i class="sq" style="--c:var(--tx-${s.text})"></i>${esc(L.texts[s.text])}`, L.text)}
      ${st('soj', `${esc(L.sojShort)} · ${esc(L.sojOpt[s.sojourn])}`, L.soj)}
      ${st('people', esc(L.status.people(s.included.length, ALL_IDS.length)), L.explorer)}
    </div><div class="st-r">
      ${st('year', `${L.am} ${s.year} · ${esc(relLabel(s.year, c, L))}`, L.bottom.alive)}
      ${st('problems', `${ICON.warn}<span>${w}</span>${ICON.info}<span>${probs.length - w}</span>`, L.bottom.problems)}
      ${st('palette', esc(L.shortcuts))}
      ${st('lang', s.lang.toUpperCase(), L.language)}
    </div>`;
}

/* ---------- resizable panels ---------- */
function mountSplitters() {
  const drag = (id: string, onMove: (dx: number, dy: number, start: { sideW: number; inspW: number; bottomH: number }) => Partial<Record<'sideW' | 'inspW' | 'bottomH', number>>) => {
    const el = $(id);
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('dragging');
      const s0 = getState(); const start = { sideW: s0.sideW, inspW: s0.inspW, bottomH: s0.bottomH };
      const x0 = e.clientX, y0 = e.clientY; let last: Partial<Record<string, number>> = {};
      const move = (ev: PointerEvent) => {
        last = onMove(ev.clientX - x0, ev.clientY - y0, start);
        Object.entries(last).forEach(([k, v]) => $('wb').style.setProperty(`--${k}`, `${v}px`));
      };
      const up = () => { el.classList.remove('dragging'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); if (Object.keys(last).length) setState(last); };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
    });
  };
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  drag('split-side', (dx, _dy, s) => ({ sideW: clamp(s.sideW + dx, 200, 520) }));
  drag('split-insp', (dx, _dy, s) => ({ inspW: clamp(s.inspW - dx, 260, 640) }));
  drag('split-bottom', (_dx, dy, s) => ({ bottomH: clamp(s.bottomH - dy, 90, Math.round(window.innerHeight * 0.65)) }));
}

/* ---------- command palette ---------- */
interface Item { kind: 'cmd' | 'person' | 'book' | 'event'; label: string; hint?: string; run: () => void }
let items: Item[] = [];
let active = 0;

function buildItems(x: Ctx): Item[] {
  const { L, s, all, c } = x;
  const out: Item[] = [];
  (['mt', 'lxx', 'sp'] as TextId[]).forEach(t => out.push({ kind: 'cmd', label: L.cmd.text(L.texts[t]), run: () => setState({ text: t }) }));
  (['auto', 'egypt', 'canaan'] as Sojourn[]).forEach(o => out.push({ kind: 'cmd', label: L.cmd.soj(L.sojOpt[o]), run: () => setState({ sojourn: o }) }));
  (['am', 'fl'] as const).forEach(a => out.push({ kind: 'cmd', label: L.cmd.axis(L.axisOpt[a]), run: () => setState({ axis: a }) }));
  (['auto', 'light', 'dark'] as Theme[]).forEach(t => out.push({ kind: 'cmd', label: L.cmd.theme(L.themeOpt[t]), run: () => setState({ theme: t }) }));
  out.push({ kind: 'cmd', label: L.cmd.lang, run: () => setState({ lang: s.lang === 'en' ? 'pt' : 'en' }) });
  (['timeline', 'compare', 'table', 'about'] as Tab[]).forEach(t => out.push({ kind: 'cmd', label: L.cmd.tab(L.tabs[t]), run: () => setState({ tab: t }) }));
  Object.keys(PRESETS).forEach(k => out.push({ kind: 'cmd', label: L.cmd.preset((L.preset as Record<string, string>)[k]), run: () => applyPreset(k) }));
  out.push({ kind: 'cmd', label: L.cmd.fit, run: () => setState({ domain: 'fit', tab: 'timeline' }) });
  out.push({ kind: 'cmd', label: L.cmd.none, run: () => setState({ included: [] }) });
  out.push({ kind: 'cmd', label: L.cmd.bottom, run: () => setState({ bottom: !s.bottom }) });
  out.push({ kind: 'cmd', label: L.cmd.inspector, run: () => setState({ inspector: !s.inspector }) });
  out.push({ kind: 'cmd', label: L.cmd.sidebar, run: () => setState({ side: s.side ? null : 'explorer' }) });
  const seen = new Set<string>();
  [all.mt, all.lxx].forEach(ch => ch.people.forEach(p => {
    if (seen.has(p.id)) return; seen.add(p.id);
    out.push({ kind: 'person', label: nm(p, s.lang), hint: `${p.n[s.lang === 'pt' ? 0 : 1]} · AM ${c.byId[p.id]?.b ?? p.b}`, run: () => { selectAny(p.id); if (!getState().included.includes(p.id)) setState(st => ({ included: [...st.included, p.id] })); } });
  }));
  LIBRARY.forEach(b => out.push({
    kind: 'book', label: b.name[s.lang], hint: b.name[s.lang === 'pt' ? 'en' : 'pt'],
    run: () => setState({ included: [...all.mt.people, ...all.lxx.people].filter(p => p.book === b.id).map(p => p.id).filter((v, i, a) => a.indexOf(v) === i), domain: 'fit', side: narrow() ? null : 'explorer' }),
  }));
  resolveEvents(c, s.lang).forEach(e => out.push({ kind: 'event', label: e.text, hint: `${L.am} ${e.approx ? '~' : ''}${e.y}`, run: () => { setYear(e.y); setState({ tab: 'timeline' }); } }));
  return out;
}

function mountPalette() {
  $('open-palette').onclick = openPalette;
  $('palette').addEventListener('mousedown', e => { if (e.target === $('palette')) closePalette(); });
  const input = $<HTMLInputElement>('pal-input');
  input.oninput = () => { active = 0; renderPalette(); };
  input.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, shown().length - 1); renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); renderPalette(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(active); }
  };
  $('pal-list').addEventListener('click', e => {
    const li = (e.target as Element).closest<HTMLElement>('[data-i]');
    if (li) run(+li.dataset.i!);
  });
}
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function shown() {
  const q = norm($<HTMLInputElement>('pal-input').value.trim());
  const list = q ? items.filter(i => norm(i.label + ' ' + (i.hint ?? '')).includes(q)) : items.filter(i => i.kind !== 'event');
  return list.slice(0, 60);
}
function renderPalette() {
  const L = ctx().L;
  const list = shown();
  $('pal-list').innerHTML = list.length ? list.map((it, i) => `<li role="option" id="pal-${i}" data-i="${i}" aria-selected="${i === active}" class="${i === active ? 'on' : ''}"><span class="k">${esc(L.palette.kinds[it.kind])}</span><span class="l">${esc(it.label)}</span>${it.hint ? `<span class="h">${esc(it.hint)}</span>` : ''}</li>`).join('') : `<li class="none">${esc(L.palette.none)}</li>`;
  $('pal-input').setAttribute('aria-activedescendant', `pal-${active}`);
  document.getElementById(`pal-${active}`)?.scrollIntoView({ block: 'nearest' });
}
function run(i: number) {
  const it = shown()[i]; if (!it) return;
  closePalette(); it.run();
}
export function openPalette() {
  const x = ctx();
  items = buildItems(x); active = 0;
  const input = $<HTMLInputElement>('pal-input');
  input.value = ''; input.placeholder = x.L.palette.placeholder;
  $('palette').hidden = false; renderPalette(); input.focus();
}
function closePalette() { $('palette').hidden = true; }
