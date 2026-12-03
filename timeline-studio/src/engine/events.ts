import { EVENTS } from '../data/events';
import { STRINGS } from '../i18n';
import type { Chronology, Lang, ResolvedEvent } from '../types';

const bornEv: Record<Lang, (n: string) => string> = { en: n => `${n} is born`, pt: n => `Nasce ${n}` };
const diedEv: Record<Lang, (n: string, a: number) => string> = { en: (n, a) => `${n} dies at ${a}`, pt: (n, a) => `Morre ${n} aos ${a} anos` };
const nameOf = (n: [string, string], lang: Lang) => n[lang === 'pt' ? 1 : 0].replace(/ \(.*\)$/, '');

/** Events for one text, sorted by year. With `included`, keeps only events tied to someone in it
 *  (the Flood itself is always kept). */
export function resolveEvents(c: Chronology, lang: Lang, included?: Set<string>): ResolvedEvent[] {
  const out: ResolvedEvent[] = [];
  for (const e of EVENTS) {
    const p = e.p ? c.byId[e.p] : undefined;
    if (e.p && !p) continue; // person not in this text (Cainan)
    const who = e.who ?? (e.p ? [e.p] : []);
    if (included && !e.flood && who.length && !who.some(id => included.has(id))) continue;
    const y = e.k === 'b' ? p!.b : e.k === 'd' ? p!.d! : e.y!(c);
    const t = e[lang];
    const text = t !== undefined ? (typeof t === 'function' ? t(c) : t)
      : e.k === 'b' ? bornEv[lang](nameOf(p!.n, lang)) : diedEv[lang](nameOf(p!.n, lang), p!.d! - p!.b);
    out.push({ y, text, r: e.r, approx: !!(e.approx || p?.approx), who, flood: e.flood });
  }
  // Each king's accession, from the reign data.
  const L = STRINGS[lang];
  for (const p of c.people) {
    if (!p.rg || !p.realm) continue;
    if (included && !included.has(p.id)) continue;
    const n = nameOf(p.n, lang), realm = L.realm[p.realm];
    out.push({ y: p.rg[0], text: p.id === 'athaliah' ? L.accessionQ(n, realm) : L.accession(n, realm, p.age), r: p.refs[0], approx: p.approx, who: [p.id] });
  }
  return out.sort((a, b) => a.y - b.y);
}
