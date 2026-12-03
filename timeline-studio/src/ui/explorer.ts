import { LIBRARY, SECTIONS } from '../data/books';
import { KING_IDS } from '../data/kings';
import { PROPHET_IDS } from '../data/prophets';
import { PERSIA_IDS } from '../data/persia';
import { EMPIRE_IDS } from '../data/empires';
import { JUDGE_IDS } from '../data/judges';
import { ALL_IDS, GENESIS, LATER } from '../data/people';
import { ctx, getState, setState, type Ctx } from '../state';
import type { Sojourn, TextId } from '../types';
import { $, COLOR, ICON, esc, nm } from './util';

/* ---------- the books → folders → people tree ---------- */
interface Leaf { id: string; n: [string, string]; book: string; group?: string; only?: TextId }
const LEAVES: Leaf[] = [...GENESIS.map(g => ({ id: g.id, n: g.n, book: g.book, group: g.group, only: g.only })), ...LATER.map(l => ({ id: l.id, n: l.n, book: l.book, group: l.group }))];
const idsOfBook = (b: string) => LEAVES.filter(l => l.book === b).map(l => l.id);
const idsOfGroup = (g: string) => LEAVES.filter(l => l.group === g).map(l => l.id);

export const PRESETS: Record<string, () => string[]> = {
  all: () => [...ALL_IDS],
  pre: () => [...idsOfGroup('gen5'), ...idsOfGroup('noah')],
  patri: () => ['noah', ...idsOfGroup('noah'), ...idsOfGroup('gen11'), ...idsOfGroup('patri')],
  ex: () => LATER.filter(l => !KING_IDS.includes(l.id) && !PROPHET_IDS.includes(l.id) && !PERSIA_IDS.includes(l.id) && !EMPIRE_IDS.includes(l.id)).map(l => l.id),
  judges: () => ['joshua', 'judges', ...JUDGE_IDS, 'eglon', 'nahash', 'achish', 'eli', 'samuel', 'saul'],
  kings: () => ['david', 'solomon', 'hiram', ...KING_IDS],
  prophets: () => ['israelk', 'exile', ...PROPHET_IDS],
  empires: () => ['israelk', 'exile', 'rehoboam', 'jeroboam', 'asa', 'baasha', 'ahab', 'jehu', 'joash', 'jehoash', 'jehoshaphat', 'jehoram', 'amaziah', 'elijah', 'elisha', 'menahem', 'pekah', 'hoshea', 'ahaz', 'hezekiah', 'manasseh', 'josiah', 'jehoiakim', 'jehoiachin', 'zedekiah', 'isaiah', 'nahum', 'jeremiah', 'daniel', ...EMPIRE_IDS],
  persia: () => ['exile', 'daniel', 'haggai', 'zechariahp', 'malachi', ...PERSIA_IDS],
  people: () => [...GENESIS.map(g => g.id), ...LATER.filter(l => !l.era).map(l => l.id)],
};

function setIncluded(ids: string[], on: boolean) {
  setState(s => {
    const set = new Set(s.included);
    ids.forEach(id => (on ? set.add(id) : set.delete(id)));
    return { included: ALL_IDS.filter(id => set.has(id)) };
  });
}

export function mountExplorer() {
  $('explorer-view').innerHTML = `
    <div class="pane-head"><span id="ex-title"></span>
      <div class="pane-actions">
        <button type="button" class="txt-btn" id="ex-all"></button>
        <button type="button" class="txt-btn" id="ex-none"></button>
        <button type="button" class="icon-btn sm" id="ex-expand"></button>
      </div>
    </div>
    <div class="ex-tools"><input type="search" id="ex-filter" autocomplete="off" spellcheck="false"></div>
    <div class="ex-presets" id="ex-presets"></div>
    <div class="tree" id="tree" role="tree"></div>`;
  $('ex-all').onclick = () => setState({ included: [...ALL_IDS] });
  $('ex-none').onclick = () => setState({ included: [] });
  $('ex-expand').onclick = () => {
    const allNodes = LIBRARY.flatMap(b => [b.id, ...(b.groups ?? []).map(g => g.id)]);
    setState(s => ({ collapsed: s.collapsed.length ? [] : allNodes }));
  };
  const filter = $<HTMLInputElement>('ex-filter');
  filter.value = getState().filter;
  filter.oninput = () => setState({ filter: filter.value });
  $('ex-presets').onclick = e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-preset]');
    if (b) applyPreset(b.dataset.preset!);
  };
  $('tree').addEventListener('change', e => {
    const cb = e.target as HTMLInputElement;
    if (!cb.dataset.ids) return;
    setIncluded(cb.dataset.ids.split(','), cb.checked);
  });
  $('tree').addEventListener('click', e => {
    const t = e.target as HTMLElement;
    if (t.closest('input')) return;
    const tog = t.closest<HTMLElement>('[data-toggle]');
    if (tog) {
      const id = tog.dataset.toggle!;
      setState(s => ({ collapsed: s.collapsed.includes(id) ? s.collapsed.filter(x => x !== id) : [...s.collapsed, id] }));
      return;
    }
    const person = t.closest<HTMLElement>('[data-person]');
    if (person) selectPerson(person.dataset.person!);
  });
}

