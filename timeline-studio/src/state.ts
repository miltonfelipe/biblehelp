import { KING_IDS } from './data/kings';
import { PROPHET_IDS } from './data/prophets';
import { PERSIA_IDS } from './data/persia';
import { ALL_IDS } from './data/people';
import { computeAll } from './engine/chronology';
import { STRINGS, type Strings } from './i18n';
import type { Chronology, Lang, Sojourn, TextId } from './types';

export type Tab = 'timeline' | 'compare' | 'table' | 'about';
export type BottomTab = 'alive' | 'events' | 'problems';

export type Theme = 'auto' | 'light' | 'dark';

export interface State {
  lang: Lang;
  /** Page colors: follow the system (or the page host), or force light or dark. */
  theme: Theme;
  text: TextId;
  sojourn: Sojourn;
  year: number;
  sel: string | null;
  included: string[];
  tab: Tab;
  bottomTab: BottomTab;
  side: 'explorer' | 'settings' | null;
  inspector: boolean;
  bottom: boolean;
  sideW: number;
  inspW: number;
  bottomH: number;
  /** 'fit' = zoom to the people in the timeline, or an explicit [from, to] in AM years. */
  domain: 'fit' | [number, number];
  axis: 'am' | 'fl';
  cmpView: 'chart' | 'table';
  cmpAlign: 'am' | 'fl';
  collapsed: string[];
  filter: string;
  /** Ids that existed when the state was saved; people added in later versions are switched on. */
  seen: string[];
}

const KEY = 'bible-timeline-studio';
const narrow = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 820px)').matches;

const defaults = (): State => ({
  lang: typeof navigator !== 'undefined' && /^pt/i.test(navigator.language || '') ? 'pt' : 'en',
  theme: 'auto', text: 'mt', sojourn: 'auto', year: 1656, sel: 'noah', included: [...ALL_IDS],
  tab: 'timeline', bottomTab: 'alive', side: narrow() ? null : 'explorer', inspector: !narrow(), bottom: true,
  sideW: 280, inspW: 340, bottomH: 210, domain: 'fit', axis: 'am', cmpView: 'chart', cmpAlign: 'am',
  collapsed: ['gen5', 'noah', 'gen11', 'patri', 'judah', 'israel', 'assyria', 'babylon', 'egyptk', 'aram', 'moab', 'edom', 'ammon', 'philistia', 'tyre', 'proph-early', 'proph-major', 'proph-minor', 'persia', 'return', 'judg-judges', 'judg-opp'], filter: '', seen: [...ALL_IDS],
});

function load(): State {
  const d = defaults();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') {
      const s = { ...d, ...raw } as State;
      if (!['en', 'pt'].includes(s.lang)) s.lang = d.lang;
      if (!['mt', 'lxx', 'sp'].includes(s.text)) s.text = 'mt';
      if (!['auto', 'light', 'dark'].includes(s.theme)) s.theme = 'auto';
      if (!['auto', 'egypt', 'canaan'].includes(s.sojourn)) s.sojourn = 'auto';
      if (!Array.isArray(s.included)) s.included = d.included;
      const seen = new Set<string>(Array.isArray(raw.seen) ? raw.seen : ALL_IDS.filter(id => !KING_IDS.includes(id) && !PROPHET_IDS.includes(id) && !PERSIA_IDS.includes(id)));
      const added = ALL_IDS.filter(id => !seen.has(id));
      s.included = ALL_IDS.filter(id => s.included.includes(id) || added.includes(id));
      if (added.length && Array.isArray(s.collapsed)) s.collapsed = [...new Set([...s.collapsed, 'judah', 'israel', 'assyria', 'babylon', 'egyptk', 'aram', 'moab', 'edom', 'ammon', 'philistia', 'tyre', 'proph-early', 'proph-major', 'proph-minor', 'persia', 'return', 'judg-judges', 'judg-opp'])];
      s.seen = [...ALL_IDS];
      if (narrow()) { s.side = null; s.inspector = false; }
      return s;
    }
  } catch { /* storage may be unavailable */ }
  return d;
}

type Listener = (s: State, prev: State) => void;
let state = load();
const listeners: Listener[] = [];

export const getState = () => state;
export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const prev = state;
  const p = typeof patch === 'function' ? patch(state) : patch;
  // Switching text keeps the cursor at the same distance from the Flood.
  if (p.text && p.text !== state.text && p.year === undefined) {
    const all = chronologies();
    p.year = Math.max(0, Math.min(all[p.text].max, state.year - all[state.text].flood + all[p.text].flood));
  }
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  listeners.forEach(l => l(state, prev));
}
export const subscribe = (l: Listener) => { listeners.push(l); };

/* ---------- derived data, recomputed only when the Ex 12:40 reading changes ---------- */
let cacheKey: Sojourn | null = null;
let cache: Record<TextId, Chronology>;
export function chronologies(): Record<TextId, Chronology> {
  if (cacheKey !== state.sojourn) { cache = computeAll(state.sojourn); cacheKey = state.sojourn; }
  return cache;
}

export interface Ctx { s: State; L: Strings; all: Record<TextId, Chronology>; c: Chronology; inc: Set<string> }
export function ctx(): Ctx {
  const all = chronologies();
  return { s: state, L: STRINGS[state.lang], all, c: all[state.text], inc: new Set(state.included) };
}
