import { LIBRARY } from '../data/books';
import { METHOD } from '../data/method';
import { ALL_IDS } from '../data/people';
import { TEXTS, fadeOf } from '../engine/chronology';
import { ctx, setState, type Ctx } from '../state';
import type { Person, TextId } from '../types';
import { selectPerson } from './explorer';
import { $, COLOR, ICON, TXC, esc, nm, shortName, toast } from './util';

const anyP = (x: Ctx, id: string) => x.all.mt.byId[id] || x.all.lxx.byId[id] || x.all.sp.byId[id];
const faVal = (q?: Person) => (q && q.f ? `${q.approx ? '~' : ''}${q.fa}` : '—');
const lifeVal = (q?: Person) => (q ? (q.life != null ? String(q.life) : '?') : '—');
const ordered = (x: Ctx) => ALL_IDS.filter(id => x.inc.has(id) && anyP(x, id));

/** Per-person table of the three texts, used by the inspector. */
export function eachTable(x: Ctx, id: string) {
  const { L, s } = x; const m = x.all.mt.byId[id];
  const rows = TEXTS.map(tx => {
    const q = x.all[tx].byId[id];
    const head = `<th><i class="sq" style="--c:${TXC[tx]}"></i>${esc(L.tShort[tx])}</th>`;
    if (!q) return `<tr${tx === s.text ? ' class="cur"' : ''}>${head}<td colspan="4" class="na-txt">${esc(L.notInText)}</td></tr>`;
    const dfa = tx !== 'mt' && (!m || faVal(q) !== faVal(m)), dl = tx !== 'mt' && (!m || lifeVal(q) !== lifeVal(m));
    return `<tr${tx === s.text ? ' class="cur"' : ''}>${head}<td${dfa ? ' class="diff"' : ''}>${faVal(q)}</td><td${dl ? ' class="diff"' : ''}>${lifeVal(q)}</td><td>${q.nob ? '?' : (q.approx ? '~' : '') + q.b}</td><td>${q.d ?? '?'}</td></tr>`;
  }).join('');
  return `<table class="mini"><thead><tr><th></th><th>${esc(L.faS)}</th><th>${esc(L.lifeS)}</th><th>${esc(L.bornL)}</th><th>${esc(L.diedL)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/* ---------- Compare texts ---------- */
export function mountCompare() {
  $('view-compare').innerHTML = `
    <div class="toolbar">
      <div class="seg" role="group"><button type="button" data-cv="chart" id="cv-chart"></button><button type="button" data-cv="table" id="cv-table"></button></div>
      <span class="mini-label" id="cmp-align-l"></span>
      <div class="seg" role="group" id="cmp-align"><button type="button" data-al="am" id="al-am"></button><button type="button" data-al="fl" id="al-fl"></button></div>
    </div>
    <div class="doc-pad">
      <p class="help" id="cmp-sub"></p>
      <div class="cards" id="cmp-cards"></div>
      <div class="chart-scroll" id="cmp-chart-box"><svg id="cmp-svg" role="img"></svg></div>
      <div class="table-scroll" id="cmp-table-box"><table class="grid" id="cmp-table"></table></div>
      <p class="help" id="cmp-hint"></p>
    </div>`;
  $('view-compare').addEventListener('click', e => {
    const t = e.target as Element;
    const cv = t.closest<HTMLElement>('[data-cv]'); if (cv) return setState({ cmpView: cv.dataset.cv as 'chart' | 'table' });
    const al = t.closest<HTMLElement>('[data-al]'); if (al) return setState({ cmpAlign: al.dataset.al as 'am' | 'fl' });
    const st = t.closest<HTMLElement>('[data-settext]'); if (st) return setState({ text: st.dataset.settext as TextId });
    const row = t.closest<HTMLElement>('[data-id]'); if (row) selectAny(row.dataset.id!);
  });
}
/** Selecting someone missing from the current text (Cainan) switches to a text that has him. */
export function selectAny(id: string) {
  const x = ctx();
  if (!x.c.byId[id]) { const tx = TEXTS.find(t => x.all[t].byId[id]); if (tx) setState({ text: tx }); }
  selectPerson(id);
}

export function updateCompare(x: Ctx = ctx()) {
  const { s, L } = x;
  $('cv-chart').textContent = L.cvChart; $('cv-table').textContent = L.cvTable;
  $('cmp-align-l').textContent = L.align; $('al-am').textContent = L.alignOpt.am; $('al-fl').textContent = L.alignOpt.fl;
  document.querySelectorAll<HTMLElement>('[data-cv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cv === s.cmpView)));
  document.querySelectorAll<HTMLElement>('[data-al]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.al === s.cmpAlign)));
  $('cmp-align').hidden = $('cmp-align-l').hidden = s.cmpView !== 'chart';
  $('cmp-sub').textContent = L.compareSub;
  $('cmp-hint').textContent = s.cmpView === 'chart' ? L.cmpHint : '';
  $('cmp-cards').innerHTML = TEXTS.map(tx => {
    const A = x.all[tx], on = tx === s.text;
    const dd = (k: string, v: string) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`;
    return `<div class="card${on ? ' on' : ''}" style="--c:${TXC[tx]}">
      <div class="card-head"><span><i class="sq" style="--c:${TXC[tx]}"></i>${esc(L.texts[tx])}</span>
      <button type="button" class="txt-btn" data-settext="${tx}"${on ? ' disabled' : ''}>${esc(on ? L.current : L.useText)}</button></div>
      <dl>${dd(L.floodAt, `AM ${A.flood}`)}${dd(L.abramAt, `AM ${A.byId.abraham.b}`)}${dd(L.gap, `${A.byId.abraham.b - A.flood} ${L.years}`)}
      ${dd(L.josephEnd, `AM ${A.byId.joseph.d}`)}${dd(L.exodusAt, `AM ${A.anchors.E}`)}${dd(L.templeAt, `AM ${A.anchors.T}`)}</dl></div>`;
  }).join('');
  $('cmp-chart-box').hidden = s.cmpView !== 'chart';
  $('cmp-table-box').hidden = s.cmpView !== 'table';
  if (s.cmpView === 'chart') compareChart(x); else compareTable(x);
}

