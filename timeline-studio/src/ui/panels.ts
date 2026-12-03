import { noteFor } from '../data/notes';
import { GENESIS } from '../data/people';
import { TEXTS, inFadeZone, isAlive, overlap } from '../engine/chronology';
import { resolveEvents } from '../engine/events';
import { problemsFor } from '../engine/problems';
import { ctx, setState, type BottomTab, type Ctx } from '../state';
import { selectPerson } from './explorer';
import { setYear } from './timeline';
import { eachTable, selectAny } from './views';
import { $, COLOR, ICON, ageText, esc, nm, refLink, refLinks, relLabel } from './util';

/* ---------- Inspector ---------- */
export function mountInspector() {
  $('insp-close').innerHTML = ICON.close;
  $('insp-close').onclick = () => setState({ inspector: false });
  $('insp-body').addEventListener('click', e => {
    const t = e.target as Element;
    const go = t.closest<HTMLElement>('[data-go]');
    if (go) { e.preventDefault(); selectAny(go.dataset.go!); return; }
    const inc = t.closest<HTMLElement>('[data-include]');
    if (inc) {
      const id = inc.dataset.include!;
      setState(s => ({ included: s.included.includes(id) ? s.included.filter(x => x !== id) : [...s.included, id] }));
      return;
    }
    const st = t.closest<HTMLElement>('[data-settext]');
    if (st) setState({ text: st.dataset.settext as any });
  });
}

export function updateInspector(x: Ctx = ctx()) {
  const { s, L, c, all, inc } = x;
  $('insp-title').textContent = L.inspector;
  $('insp-close').title = L.close; $('insp-close').setAttribute('aria-label', L.close);
  const body = $('insp-body');
  const id = s.sel;
  const any = id ? (c.byId[id] || all.mt.byId[id] || all.lxx.byId[id] || all.sp.byId[id]) : null;
  if (!id || !any) { body.innerHTML = `<p class="empty">${esc(L.emptyInspector)}</p>`; return; }
  const p = c.byId[id];
  const included = inc.has(id);
  const incBtn = `<button type="button" class="txt-btn${included ? '' : ' primary'}" data-include="${id}">${esc(included ? L.exclude : L.include)}</button>`;
  if (!p) {
    const tx = TEXTS.find(t => all[t].byId[id])!;
    body.innerHTML = `<div class="d-head"><h2>${esc(nm(any, s.lang))}</h2></div>
      <p class="note">${esc(L.problems.only(L.tShort[tx]))}</p>
      <button type="button" class="txt-btn primary" data-settext="${tx}">${esc(L.cmd.text(L.texts[tx]))}</button>
      <p class="mini-label">${esc(L.inEach)}</p><div class="table-scroll">${eachTable(x, id)}</div>`;
    return;
  }
  const f = p.f ? c.byId[p.f] : null;
  const raw = GENESIS.find(g => g.id === id);
  let calc = '';
  if (f) calc = (raw?.fa === 500 && p.approx) ? L.approxCalc(nm(f, s.lang), nm(p, s.lang)) : L.calc(nm(f, s.lang), p.fa!, nm(p, s.lang));
  const note = noteFor(id, c, s.lang);
  const cont = c.people.filter(o => o !== p && !o.era).map(o => ({ o, ov: overlap(p, o) })).filter(v => v.ov > 0).sort((a, b) => b.ov - a.ov);
  const fact = (dt: string, dd: string, sub = '') => `<div class="fact"><dt>${esc(dt)}</dt><dd>${dd}</dd>${sub ? `<dd class="sub">${esc(sub)}</dd>` : ''}</div>`;
  const pre = p.approx ? '~' : '';
  body.innerHTML = `
    <div class="d-head"><h2>${esc(nm(p, s.lang))}</h2><span class="pill" style="--c:${p.era ? 'var(--accent)' : COLOR[p.cat]}">${esc(L.cats[p.cat])}</span></div>
    <div class="d-actions">${incBtn}<button type="button" class="txt-btn" data-go-year="${p.b}">${esc(L.am)} ${p.b} →</button></div>
    <dl class="facts">
      ${p.nob ? fact(L.bornL, esc(L.notRec), `${L.firstKnown}: AM ${p.b}`) : fact(p.era ? L.startL : L.bornL, `${pre}AM ${p.b}`, relLabel(p.b, c, L))}
      ${p.act ? fact(L.activeL, `${pre}AM ${p.b}–${p.d ?? p.last}`, p.bc ? pre + L.bcFmt(p.bc[0], p.bc[1]) : '') : ''}
      ${p.rg ? fact(p.realm || p.id === 'david' ? L.reignL : L.judgedL, `AM ${p.rg[0]}–${p.rg[1]}`, p.bc ? L.bcFmt(p.bc[0], p.bc[1]) : '') : ''}
      ${fact(p.era ? L.endL : L.diedL, p.d != null ? `${pre}AM ${p.d}` : esc(L.notRec), p.d != null ? relLabel(p.d, c, L) : `${L.lastSeen}: AM ${p.last}`)}
      ${fact(p.era ? L.lengthL : L.lifespan, p.d != null && !p.nob ? `${pre}${p.d - p.b} ${esc(L.years)}` : '—')}
      ${f ? fact(L.father, `<a href="#" data-go="${f.id}">${esc(nm(f, s.lang))}</a>`, `${L.atBirth}: ${pre}${p.fa}`) : ''}
    </dl>
    ${calc ? `<p class="note">${esc(calc)}</p>` : ''}
    ${note ? `<p class="note">${esc(note)}</p>` : ''}
    <p class="mini-label">${esc(L.inEach)}</p>
    <div class="table-scroll">${eachTable(x, id)}</div>
    <p class="mini-label">${esc(L.refs)}</p>
    <div class="refs">${p.refs.map(r => refLink(r, s.lang, L, s.text === 'lxx')).join('')}</div>
    ${cont.length ? `<p class="mini-label">${esc(L.contemp)}</p>
    <div class="contemp">${cont.map(v => `<button type="button" data-go="${v.o.id}"${inc.has(v.o.id) ? '' : ' class="dim"'}><span>${esc(nm(v.o, s.lang))}</span><span class="num">${v.o.d == null || p.d == null || v.o.approx || p.approx ? '≈' : ''}${v.ov}</span></button>`).join('')}</div>` : ''}`;
  body.querySelector<HTMLElement>('[data-go-year]')!.onclick = () => setYear(p.b);
}

