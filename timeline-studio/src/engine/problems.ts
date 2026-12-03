import { GENESIS } from '../data/people';
import { STRINGS } from '../i18n';
import type { Chronology, Lang, TextId } from '../types';
import { TEXTS } from './chronology';

export interface Problem { id: string; sev: 'warn' | 'info'; text: string }

/** Notes the "problems" panel shows for the people in the timeline: estimated dates,
 *  unrecorded deaths, Flood conflicts and places where the three texts disagree. */
export function problemsFor(ids: string[], all: Record<TextId, Chronology>, tx: TextId, lang: Lang): Problem[] {
  const L = STRINGS[lang];
  const c = all[tx];
  const out: Problem[] = [];
  const gen = new Map(GENESIS.map(g => [g.id, g]));
  for (const id of ids) {
    const p = c.byId[id];
    const raw = gen.get(id);
    if (!p) {
      if (raw?.only) out.push({ id, sev: 'info', text: L.problems.only(L.tShort[raw.only]) });
      continue;
    }
    if (p.nob && !p.act) out.push({ id, sev: 'info', text: L.nobP });
    if (p.approx) out.push({ id, sev: 'warn', text: L.problems.approx });
    if (p.cat === 'conf') out.push({ id, sev: 'warn', text: L.problems.conf });
    if (!p.era && p.d == null && p.last != null) out.push({ id, sev: 'info', text: L.problems.unrecorded(p.last) });
    if (raw?.only) out.push({ id, sev: 'info', text: L.problems.only(L.tShort[raw.only]) });
    if (raw && !raw.only) {
      const parts: string[] = [];
      const fa = TEXTS.map(t => all[t].byId[id]?.fa);
      const life = TEXTS.map(t => all[t].byId[id]?.life);
      const fmt = (vals: (number | null | undefined)[]) => TEXTS.map((t, i) => `${L.tShort[t]} ${vals[i] ?? '?'}`).join(' · ');
      if (new Set(fa).size > 1) parts.push(`${L.problems.faW} ${fmt(fa)}`);
      if (new Set(life).size > 1) parts.push(`${L.problems.lifeW} ${fmt(life)}`);
      if (parts.length) out.push({ id, sev: 'info', text: L.problems.variants(parts.join('; ')) });
    }
  }
  return out.sort((a, b) => (a.sev === b.sev ? 0 : a.sev === 'warn' ? -1 : 1));
}