function compareChart(x: Ctx) {
  const { s, L } = x;
  const ids = ordered(x), fl = s.cmpAlign === 'fl';
  const svg = $('cmp-svg');
  if (!ids.length) { svg.innerHTML = ''; svg.setAttribute('height', '0'); return; }
  const W = Math.max(640, $('cmp-chart-box').clientWidth - 2), LB = 132, PR = 44, RH = 30, TOP = 34;
  const off = (tx: TextId) => (fl ? x.all[tx].flood : 0);
  const endX = (q: Person) => (q.d != null ? q.d : (q.last ?? q.b) + fadeOf(q));
  const qs = TEXTS.flatMap(tx => ids.map(id => x.all[tx].byId[id]).filter(Boolean).map(q => ({ q: q!, o: off(tx) })));
  let lo = Math.min(...qs.map(({ q, o }) => q.b - o)), hi = Math.max(...qs.map(({ q, o }) => endX(q) - o));
  const pad = Math.max(10, (hi - lo) * 0.04); lo = Math.floor((lo - pad) / 10) * 10; hi = Math.ceil((hi + pad) / 10) * 10;
  if (!fl) lo = Math.max(0, lo);
  const H = TOP + ids.length * RH + (fl ? 28 : 46);
  const X = (y: number) => LB + (y - lo) / (hi - lo) * (W - LB - PR);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', String(W)); svg.setAttribute('height', String(H));
  const span = hi - lo, step = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find(st => span / st <= (W - LB) / 70) ?? 1000;
  let o = '<defs>' + TEXTS.map(tx => `<linearGradient id="cf-${tx}" x1="0" x2="1"><stop offset="0" stop-color="${TXC[tx]}" stop-opacity=".9"/><stop offset="1" stop-color="${TXC[tx]}" stop-opacity="0"/></linearGradient>`).join('') + `<clipPath id="cplot"><rect x="${LB}" y="0" width="${W - LB - PR + 8}" height="${H}"/></clipPath></defs>`;
  const bottom = TOP + ids.length * RH;
  for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) {
    o += `<line x1="${X(y)}" x2="${X(y)}" y1="${TOP - 4}" y2="${bottom}" stroke="var(--grid)"/><text x="${X(y)}" y="${TOP - 12}" text-anchor="middle" class="tick">${fl ? (y > 0 ? '+' : '') + y : y}</text>`;
  }
  if (fl) o += `<rect x="${X(0) - 1}" y="${TOP - 4}" width="2" height="${bottom - TOP + 4}" fill="var(--accent)"/><text x="${X(0)}" y="${bottom + 18}" text-anchor="middle" class="floodlbl">${esc(L.flood)}</text>`;
  else TEXTS.forEach((tx, i) => {
    const xx = X(x.all[tx].flood); if (x.all[tx].flood < lo || x.all[tx].flood > hi) return;
    o += `<line x1="${xx}" x2="${xx}" y1="${TOP - 4}" y2="${bottom + 4 + i * 13}" stroke="${TXC[tx]}" stroke-width="1.5" stroke-dasharray="5 3"/><text x="${xx + 4}" y="${bottom + 14 + i * 13}" class="tick strong" style="fill:${TXC[tx]}">${esc(L.flood)} · ${esc(L.tShort[tx])} ${x.all[tx].flood}</text>`;
  });
  ids.forEach((id, i) => {
    const y0 = TOP + i * RH, a = anyP(x, id)!;
    o += `<g class="row${id === s.sel ? ' sel' : ''}" data-id="${id}"><rect class="rowbg" x="0" y="${y0}" width="${W}" height="${RH}"/><text x="${LB - 10}" y="${y0 + RH / 2 + 4}" text-anchor="end" class="rname${a.era ? ' era' : ''}">${esc(shortName(a, s.lang))}</text><g clip-path="url(#cplot)">`;
    TEXTS.forEach((tx, k) => {
      const q = x.all[tx].byId[id]; if (!q) return;
      const by = y0 + 5 + k * 7, ofs = off(tx), x1 = X(q.b - ofs), x2 = X((q.d ?? q.last ?? q.b) - ofs);
      o += `<rect x="${x1}" y="${by}" width="${Math.max(2, x2 - x1)}" height="5" rx="1" fill="${TXC[tx]}"${q.approx ? ' fill-opacity=".55"' : ''}><title>${esc(L.tShort[tx])}: AM ${q.b}–${q.d ?? '?'}</title></rect>`;
      if (q.d == null && q.last != null) o += `<rect x="${x2}" y="${by}" width="${Math.max(0, X(q.last + fadeOf(q) - ofs) - x2)}" height="5" fill="url(#cf-${tx})"/>`;
    });
    o += '</g></g>';
  });
  svg.innerHTML = o;
}

