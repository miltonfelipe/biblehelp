import type { Anchor, LaterPerson } from '../types';

/* Prophets. Scripture rarely gives a prophet's birth or death, so each bar is the dated part of
   the ministry: from the first to the last year the text ties to a king or event, then a short
   fade. Years BC follow the same Thiele dates as the kings (K = 931 BC) and are written as
   offsets from K, so they move with each text's chronology. Approximate placements are marked. */
const K = (bc: number): [Anchor, number] => ['K', 931 - bc];
const FADE = 20;

interface Raw { id: string; n: [string, string]; group: string; from: number | [Anchor, number]; to: number | [Anchor, number]; approx?: boolean; died?: boolean; taken?: boolean; refs: string[] }
const at = (x: number | [Anchor, number]): [Anchor, number] => (typeof x === 'number' ? K(x) : x);
const prophet = (r: Raw): LaterPerson => ({
  id: r.id, n: r.n, book: 'proph', group: r.group, prophet: true, nob: true, approx: r.approx, taken: r.taken, fade: FADE,
  b: at(r.from), d: r.died || r.taken ? at(r.to) : null, last: r.died || r.taken ? undefined : at(r.to),
  bc: typeof r.from === 'number' && typeof r.to === 'number' ? [r.from, r.to] : undefined,
  refs: r.refs,
});

export const PROPHETS: LaterPerson[] = ([
  /* In Samuel and Kings */
  { id: 'gad', n: ['Gad', 'Gade'], group: 'proph-early', from: ['R', -45], to: ['R', -3], approx: true, refs: ['1Sam 22:5', '2Sam 24:11-19', '1Chr 29:29'] },
  { id: 'nathan', n: ['Nathan', 'Natã'], group: 'proph-early', from: ['R', -30], to: ['R', 0], approx: true, refs: ['2Sam 7:1-17', '2Sam 12:1-15', '1Kgs 1:22-45'] },
  { id: 'ahijah', n: ['Ahijah', 'Aías'], group: 'proph-early', from: 935, to: 915, approx: true, refs: ['1Kgs 11:29-39', '1Kgs 14:1-18'] },
  { id: 'elijah', n: ['Elijah', 'Elias'], group: 'proph-early', from: 864, to: 848, approx: true, taken: true, refs: ['1Kgs 17:1', '1Kgs 18:17-46', '2Kgs 2:1-11', '2Chr 21:12'] },
  { id: 'micaiah', n: ['Micaiah', 'Micaías'], group: 'proph-early', from: 853, to: 853, refs: ['1Kgs 22:8-28'] },
  { id: 'elisha', n: ['Elisha', 'Eliseu'], group: 'proph-early', from: 860, to: 797, approx: true, died: true, refs: ['1Kgs 19:16-21', '2Kgs 2:1-15', '2Kgs 13:14-20'] },
  { id: 'huldah', n: ['Huldah', 'Hulda'], group: 'proph-early', from: 622, to: 622, refs: ['2Kgs 22:14-20'] },
  /* Major prophets */
  { id: 'isaiah', n: ['Isaiah', 'Isaías'], group: 'proph-major', from: 740, to: 681, refs: ['Isa 1:1', 'Isa 6:1', '2Kgs 19:2', 'Isa 37:37-38'] },
  { id: 'jeremiah', n: ['Jeremiah', 'Jeremias'], group: 'proph-major', from: 627, to: 586, refs: ['Jer 1:1-3', 'Jer 39:11-14', 'Jer 43:6-7'] },
  { id: 'ezekiel', n: ['Ezekiel', 'Ezequiel'], group: 'proph-major', from: 593, to: 571, refs: ['Ezek 1:1-3', 'Ezek 29:17'] },
  { id: 'daniel', n: ['Daniel', 'Daniel'], group: 'proph-major', from: 605, to: 536, refs: ['Dan 1:1-6', 'Dan 6:28', 'Dan 10:1'] },
  /* Minor prophets, in their likely historical order */
  { id: 'jonah', n: ['Jonah', 'Jonas'], group: 'proph-minor', from: 785, to: 775, approx: true, refs: ['2Kgs 14:25', 'Jonah 1:1-2'] },
  { id: 'amos', n: ['Amos', 'Amós'], group: 'proph-minor', from: 760, to: 760, approx: true, refs: ['Amos 1:1', 'Amos 7:10-15'] },
  { id: 'hosea', n: ['Hosea', 'Oseias, o profeta'], group: 'proph-minor', from: 755, to: 715, approx: true, refs: ['Hos 1:1'] },
  { id: 'micah', n: ['Micah', 'Miqueias'], group: 'proph-minor', from: 740, to: 700, approx: true, refs: ['Mic 1:1', 'Jer 26:18'] },
  { id: 'nahum', n: ['Nahum', 'Naum'], group: 'proph-minor', from: 650, to: 650, approx: true, refs: ['Nah 1:1', 'Nah 3:8'] },
  { id: 'zephaniah', n: ['Zephaniah', 'Sofonias'], group: 'proph-minor', from: 630, to: 630, approx: true, refs: ['Zeph 1:1'] },
  { id: 'habakkuk', n: ['Habakkuk', 'Habacuque'], group: 'proph-minor', from: 607, to: 607, approx: true, refs: ['Hab 1:1', 'Hab 1:6'] },
  { id: 'obadiah', n: ['Obadiah', 'Obadias'], group: 'proph-minor', from: 585, to: 585, approx: true, refs: ['Obad 1:1', 'Obad 1:11-14'] },
  { id: 'haggai', n: ['Haggai', 'Ageu'], group: 'proph-minor', from: 520, to: 520, refs: ['Hag 1:1', 'Hag 2:10', 'Ezra 5:1'] },
  { id: 'zechariahp', n: ['Zechariah the prophet', 'Zacarias, o profeta'], group: 'proph-minor', from: 520, to: 518, refs: ['Zech 1:1', 'Zech 7:1', 'Ezra 5:1'] },
  { id: 'malachi', n: ['Malachi', 'Malaquias'], group: 'proph-minor', from: 430, to: 430, approx: true, refs: ['Mal 1:1', 'Mal 1:10'] },
] as Raw[]).map(prophet);

export const PROPHET_IDS = PROPHETS.map(p => p.id);
