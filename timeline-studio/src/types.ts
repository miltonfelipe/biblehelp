export type Lang = 'en' | 'pt';
export type TextId = 'mt' | 'lxx' | 'sp';
export type Sojourn = 'auto' | 'egypt' | 'canaan';
export type Cat = 'pre' | 'fy' | 'conf' | 'surv' | 'post' | 'unk' | 'era' | 'proph';
export type Anchor = 'EG' | 'E' | 'T' | 'R' | 'K';
export type Realm = 'judah' | 'israel' | 'assyria' | 'babylon' | 'egypt' | 'aram' | 'moab' | 'edom' | 'tyre' | 'persia';

/** A value that may differ between the Hebrew (mt), Septuagint (lxx) and Samaritan (sp) texts.
 *  Missing lxx/sp values fall back to the Hebrew value. */
export type ByText<T> = { mt: T; lxx?: T; sp?: T };
export type Val<T> = T | ByText<T>;

export interface Bi { en: string; pt: string }

/** Genesis people: dates come from the father's age at the birth plus the lifespan. */
export interface GenesisPerson {
  id: string;
  n: [string, string];
  book: string;
  group?: string;
  f?: Val<string>;
  fa?: Val<number>;
  life: Val<number | null>;
  base?: string;
  off?: number;
  only?: TextId;
  approx?: boolean;
  ark?: boolean;
  taken?: boolean;
  lastFlood?: boolean;
  lastOf?: string;
  refs: Val<string[]>;
}

/** Exodus to Solomon: dates are offsets from anchors computed per text. */
export interface LaterPerson {
  id: string;
  n: [string, string];
  book: string;
  group?: string;
  era?: boolean;
  approx?: boolean;
  /** Birth. Kings may omit it: with `age` it is the start of the reign minus the age, otherwise
   *  the birth is not recorded and the bar starts at the accession (`nob`). */
  b?: [Anchor, number];
  d: [Anchor, number] | null;
  last?: [Anchor, number];
  refs: string[];
  /** Reign: start and end. */
  rg?: [[Anchor, number], [Anchor, number]];
  realm?: Realm;
  /** Age when the reign began. */
  age?: number;
  /** Thiele's dates BC for the reign, shown in notes. */
  bc?: [number, number];
  /** Stated length of the reign, when it is not whole years. */
  len?: number | Bi;
  /** Birth not recorded: b is the first dated year. Derived for kings without an age. */
  nob?: boolean;
  taken?: boolean;
  prophet?: boolean;
  /** The bar is a dated period of activity, not a life (prophets, leaders of the return). */
  act?: boolean;
  /** Years the bar fades after the last mention (default FADE). */
  fade?: number;
}

export interface Person {
  id: string;
  n: [string, string];
  book: string;
  group?: string;
  era: boolean;
  approx: boolean;
  ark: boolean;
  taken: boolean;
  f?: string;
  fa?: number;
  life: number | null;
  b: number;
  d: number | null;
  last?: number;
  refs: string[];
  cat: Cat;
  /** Birth year not recorded: b is the first known year (the accession). */
  nob?: boolean;
  rg?: [number, number];
  realm?: Realm;
  age?: number;
  bc?: [number, number];
  prophet?: boolean;
  act?: boolean;
  fade?: number;
}

export interface Anchors { EG: number; E: number; T: number; R: number; K: number }

export interface Chronology {
  text: TextId;
  sojourn: 'egypt' | 'canaan';
  people: Person[];
  byId: Record<string, Person>;
  flood: number;
  anchors: Anchors;
  max: number;
}

export interface ResolvedEvent {
  y: number;
  text: string;
  r: string;
  approx: boolean;
  who: string[];
  flood?: boolean;
}