function compareTable(x: Ctx) {
  const { s, L } = x; const ids = ordered(x);
  let h = `<thead><tr><th rowspan="2">${esc(L.person)}</th>${TEXTS.map(tx => `<th colspan="3" class="grp-h" style="--c:${TXC[tx]}"><i class="sq" style="--c:${TXC[tx]}"></i>${esc(L.tShort[tx])}</th>`).join('')}</tr>`;
  h += `<tr>${TEXTS.map(() => `<th class="num">${esc(L.faS)}</th><th class="num">${esc(L.lifeS)}</th><th class="num">${esc(L.spanS)}</th>`).join('')}</tr></thead><tbody>`;
  ids.forEach(id => {
    const m = x.all.mt.byId[id];
    h += `<tr data-id="${id}"${id === s.sel ? ' class="sel"' : ''}><th>${esc(nm(anyP(x, id)!, s.lang))}</th>`;
    TEXTS.forEach(tx => {
      const q = x.all[tx].byId[id];
      if (!q) { h += '<td class="num grp na">—</td><td class="num na">—</td><td class="num na">—</td>'; return; }
      const dfa = tx !== 'mt' && (!m || faVal(q) !== faVal(m)), dl = tx !== 'mt' && (!m || lifeVal(q) !== lifeVal(m));
      h += `<td class="num grp${dfa ? ' diff' : ''}">${faVal(q)}</td><td class="num${dl ? ' diff' : ''}">${lifeVal(q)}</td><td class="num">${q.approx ? '~' : ''}${q.b}–${q.d ?? '?'}</td>`;
    });
    h += '</tr>';
  });
  $('cmp-table').innerHTML = h + '</tbody>';
}

/* ---------- Data table ---------- */
type SortKey = 'order' | 'name' | 'book' | 'fa' | 'b' | 'd' | 'life';
let sort: { key: SortKey; dir: 1 | -1 } = { key: 'order', dir: 1 };
const bookName = (id: string, lang: 'en' | 'pt') => LIBRARY.find(b => b.id === id)?.name[lang] ?? id;

