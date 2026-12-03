import { REF_BOOKS, VERSION } from '../data/books';
import type { Strings } from '../i18n';
import type { Cat, Chronology, Lang, Person } from '../types';

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const esc = (s: unknown) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
export const nm = (p: { n: [string, string] }, lang: Lang) => p.n[lang === 'pt' ? 1 : 0];
export const shortName = (p: { n: [string, string] }, lang: Lang) => nm(p, lang).replace(/ \(.*\)$/, '');

export const COLOR: Record<Cat, string> = {
  era: 'var(--accent)', pre: 'var(--pre)', fy: 'var(--fy)', conf: 'var(--fy)', surv: 'var(--surv)', post: 'var(--post)', unk: 'var(--unk)', proph: 'var(--proph)',
};
export const TXC = { mt: 'var(--tx-mt)', lxx: 'var(--tx-lxx)', sp: 'var(--tx-sp)' } as const;

export function relLabel(y: number, c: Chronology, L: Strings) {
  const r = y - c.flood;
  if (r === 0) return L.floodY;
  return r < 0 ? `${-r} ${L.beforeF}` : `${r} ${L.afterF}`;
}

function parseRef(r: string) {
  const m = r.match(/^(\w+) (\d+):(.+)$/);
  if (!m) return null;
  return { b: m[1], c: m[2], v: m[3] };
}
export function refLabel(r: string, lang: Lang) {
  const p = parseRef(r); if (!p) return r;
  return `${REF_BOOKS[p.b]?.[lang] ?? p.b} ${p.c}:${p.v}`;
}
export function refUrl(r: string, lang: Lang) {
  const p = parseRef(r); if (!p) return '#';
  return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(`${REF_BOOKS[p.b]?.full ?? p.b} ${p.c}:${p.v}`) + '&version=' + VERSION[lang];
}
function lxxUrl(r: string) {
  const p = parseRef(r); const slug = p && REF_BOOKS[p.b]?.lxx;
  return slug ? `https://midvash.com/lxx/${slug}/${p!.c}#v=${p!.v}` : null;
}
/** A reference link to Bible Gateway, plus a link to the Greek text when the Septuagint is in use. */
export function refLink(r: string, lang: Lang, L: Strings, withLxx: boolean) {
  let s = `<a class="ref" href="${refUrl(r, lang)}" target="_blank" rel="noopener">${esc(refLabel(r, lang))}</a>`;
  const lx = withLxx ? lxxUrl(r) : null;
  if (lx) s += `<a class="ref lxx" href="${lx}" target="_blank" rel="noopener" title="${esc(L.lxxLink)}">LXX</a>`;
  return s;
}
/** "Gen 11:26; 12:4" → two links; a part without a book continues the previous book. */
export function refLinks(r: string, lang: Lang, L: Strings, withLxx: boolean) {
  let book = 'Gen';
  return r.split(';').map(x => x.trim()).map(x => {
    const m = x.match(/^([1-3]?[A-Za-z]+) /);
    if (m) book = m[1]; else x = `${book} ${x}`;
    return refLink(x, lang, L, withLxx);
  }).join(' ');
}

export const ageText = (p: Person, y: number) => (p.nob ? '?' : `${p.approx ? '~' : ''}${y - p.b}`);

export function toast(msg: string) {
  const t = $('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout((t as any)._h);
  (t as any)._h = setTimeout(() => { t.hidden = true; }, 2600);
}

/* Small line icons (24px grid, drawn with currentColor). */
const ic = (d: string) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  explorer: ic('<path d="M4 5h6l2 2h8v12H4z"/><path d="M4 9h16"/>'),
  settings: ic('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  method: ic('<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h6"/>'),
  timeline: ic('<path d="M4 6h9M7 12h12M4 18h7"/>'),
  compare: ic('<path d="M4 7h10M4 12h14M4 17h7"/><path d="M17 15l3 2-3 2"/>'),
  table: ic('<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 10h16M10 10v9"/>'),
  close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  chevron: ic('<path d="M9 6l6 6-6 6"/>'),
  search: ic('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
  panelBottom: ic('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 15h16"/>'),
  panelRight: ic('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M15 4v16"/>'),
  panelLeft: ic('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M9 4v16"/>'),
  warn: ic('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>'),
  info: ic('<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.5"/>'),
  play: ic('<path d="M8 5l11 7-11 7z"/>'),
  pause: ic('<path d="M8 5v14M16 5v14"/>'),
  prev: ic('<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>'),
  next: ic('<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>'),
  minus: ic('<path d="M6 12h12"/>'),
  plus: ic('<path d="M6 12h12M12 6v12"/>'),
  zoomIn: ic('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M8.5 11h5M11 8.5v5"/>'),
  zoomOut: ic('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M8.5 11h5"/>'),
  fit: ic('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  copy: ic('<rect x="8" y="8" width="11" height="12" rx="1"/><path d="M5 16V4h11"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'),
  moon: ic('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'),
  menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
};
