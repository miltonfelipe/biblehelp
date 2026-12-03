import type { Anchor, Bi, LaterPerson, Realm } from '../types';

/* The Persian kings and the return from exile. Persian reigns are fixed by Babylonian and Persian
   records (Cyrus takes Babylon in 539 BC); the biblical events are dated by these kings' regnal
   years (Ezra 1:1; 7:7; Neh 2:1; Esth 2:16). Years are written as offsets from K like the kings
   of Judah and Israel (K + 931 - year BC), so they move with each text's chronology. */
const K = (bc: number): [Anchor, number] => ['K', 931 - bc];

interface RawKing { id: string; n: [string, string]; reign: [number, number]; len?: number | Bi; age?: number; approx?: boolean; realm?: Realm; last?: number; refs: string[] }
const king = (r: RawKing): LaterPerson => ({
  id: r.id, n: r.n, book: 'ezra', group: 'persia', realm: r.realm ?? 'persia', age: r.age, len: r.len, bc: r.reign, approx: r.approx,
  rg: [K(r.reign[0]), K(r.reign[1])],
  d: r.last != null ? null : K(r.reign[1]), last: r.last != null ? K(r.last) : undefined,
  refs: r.refs,
});

interface RawLeader { id: string; n: [string, string]; from: number; to: number; approx?: boolean; refs: string[] }
/** A leader of the return: the bar is the dated part of their activity, then a short fade. */
const leader = (r: RawLeader): LaterPerson => ({
  id: r.id, n: r.n, book: 'ezra', group: 'return', act: true, nob: true, approx: r.approx, fade: 20,
  b: K(r.from), d: null, last: K(r.to), bc: [r.from, r.to], refs: r.refs,
});

export const PERSIA: LaterPerson[] = [
  { id: 'persiae', era: true, n: ['Persian Empire', 'Império Persa'], book: 'ezra', group: 'persia', b: K(539), d: K(331), refs: ['Dan 5:28-31', 'Dan 8:20-21', 'Dan 11:2'] },
  king({ id: 'dariusmede', n: ['Darius the Mede', 'Dario, o medo'], realm: 'babylon', reign: [539, 538], age: 62, approx: true, last: 538, refs: ['Dan 5:31', 'Dan 6:1-28', 'Dan 9:1', 'Dan 11:1'] }),
  king({ id: 'cyrus', n: ['Cyrus the Great', 'Ciro, o Grande'], reign: [539, 530], len: 9, refs: ['Ezra 1:1-4', '2Chr 36:22-23', 'Isa 44:28', 'Isa 45:1', 'Dan 10:1'] }),
  king({ id: 'cambyses', n: ['Cambyses II', 'Cambises II'], reign: [530, 522], len: 8, refs: ['Ezra 4:5'] }),
  king({ id: 'darius1', n: ['Darius I', 'Dario I'], reign: [522, 486], len: 36, refs: ['Ezra 4:24', 'Ezra 6:1-15', 'Hag 1:1', 'Zech 1:1'] }),
  king({ id: 'xerxes', n: ['Xerxes I (Ahasuerus)', 'Xerxes I (Assuero)'], reign: [486, 465], len: 21, refs: ['Ezra 4:6', 'Esth 1:1-3', 'Esth 2:16-17', 'Esth 10:1-3'] }),
  king({ id: 'artaxerxes', n: ['Artaxerxes I', 'Artaxerxes I'], reign: [465, 424], len: 41, refs: ['Ezra 4:7-23', 'Ezra 7:1-8', 'Neh 2:1', 'Neh 13:6'] }),
  king({ id: 'darius2', n: ['Darius II', 'Dario II'], reign: [423, 404], len: 19, refs: ['Neh 12:22'] }),
];

export const RETURN: LaterPerson[] = [
  leader({ id: 'sheshbazzar', n: ['Sheshbazzar', 'Sesbazar'], from: 538, to: 536, approx: true, refs: ['Ezra 1:8-11', 'Ezra 5:14-16'] }),
  leader({ id: 'zerubbabel', n: ['Zerubbabel', 'Zorobabel'], from: 538, to: 516, refs: ['Ezra 2:2', 'Ezra 3:8', 'Hag 1:1', 'Zech 4:6-10', 'Ezra 6:15'] }),
  leader({ id: 'jeshua', n: ['Jeshua (high priest)', 'Jesua (sumo sacerdote)'], from: 538, to: 516, refs: ['Ezra 2:2', 'Ezra 3:2', 'Hag 1:1', 'Zech 3:1-10'] }),
  leader({ id: 'mordecai', n: ['Mordecai', 'Mardoqueu'], from: 479, to: 473, refs: ['Esth 2:5-7', 'Esth 2:16-23', 'Esth 10:3'] }),
  leader({ id: 'esther', n: ['Esther', 'Ester'], from: 479, to: 473, refs: ['Esth 2:7', 'Esth 2:16-17', 'Esth 9:29-32'] }),
  leader({ id: 'ezra', n: ['Ezra', 'Esdras'], from: 458, to: 445, refs: ['Ezra 7:1-10', 'Neh 8:1-9', 'Neh 12:36'] }),
  leader({ id: 'nehemiah', n: ['Nehemiah', 'Neemias'], from: 445, to: 430, approx: true, refs: ['Neh 1:1', 'Neh 2:1-11', 'Neh 5:14', 'Neh 13:6-7'] }),
];

export const PERSIA_IDS = [...PERSIA, ...RETURN].map(p => p.id);