function tableRows(x: Ctx) {
  const ps = x.c.people.filter(p => x.inc.has(p.id));
  const order = new Map(ALL_IDS.map((id, i) => [id, i]));
  const val = (p: Person): string | number => {
    switch (sort.key) {
      case 'name': return nm(p, x.s.lang);
      case 'book': return LIBRARY.findIndex(b => b.id === p.book);
      case 'fa': return p.fa ?? -1;
      case 'b': return p.b;
      case 'd': return p.d ?? Infinity;
      case 'life': return p.life ?? -1;
      default: return order.get(p.id)!;
    }
  };
  return [...ps].sort((a, b) => { const va = val(a), vb = val(b); return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir; });
}
function csv(x: Ctx) {
  const { L, s, c } = x;
  const q = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  const head = [L.person, L.book, L.father, L.faS, `${L.bornL} (AM)`, `${L.diedL} (AM)`, L.lifeS, L.catS, L.text];
  const rows = tableRows(x).map(p => [nm(p, s.lang), bookName(p.book, s.lang), p.f ? nm(c.byId[p.f], s.lang) : '', p.fa ?? '', p.nob ? '' : (p.approx ? '~' : '') + p.b, p.d ?? '', p.life ?? '', L.cats[p.cat], L.texts[s.text]]);
  return [head, ...rows].map(r => r.map(q).join(',')).join('\n');
}
export function mountTable() {
  $('view-table').innerHTML = `<div class="toolbar"><span class="mini-label" id="tb-count"></span>
    <button type="button" class="txt-btn push" id="tb-copy">${ICON.copy}<span id="tb-copy-l"></span></button></div>
    <div class="doc-pad"><div class="table-scroll"><table class="grid" id="data-table"></table></div><textarea id="csv-fallback" class="sr-only" aria-hidden="true" tabindex="-1"></textarea></div>`;
  $('view-table').addEventListener('click', e => {
    const t = e.target as Element;
    const th = t.closest<HTMLElement>('[data-sort]');
    if (th) { const k = th.dataset.sort as SortKey; sort = { key: k, dir: sort.key === k ? (-sort.dir as 1 | -1) : 1 }; updateTable(); return; }
    const row = t.closest<HTMLElement>('tr[data-id]'); if (row) selectPerson(row.dataset.id!);
  });
  $('tb-copy').onclick = () => {
    const x = ctx(); const text = csv(x);
    navigator.clipboard?.writeText(text).then(() => toast(x.L.copied)).catch(() => {
      const ta = $<HTMLTextAreaElement>('csv-fallback'); ta.value = text; ta.classList.remove('sr-only'); ta.select(); toast(x.L.copyFail);
    });
  };
}
export function updateTable(x: Ctx = ctx()) {
  const { L, s, c } = x;
  $('tb-copy-l').textContent = L.copyCsv;
  const rows = tableRows(x);
  $('tb-count').textContent = `${rows.length} · ${L.texts[s.text]}`;
  const th = (k: SortKey, label: string, num = false) => `<th class="sortable${num ? ' num' : ''}" data-sort="${k}" aria-sort="${sort.key === k ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button">${esc(label)}${sort.key === k ? (sort.dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`;
  $('data-table').innerHTML = `<thead><tr>${th('order', '#', true)}${th('name', L.person)}${th('book', L.book)}<th>${esc(L.father)}</th>${th('fa', L.faS, true)}${th('b', L.bornL + ' AM', true)}${th('d', L.diedL + ' AM', true)}${th('life', L.lifeS, true)}<th>${esc(L.catS)}</th></tr></thead><tbody>` +
    rows.map(p => `<tr data-id="${p.id}"${p.id === s.sel ? ' class="sel"' : ''}><td class="num muted">${ALL_IDS.indexOf(p.id) + 1}</td><th>${esc(nm(p, s.lang))}</th><td>${esc(bookName(p.book, s.lang))}</td><td>${p.f ? esc(nm(c.byId[p.f], s.lang)) : '—'}</td><td class="num">${p.fa != null ? (p.approx ? '~' : '') + p.fa : '—'}</td><td class="num">${p.nob ? '?' : (p.approx ? '~' : '') + p.b}</td><td class="num">${p.d ?? '?'}</td><td class="num">${p.life ?? '?'}</td><td><span class="pill" style="--c:${p.era ? 'var(--accent)' : COLOR[p.cat]}">${esc(L.cats[p.cat])}</span></td></tr>`).join('') + '</tbody>';
}

/* ---------- Method document ---------- */
export function updateAbout(x: Ctx = ctx()) {
  const { L, s } = x;
  $('view-about').innerHTML = `<article class="doc"><h1>${esc(L.tabs.about)}</h1>${METHOD[s.lang].map(p => `<p>${esc(p)}</p>`).join('')}
    <h2>${s.lang === 'pt' ? 'Fontes' : 'Sources'}</h2>
    <ul><li>${s.lang === 'pt' ? 'Texto hebraico (massorético), tal como traduzido pela ARC e pela KJV.' : 'Hebrew (Masoretic) text, as translated by the KJV and the ARC.'}</li>
    <li>${s.lang === 'pt' ? 'Septuaginta grega:' : 'Greek Septuagint:'} <a href="https://midvash.com/lxx/genesis/5" target="_blank" rel="noopener">Midvash LXX</a></li>
    <li>${s.lang === 'pt' ? 'Pentateuco Samaritano: tabela comparativa em' : 'Samaritan Pentateuch: comparison table in'} <a href="https://en.wikipedia.org/wiki/Genealogies_of_Genesis" target="_blank" rel="noopener">Wikipedia, “Genealogies of Genesis”</a></li>
    <li>${s.lang === 'pt' ? 'Reis de Judá e de Israel: Edwin R. Thiele, <i>The Mysterious Numbers of the Hebrew Kings</i> (datas a.C.).' : 'Kings of Judah and Israel: Edwin R. Thiele, <i>The Mysterious Numbers of the Hebrew Kings</i> (dates BC).'}</li></ul></article>`;
}
