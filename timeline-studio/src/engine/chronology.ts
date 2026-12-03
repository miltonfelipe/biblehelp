import { GENESIS, LATER } from '../data/people';
import type { Anchor, Anchors, Cat, Chronology, Person, Sojourn, TextId, Val } from '../types';

export const TEXTS: TextId[] = ['mt', 'lxx', 'sp'];
/** How far a bar fades out after the last mention of someone whose death is not recorded. */
export const FADE = 100;

function isByText(x: unknown): x is { mt: unknown; lxx?: unknown; sp?: unknown } {
  return !!x && typeof x === 'object' && !Array.isArray(x) && ('mt' in x || 'lxx' in x || 'sp' in x);
}
/** Pick a text's value; Samaritan (and missing) values fall back to the Hebrew. */
export function pick<T>(x: Val<T> | undefined, tx: TextId): T | undefined {
  if (!isByText(x)) return x as T | undefined;
  const v = (x as Record<string, T>)[tx];
  return v !== undefined ? v : (x as { mt: T }).mt;
}

/** Ex 12:40: the Hebrew text puts the 430 years in Egypt; the Septuagint and Samaritan add "and in Canaan". */
export function resolveSojourn(s: Sojourn, tx: TextId): 'egypt' | 'canaan' {
  return s === 'auto' ? (tx === 'mt' ? 'egypt' : 'canaan') : s;
}

export const endOf = (p: Person): number => (p.d != null ? p.d : (p.last ?? p.b));

export function category(p: Person, flood: number): Cat {
  if (p.era) return 'era';
  if (p.prophet) return 'proph';
  if (p.act) return 'post';
  if (p.d == null && p.b >= flood) return 'unk';
  if (p.b < flood && (p.d == null || p.d > flood)) return p.ark ? 'surv' : 'conf';
  if (p.d != null && p.d < flood) return 'pre';
  if (p.d === flood) return 'fy';
  return 'post';
}

export function compute(tx: TextId, sojourn: Sojourn): Chronology {
  const people: Person[] = [];
  const byId: Record<string, Person> = {};

  for (const r of GENESIS) {
    if (r.only && r.only !== tx) continue;
    const f = pick(r.f, tx);
    const fa = pick(r.fa, tx);
    const life = pick(r.life, tx) ?? null;
    let b: number;
    if (r.id === 'adam') b = 0;
    else if (r.base) b = byId[r.base].b + (r.off ?? 0);
    else b = byId[f!].b + fa!;
    const p: Person = {
      id: r.id, n: r.n, book: r.book, group: r.group, era: false, approx: !!r.approx, ark: !!r.ark, taken: !!r.taken,
      f, fa, life, b, d: life != null ? b + life : null, refs: pick(r.refs, tx) ?? [], cat: 'post',
    };
    byId[p.id] = p; people.push(p);
  }

  const flood = byId.noah.b + 600; // Gen 7:6
  for (const r of GENESIS) {
    const p = byId[r.id]; if (!p) continue;
    if (r.lastFlood) p.last = flood + 1;
    if (r.lastOf) p.last = byId[r.lastOf].d ?? undefined;
  }

  const soj = resolveSojourn(sojourn, tx);
  const EG = byId.jacob.b + 130;                              // Gen 47:9
  const E = soj === 'egypt' ? EG + 430 : byId.abraham.b + 75 + 430; // Ex 12:40; Gen 12:4
  const T = E + (tx === 'lxx' ? 439 : 479);                   // 1 Kgs 6:1: 480th year (LXX 440th)
  const anchors: Anchors = { EG, E, T, R: T - 3, K: T - 3 + 40 }; // K: the kingdom divides at Solomon's death (1 Kgs 11:42-12:20)

  for (const r of LATER) {
    const at = (a: [Anchor, number]) => anchors[a[0]] + a[1];
    const rg: [number, number] | undefined = r.rg ? [at(r.rg[0]), at(r.rg[1])] : undefined;
    const nob = r.nob ?? (!r.b && r.age == null);
    const b = r.b ? at(r.b) : rg![0] - (r.age ?? 0);
    const d = r.d ? at(r.d) : null;
    const p: Person = {
      id: r.id, n: r.n, book: r.book, group: r.group, era: !!r.era, approx: !!r.approx, ark: false, taken: !!r.taken,
      life: d != null && !nob ? d - b : null, b, d, last: r.last ? at(r.last) : undefined, refs: r.refs, cat: 'post',
      nob, rg, realm: r.realm, age: r.age, bc: r.bc, prophet: r.prophet, act: r.act || r.prophet, fade: r.fade,
    };
    byId[p.id] = p; people.push(p);
  }

  people.forEach(p => { p.cat = category(p, flood); });
  const end = Math.max(...people.map(p => (p.d != null ? p.d : (p.last ?? p.b) + fadeOf(p))));
  return { text: tx, sojourn: soj, people, byId, flood, anchors, max: Math.ceil((end + 31) / 100) * 100 };
}

export function computeAll(sojourn: Sojourn): Record<TextId, Chronology> {
  return { mt: compute('mt', sojourn), lxx: compute('lxx', sojourn), sp: compute('sp', sojourn) };
}

export const fadeOf = (p: Person) => p.fade ?? FADE;
export const isAlive = (p: Person, y: number) => !p.era && p.b <= y && y <= endOf(p);
/** Years after the last mention of someone whose death is not recorded. */
export const inFadeZone = (p: Person, y: number) => !p.era && p.d == null && p.last != null && y > p.last && y <= p.last + fadeOf(p);
export const overlap = (a: Person, b: Person) => Math.min(endOf(a), endOf(b)) - Math.max(a.b, b.b);