/** Applies a quick selection and, if the year cursor is outside it, moves the cursor to its start. */
export function applyPreset(k: string) {
  const ids = PRESETS[k]();
  const { c } = ctx();
  const ps = ids.map(id => c.byId[id]).filter(Boolean);
  const lo = Math.min(...ps.map(p => p.b)), hi = Math.max(...ps.map(p => p.d ?? p.last ?? p.b));
  const y = getState().year;
  setState({ included: ids, domain: 'fit', ...(ps.length && (y < lo || y > hi) ? { year: lo } : {}) });
}

export function selectPerson(id: string) {
  const narrow = window.matchMedia('(max-width: 820px)').matches;
  setState({ sel: id, inspector: true, ...(narrow ? { side: null } : {}) });
}

export function updateExplorer(x: Ctx = ctx()) {
  const { s, L, c, inc } = x;
  $('ex-title').textContent = L.explorer;
  $('ex-all').textContent = L.all; $('ex-none').textContent = L.none;
  $('ex-expand').innerHTML = ICON.chevron; $('ex-expand').title = s.collapsed.length ? L.expand : L.collapse;
  $('ex-expand').classList.toggle('open', !s.collapsed.length);
  $<HTMLInputElement>('ex-filter').placeholder = L.filter;
  $('ex-presets').innerHTML = `<span class="mini-label">${esc(L.presets)}</span>` + Object.keys(PRESETS).map(k => {
    const ids = PRESETS[k](); const on = ids.length === inc.size && ids.every(id => inc.has(id));
    return `<button type="button" class="chip-btn${on ? ' on' : ''}" data-preset="${k}">${esc((L.preset as Record<string, string>)[k])}</button>`;
  }).join('');

  const q = s.filter.trim().toLowerCase();
  const match = (l: Leaf) => !q || l.n.some(n => n.toLowerCase().includes(q)) || l.id.includes(q);
  const tri = (ids: string[]) => {
    const n = ids.filter(id => inc.has(id)).length;
    return { n, m: ids.length, state: n === 0 ? 'off' : n === ids.length ? 'on' : 'mixed' };
  };
  const box = (ids: string[], label: string) => {
    const t = tri(ids);
    return `<input type="checkbox" aria-label="${esc(label)}" data-ids="${ids.join(',')}"${t.state === 'on' ? ' checked' : ''}${t.state === 'mixed' ? ' data-mixed="1"' : ''}>`;
  };
  const leaf = (l: Leaf, depth: number) => {
    const p = c.byId[l.id];
    const missing = !p;
    const years = p ? `${p.approx ? '~' : ''}${p.act ? `${p.b}–${p.d ?? p.last}` : `${p.nob ? '?' : p.b}–${p.d ?? '?'}`}` : esc(L.onlyIn(L.tShort[l.only!]));
    const color = p ? (p.era ? 'var(--accent)' : COLOR[p.cat]) : 'var(--unk)';
    return `<div class="tr leaf${s.sel === l.id ? ' sel' : ''}${missing ? ' missing' : ''}${p?.era ? ' era' : ''}" role="treeitem" style="--d:${depth}">
      ${box([l.id], L.togglePerson)}
      <button type="button" class="tr-name" data-person="${l.id}"><i class="dot" style="background:${color}"></i><span>${esc(nm(l, s.lang))}</span></button>
      <span class="tr-meta">${years}</span></div>`;
  };
  const folder = (id: string, name: string, ids: string[], depth: number, kids: string) => {
    const open = q ? true : !s.collapsed.includes(id);
    const t = tri(ids);
    return `<div class="tr folder" role="treeitem" aria-expanded="${open}" style="--d:${depth}">
      <button type="button" class="tw${open ? ' open' : ''}" data-toggle="${id}" aria-label="${esc(name)}">${ICON.chevron}</button>
      ${box(ids, name)}
      <button type="button" class="tr-name strong" data-toggle="${id}">${esc(name)}</button>
      <span class="tr-meta">${t.n}/${t.m}</span></div>${open ? `<div role="group">${kids}</div>` : ''}`;
  };

  let html = '';
  for (const sec of ['law', 'history', 'prophets'] as const) {
    const books = LIBRARY.filter(b => b.section === sec && LEAVES.some(l => l.book === b.id && match(l)));
    if (!books.length) continue;
    html += `<div class="tree-sec">${esc(SECTIONS[sec][s.lang])}</div>`;
    for (const b of books) {
      let kids = '';
      if (b.groups) {
        kids += LEAVES.filter(l => l.book === b.id && !l.group && match(l)).map(l => leaf(l, 1)).join('');
        for (const g of b.groups) {
          const leaves = LEAVES.filter(l => l.group === g.id && match(l));
          if (leaves.length) kids += folder(g.id, g.name[s.lang], idsOfGroup(g.id), 1, leaves.map(l => leaf(l, 2)).join(''));
        }
      } else kids = LEAVES.filter(l => l.book === b.id && match(l)).map(l => leaf(l, 1)).join('');
      html += folder(b.id, b.name[s.lang], idsOfBook(b.id), 0, kids);
    }
  }
  const tree = $('tree'); const top = tree.scrollTop;
  tree.innerHTML = html || `<p class="empty">${esc(L.palette.none)}</p>`;
  tree.querySelectorAll<HTMLInputElement>('input[data-mixed]').forEach(i => { i.indeterminate = true; });
  tree.scrollTop = top;
}

