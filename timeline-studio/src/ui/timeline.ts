import { endOf, fadeOf } from '../engine/chronology';
import { resolveEvents } from '../engine/events';
import { ctx, getState, setState, type Ctx } from '../state';
import type { Person } from '../types';
import { selectPerson } from './explorer';
import { $, COLOR, ICON, esc, relLabel, shortName } from './util';

const ROW = 26, TOP = 40, LBL = 132, PADR = 44, MIN_SPAN = 30;
let geom: { lo: number; hi: number; W: number } | null = null;
let timer: number | null = null;

export function visiblePeople(x: Ctx): Person[] {
  return x.c.people.filter(p => x.inc.has(p.id));
}
/** Visible year range: fitted to the people in the timeline, or the user's zoom. */
export function domain(x: Ctx): [number, number] {
  const { s, c } = x;
  if (s.domain !== 'fit') return [Math.max(0, s.domain[0]), Math.min(c.max, s.domain[1])];
  const ps = visiblePeople(x);
  if (!ps.length) return [0, c.max];
  const lo = Math.min(...ps.map(p => p.b));
  const hi = Math.max(...ps.map(p => (p.d != null ? p.d : (p.last ?? p.b) + fadeOf(p))));
  const pad = Math.max(10, (hi - lo) * 0.04);
  return [Math.max(0, Math.floor((lo - pad) / 10) * 10), Math.min(c.max, Math.ceil((hi + pad) / 10) * 10)];
}

function zoom(factor: number, around?: number) {
  const x = ctx(); const [lo, hi] = domain(x);
  const center = around ?? (x.s.year >= lo && x.s.year <= hi ? x.s.year : (lo + hi) / 2);
  let span = Math.max(MIN_SPAN, Math.min(x.c.max, (hi - lo) * factor));
  let a = center - (center - lo) * (span / (hi - lo));
  a = Math.max(0, Math.min(x.c.max - span, a));
  if (span >= x.c.max) { a = 0; span = x.c.max; }
  setState({ domain: [Math.round(a), Math.round(a + span)] });
}

export function setYear(y: number) {
  const max = ctx().c.max;
  setState({ year: Math.max(0, Math.min(max, Math.round(y))) });
}
export function stepEvent(dir: 1 | -1) {
  const x = ctx();
  const ev = resolveEvents(x.c, x.s.lang, x.inc);
  const t = dir > 0 ? ev.find(e => e.y > x.s.year) : [...ev].reverse().find(e => e.y < x.s.year);
  if (t) setYear(t.y);
}
function togglePlay() {
  if (timer) { clearInterval(timer); timer = null; updateTimeline(); return; }
  const x = ctx(); const [lo, hi] = domain(x);
  if (x.s.year >= hi || x.s.year < lo) setState({ year: lo });
  timer = window.setInterval(() => {
    const y = ctx(); const [, h] = domain(y);
    const step = Math.max(1, Math.round((h - domain(y)[0]) / 400));
    if (y.s.year + step > h) { clearInterval(timer!); timer = null; setYear(h); return; }
    setYear(y.s.year + step);
  }, 50);
  updateTimeline();
}

export function mountTimeline() {
  $('view-timeline').innerHTML = `
    <div class="toolbar">
      <div class="tgroup">
        <button type="button" class="icon-btn" id="tl-prev">${ICON.prev}</button>
        <button type="button" class="icon-btn" id="tl-minus">${ICON.minus}</button>
        <input type="range" id="tl-year" min="0" max="2400" step="1">
        <button type="button" class="icon-btn" id="tl-plus">${ICON.plus}</button>
        <button type="button" class="icon-btn" id="tl-next">${ICON.next}</button>
        <button type="button" class="icon-btn" id="tl-play">${ICON.play}</button>
      </div>
      <div class="yearbox"><span class="yr" id="tl-yr"></span><span class="rel" id="tl-rel"></span></div>
      <div class="tgroup push">
        <button type="button" class="icon-btn" id="tl-zout">${ICON.zoomOut}</button>
        <button type="button" class="icon-btn" id="tl-zin">${ICON.zoomIn}</button>
        <button type="button" class="icon-btn" id="tl-fit">${ICON.fit}</button>
      </div>
    </div>
    <div class="evnow" id="tl-evnow"></div>
    <div class="legend" id="tl-legend"></div>
    <div class="chart-scroll" id="tl-scroll"><svg id="tl-svg" role="img"></svg><p class="empty" id="tl-empty" hidden></p></div>`;
  $<HTMLInputElement>('tl-year').oninput = e => setYear(+(e.target as HTMLInputElement).value);
  $('tl-minus').onclick = () => setYear(getState().year - 1);
  $('tl-plus').onclick = () => setYear(getState().year + 1);
  $('tl-prev').onclick = () => stepEvent(-1);
  $('tl-next').onclick = () => stepEvent(1);
  $('tl-play').onclick = togglePlay;
  $('tl-zin').onclick = () => zoom(0.6);
  $('tl-zout').onclick = () => zoom(1 / 0.6);
  $('tl-fit').onclick = () => setState({ domain: 'fit' });

  const svg = $('tl-svg') as unknown as SVGSVGElement;
  const yearAt = (ev: MouseEvent) => {
    const r = svg.getBoundingClientRect(); if (!geom) return null;
    const px = (ev.clientX - r.left) * (geom.W / r.width);
    return geom.lo + (px - LBL) / (geom.W - LBL - PADR) * (geom.hi - geom.lo);
  };
  svg.addEventListener('click', ev => {
    const t = ev.target as Element;
    if (t.closest('.axis-hit')) { const y = yearAt(ev); if (y != null) setYear(y); return; }
    const row = t.closest<SVGGElement>('.row');
    if (row) selectPerson(row.dataset.id!);
  });
  $('tl-scroll').addEventListener('wheel', ev => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    ev.preventDefault();
    zoom(ev.deltaY > 0 ? 1.25 : 0.8, yearAt(ev) ?? undefined);
  }, { passive: false });
}