/* ---------- Bottom panel: alive, events, notes & problems ---------- */
export function mountBottom() {
  $('ptabs').addEventListener('click', e => {
    const t = (e.target as Element).closest<HTMLElement>('[data-ptab]');
    if (t) setState({ bottomTab: t.dataset.ptab as BottomTab, bottom: true });
    if ((e.target as Element).closest('#bottom-hide')) setState({ bottom: false });
  });
  $('pbody').addEventListener('click', e => {
    const t = e.target as Element;
    if (t.closest('a')) return;
    const y = t.closest<HTMLElement>('[data-year]'); if (y) { setYear(+y.dataset.year!); return; }
    const p = t.closest<HTMLElement>('[data-id]'); if (p) selectPerson(p.dataset.id!);
  });
}

export function bottomCounts(x: Ctx) {
  const ps = x.c.people.filter(p => x.inc.has(p.id));
  const events = resolveEvents(x.c, x.s.lang, x.inc);
  const probs = problemsFor(x.s.included, x.all, x.s.text, x.s.lang);
  const alive = ps.filter(p => isAlive(p, x.s.year));
  return { ps, events, probs, alive };
}

export function updateBottom(x: Ctx = ctx()) {
  const { s, L, c } = x;
  const { ps, events, probs, alive } = bottomCounts(x);
  const tab = (k: BottomTab, label: string, n: number) => `<button type="button" role="tab" class="ptab${s.bottomTab === k ? ' on' : ''}" aria-selected="${s.bottomTab === k}" data-ptab="${k}">${esc(label)}<span class="badge">${n}</span></button>`;
  $('ptabs').innerHTML = tab('alive', `${L.bottom.alive} · ${L.am} ${s.year}`, alive.length) + tab('events', L.bottom.events, events.length) + tab('problems', L.bottom.problems, probs.length)
    + `<button type="button" class="icon-btn sm push" id="bottom-hide" title="${esc(L.hidePanel)}" aria-label="${esc(L.hidePanel)}">${ICON.close}</button>`;
  const body = $('pbody'); const top = body.scrollTop;
  if (s.bottomTab === 'alive') {
    const y = s.year;
    const fade = ps.filter(p => inFadeZone(p, y));
    const eras = ps.filter(p => p.era && p.b <= y && y < (p.d ?? 0));
    const dead = ps.filter(p => !p.era && p.d != null && p.d < y).length;
    const notyet = ps.filter(p => !p.era && p.b > y).length;
    const chip = (p: typeof ps[0], unk = false) => {
      let tag = '';
      if (p.rg && y === p.rg[0]) tag = ` ♔ ${L.crowned}`;
      else if (y === p.b && !p.nob) tag = ` ★ ${L.born}`; else if (y === p.d) tag = ` † ${p.taken ? L.taken : L.died}`;
      return `<button type="button" class="chip${unk ? ' unk' : ''}${p.id === s.sel ? ' sel' : ''}" data-id="${p.id}"><i class="dot" style="background:${COLOR[p.cat]}"></i><b>${esc(nm(p, s.lang))}</b><span class="num">${unk ? '?' : ageText(p, y)}${tag}</span></button>`;
    };
    body.innerHTML = `<p class="counts">${esc(L.counts(alive.length, dead, notyet))} · ${esc(relLabel(y, c, L))}</p><div class="chips">
      ${eras.map(p => `<button type="button" class="chip era" data-id="${p.id}"><i class="dot"></i><b>${esc(nm(p, s.lang))}</b><span class="num">${y - p.b + 1}/${p.d! - p.b}</span></button>`).join('')}
      ${alive.map(p => chip(p)).join('')}${fade.map(p => chip(p, true)).join('')}
      ${!alive.length && !eras.length && !fade.length ? `<span class="empty">${esc(L.noone)}</span>` : ''}</div>`;
  } else if (s.bottomTab === 'events') {
    body.innerHTML = `<ol class="evlist">${events.map(e => `<li data-year="${e.y}" class="${e.y === s.year ? 'cur' : ''}${e.flood ? ' fl' : ''}" tabindex="0"><span class="num ey">${e.approx ? '~' : ''}${e.y}</span><span class="et">${esc(e.text)}</span><span class="er">${refLinks(e.r, s.lang, L, s.text === 'lxx')}</span></li>`).join('')}</ol>`;
  } else {
    body.innerHTML = probs.length ? `<ul class="problist">${probs.map(p => {
      const who = c.byId[p.id] || x.all.lxx.byId[p.id];
      return `<li data-id="${p.id}" tabindex="0"><span class="sev ${p.sev}" title="${esc(p.sev === 'warn' ? L.sevWarn : L.sevInfo)}">${p.sev === 'warn' ? ICON.warn : ICON.info}</span><b>${esc(who ? nm(who, s.lang) : p.id)}</b><span>${esc(p.text)}</span></li>`;
    }).join('')}</ul>` : `<p class="empty">${esc(L.problems.none)}</p>`;
  }
  body.scrollTop = top;
}