/* ---------- settings ---------- */
export function mountSettings() {
  $('settings-view').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-set]');
    if (!b) return;
    const [key, val] = b.dataset.set!.split(':');
    if (key === 'text') setState({ text: val as TextId });
    if (key === 'sojourn') setState({ sojourn: val as Sojourn });
    if (key === 'lang') setState({ lang: val as 'en' | 'pt' });
    if (key === 'axis') setState({ axis: val as 'am' | 'fl' });
    if (key === 'theme') setState({ theme: val as 'auto' | 'light' | 'dark' });
  });
}
export function updateSettings(x: Ctx = ctx()) {
  const { s, L, all } = x;
  const group = (title: string, key: string, cur: string, opts: [string, string, string?][]) => `
    <fieldset class="setting"><legend>${esc(title)}</legend>
      ${opts.map(([v, label, hint]) => `<button type="button" class="opt${cur === v ? ' on' : ''}" data-set="${key}:${v}" aria-pressed="${cur === v}">
        <span class="radio"></span><span><b>${esc(label)}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span></button>`).join('')}
    </fieldset>`;
  const tHint = (t: TextId) => `${L.floodAt} AM ${all[t].flood} · ${L.exodusAt} AM ${all[t].anchors.E}`;
  $('settings-view').innerHTML = `<div class="pane-head"><span>${esc(L.settings)}</span></div>
    <div class="settings-body"><p class="help">${esc(L.settingsHelp)}</p>
    ${group(L.text, 'text', s.text, (['mt', 'lxx', 'sp'] as TextId[]).map(t => [t, L.texts[t], tHint(t)]))}
    ${group(L.soj, 'sojourn', s.sojourn, (['auto', 'egypt', 'canaan'] as Sojourn[]).map(o => [o, L.sojOpt[o]]))}
    ${group(L.axis, 'axis', s.axis, [['am', L.axisOpt.am], ['fl', L.axisOpt.fl]])}
    ${group(L.language, 'lang', s.lang, [['en', 'English'], ['pt', 'Português']])}
    ${group(L.theme, 'theme', s.theme, [['auto', L.themeOpt.auto], ['light', L.themeOpt.light], ['dark', L.themeOpt.dark]])}
    </div>`;
}