export function updateTimeline(x: Ctx = ctx()) {
  const { s, L, c } = x;
  const [lo, hi] = domain(x);
  geom = null;
  const slider = $<HTMLInputElement>('tl-year');
  slider.max = String(c.max); slider.value = String(s.year);
  slider.setAttribute('aria-label', L.year);
  const titles: [string, string][] = [['tl-prev', L.prevEv], ['tl-next', L.nextEv], ['tl-minus', L.minus], ['tl-plus', L.plus], ['tl-zin', L.zoomIn], ['tl-zout', L.zoomOut], ['tl-fit', L.fit], ['tl-play', timer ? L.pause : L.play]];
  titles.forEach(([id, t]) => { $(id).title = t; $(id).setAttribute('aria-label', t); });
  $('tl-play').innerHTML = timer ? ICON.pause : ICON.play;
  $('tl-fit').classList.toggle('on', s.domain === 'fit');
  $('tl-yr').textContent = `${L.am} ${s.year}`;
  $('tl-rel').textContent = relLabel(s.year, c, L);
  const events = resolveEvents(c, s.lang, x.inc);
  $('tl-evnow').textContent = events.filter(e => e.y === s.year).map(e => e.text).join(' · ');

  const ps = visiblePeople(x);
  const present = new Set(ps.map(p => p.cat));
  $('tl-legend').innerHTML = (['pre', 'fy', 'conf', 'surv', 'post', 'unk', 'proph', 'era'] as const).filter(k => present.has(k))
    .map(k => `<span><i class="sw sw-${k}" style="--c:${COLOR[k]}"></i>${esc(L.cats[k])}</span>`).join('')
    + (ps.some(p => p.rg) ? `<span><i class="sw sw-reign"></i>${esc(ps.some(p => p.rg && !p.realm && p.id !== 'david') ? L.judgeLeg : L.reignLeg)}</span>` : '');

  const svg = $('tl-svg');
  const empty = $('tl-empty');
  if (!ps.length) { svg.innerHTML = ''; svg.setAttribute('height', '0'); empty.hidden = false; empty.textContent = L.emptyTimeline; return; }
  empty.hidden = true;
  const box = $('tl-scroll');
  const W = Math.max(640, box.clientWidth - 2);
  const H = TOP + ps.length * ROW + 30;
  const X = (y: number) => LBL + (y - lo) / (hi - lo) * (W - LBL - PADR);
  geom = { lo, hi, W };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', String(W)); svg.setAttribute('height', String(H));
  svg.setAttribute('aria-label', L.tabs.timeline);

  const span = hi - lo;
  const step = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find(st => span / st <= (W - LBL) / 70) ?? 1000;
  let o = '<defs>';
  ps.forEach(p => { if (p.nob) o += `<linearGradient id="fi-${p.id}" x1="0" x2="1"><stop offset="0" stop-color="${COLOR[p.cat]}" stop-opacity="0"/><stop offset="1" stop-color="${COLOR[p.cat]}" stop-opacity=".7"/></linearGradient>`; });
  ps.forEach(p => { if (p.d == null && !p.era) o += `<linearGradient id="fd-${p.id}" x1="0" x2="1"><stop offset="0" stop-color="${COLOR[p.cat]}" stop-opacity=".9"/><stop offset="1" stop-color="${COLOR[p.cat]}" stop-opacity="0"/></linearGradient>`; });
  o += `<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--fy)"/><rect width="2" height="6" fill="var(--editor)" opacity=".55"/></pattern>`;
  o += `<clipPath id="plot"><rect x="${LBL}" y="0" width="${W - LBL - PADR + 8}" height="${H}"/></clipPath></defs>`;
  o += `<rect class="axis-hit" x="${LBL}" y="0" width="${W - LBL - PADR}" height="${TOP}" fill="transparent"/>`;
  for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) {
    const xx = X(y);
    o += `<line x1="${xx}" x2="${xx}" y1="${TOP - 4}" y2="${H - 24}" stroke="var(--grid)"/>`;
    const lab = s.axis === 'am' ? y : (y - c.flood > 0 ? '+' : '') + (y - c.flood);
    o += `<text x="${xx}" y="${TOP - 22}" text-anchor="middle" class="tick">${lab}</text>`;
  }
  // event ticks along the axis
  events.forEach(e => {
    if (e.y < lo || e.y > hi) return;
    const xx = X(e.y);
    o += `<path d="M${xx} ${TOP - 13} l4 4 -4 4 -4 -4z" class="evtick${e.flood ? ' fl' : ''}"><title>${e.approx ? '~' : ''}${e.y}: ${esc(e.text)}</title></path>`;
  });
  if (c.flood >= lo && c.flood <= hi) {
    const fx = X(c.flood), fw = Math.max(6, X(c.flood + 1) - fx);
    o += `<rect x="${fx - fw / 2}" y="${TOP - 4}" width="${fw}" height="${H - TOP - 20}" fill="var(--accent)" opacity=".18"/>`;
    o += `<rect x="${fx - 1}" y="${TOP - 4}" width="2" height="${H - TOP - 20}" fill="var(--accent)"/>`;
    o += `<text x="${fx}" y="${H - 8}" text-anchor="middle" class="floodlbl">${esc(L.flood)} · ${c.flood}</text>`;
  }
  ps.forEach((p, i) => {
    const y0 = TOP + i * ROW, cy = y0 + ROW / 2, sel = p.id === s.sel;
    const x1 = X(Math.max(p.b, lo)), e = endOf(p), x2 = X(Math.min(e, hi));
    const fill = p.cat === 'conf' ? 'url(#hatch)' : COLOR[p.cat];
    o += `<g class="row${sel ? ' sel' : ''}" data-id="${p.id}"><rect class="rowbg" x="0" y="${y0}" width="${W}" height="${ROW}"/>`;
    o += `<text x="${LBL - 10}" y="${cy + 4}" text-anchor="end" class="rname${p.era ? ' era' : ''}">${esc(shortName(p, s.lang))}</text><g clip-path="url(#plot)">`;
    if (e >= lo && p.b <= hi) {
      if (p.era) o += `<rect class="bar" x="${x1}" y="${cy - 6}" width="${Math.max(2, x2 - x1)}" height="12" rx="2" fill="var(--accent-soft)" stroke="var(--accent)"${p.approx ? ' stroke-dasharray="4 3"' : ''}/>`;
      else o += `<rect class="bar" x="${x1}" y="${cy - 6}" width="${Math.max(2, x2 - x1)}" height="12" rx="2" fill="${fill}"${p.approx ? ` fill-opacity=".6" stroke="${fill}" stroke-dasharray="4 3"` : ''}/>`;
      if (p.d == null && !p.era && p.last != null) {
        const x3 = X(Math.min(p.last + fadeOf(p), hi));
        if (x3 > x2) o += `<rect x="${x2}" y="${cy - 6}" width="${x3 - x2}" height="12" fill="url(#fd-${p.id})"/>`;
        if (p.last + fadeOf(p) <= hi) o += `<text x="${X(p.last + fadeOf(p)) + 4}" y="${cy + 4}" class="tick">?</text>`;
      }
      if (p.nob && p.b > lo) { const x0 = X(Math.max(p.b - 25, lo)); if (x1 > x0) o += `<rect x="${x0}" y="${cy - 6}" width="${x1 - x0}" height="12" fill="url(#fi-${p.id})"/>`; }
      if (p.rg) {
        const r1 = X(Math.max(p.rg[0], lo)), r2 = X(Math.min(p.rg[1], hi));
        if (p.rg[1] >= lo && p.rg[0] <= hi) o += `<rect class="reign" x="${r1}" y="${cy - 3}" width="${Math.max(2, r2 - r1)}" height="6" rx="1"><title>${esc(L.reignL)}: ${p.rg[0]}–${p.rg[1]}</title></rect>`;
      }
      if (p.d != null && p.d <= hi && !p.nob) o += `<text x="${x2 + 5}" y="${cy + 4}" class="tick">${p.taken ? '↑ ' : ''}${p.approx ? '~' : ''}${p.d - p.b}</text>`;
    }
    o += '</g></g>';
  });
  if (s.year >= lo && s.year <= hi) {
    const cx = X(s.year);
    o += `<line x1="${cx}" x2="${cx}" y1="${TOP - 6}" y2="${H - 24}" class="cursor"/><circle cx="${cx}" cy="${TOP - 6}" r="4" class="cursor-dot"/>`;
  }
  svg.innerHTML = o;
}
