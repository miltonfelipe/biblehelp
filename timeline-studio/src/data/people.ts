import type { GenesisPerson, LaterPerson } from '../types';
import { JUDGES } from './judges';
import { KINGS } from './kings';
import { PROPHETS } from './prophets';
import { PERSIA, RETURN } from './persia';
import { AMMON, ARAM, ASSYRIA, BABYLON, EDOM, EGYPT, MOAB, PHILISTIA, TYRE } from './empires';

/* Genesis. fa = father's age at the birth, life = total years. A value given as {mt,lxx,sp}
   differs between the texts; Samaritan values default to the Hebrew where they agree.
   Sources: Hebrew (Masoretic) text; Septuagint as printed on Midvash (lxx); Samaritan
   figures from the comparison table in Wikipedia's "Genealogies of Genesis". */
export const GENESIS: GenesisPerson[] = [
  { id: 'adam', n: ['Adam', 'Adão'], book: 'gen', group: 'gen5', life: 930, refs: ['Gen 1:26-27', 'Gen 5:1-5'] },
  { id: 'seth', n: ['Seth', 'Sete'], book: 'gen', group: 'gen5', f: 'adam', fa: { mt: 130, lxx: 230 }, life: 912, refs: ['Gen 4:25', 'Gen 5:3', 'Gen 5:6-8'] },
  { id: 'enosh', n: ['Enosh', 'Enos'], book: 'gen', group: 'gen5', f: 'seth', fa: { mt: 105, lxx: 205 }, life: 905, refs: ['Gen 4:26', 'Gen 5:6', 'Gen 5:9-11'] },
  { id: 'kenan', n: ['Kenan', 'Cainã'], book: 'gen', group: 'gen5', f: 'enosh', fa: { mt: 90, lxx: 190 }, life: 910, refs: ['Gen 5:9', 'Gen 5:12-14'] },
  { id: 'mahalalel', n: ['Mahalalel', 'Maalaleel'], book: 'gen', group: 'gen5', f: 'kenan', fa: { mt: 70, lxx: 170 }, life: 895, refs: ['Gen 5:12', 'Gen 5:15-17'] },
  { id: 'jared', n: ['Jared', 'Jarede'], book: 'gen', group: 'gen5', f: 'mahalalel', fa: { mt: 65, lxx: 165 }, life: { mt: 962, lxx: 962, sp: 847 }, refs: ['Gen 5:15', 'Gen 5:18-20'] },
  { id: 'enoch', n: ['Enoch', 'Enoque'], book: 'gen', group: 'gen5', f: 'jared', fa: { mt: 162, lxx: 162, sp: 62 }, life: 365, taken: true, refs: ['Gen 5:18', 'Gen 5:21-24', 'Heb 11:5'] },
  { id: 'methuselah', n: ['Methuselah', 'Matusalém'], book: 'gen', group: 'gen5', f: 'enoch', fa: { mt: 65, lxx: 165 }, life: { mt: 969, lxx: 969, sp: 720 }, refs: ['Gen 5:21', 'Gen 5:25-27'] },
  { id: 'lamech', n: ['Lamech', 'Lameque'], book: 'gen', group: 'gen5', f: 'methuselah', fa: { mt: 187, lxx: 167, sp: 67 }, life: { mt: 777, lxx: 753, sp: 653 }, refs: ['Gen 5:25', 'Gen 5:28-31'] },
  { id: 'noah', n: ['Noah', 'Noé'], book: 'gen', group: 'gen5', f: 'lamech', fa: { mt: 182, lxx: 188, sp: 53 }, life: 950, ark: true, refs: ['Gen 5:28-29', 'Gen 5:32', 'Gen 7:6', 'Gen 9:28-29'] },
  { id: 'japheth', n: ['Japheth', 'Jafé'], book: 'gen', group: 'noah', f: 'noah', fa: 500, approx: true, life: null, lastFlood: true, ark: true, refs: ['Gen 5:32', 'Gen 7:13', 'Gen 9:18-27', 'Gen 10:21'] },
  { id: 'shem', n: ['Shem', 'Sem'], book: 'gen', group: 'noah', f: 'noah', fa: 502, life: 600, ark: true, refs: ['Gen 5:32', 'Gen 7:13', 'Gen 11:10-11'] },
  { id: 'ham', n: ['Ham', 'Cam'], book: 'gen', group: 'noah', f: 'noah', fa: 500, approx: true, life: null, lastFlood: true, ark: true, refs: ['Gen 5:32', 'Gen 7:13', 'Gen 9:18-24'] },
  { id: 'arphaxad', n: ['Arphaxad', 'Arfaxade'], book: 'gen', group: 'gen11', f: 'shem', fa: 100, life: { mt: 438, lxx: 535 }, refs: ['Gen 10:22', 'Gen 11:10', 'Gen 11:12-13'] },
  { id: 'cainan', n: ['Cainan', 'Cainã (filho de Arfaxade)'], book: 'gen', group: 'gen11', only: 'lxx', f: 'arphaxad', fa: 135, life: 460, refs: ['Gen 11:12-13', 'Luke 3:36'] },
  { id: 'shelah', n: ['Shelah', 'Salá'], book: 'gen', group: 'gen11', f: { mt: 'arphaxad', lxx: 'cainan' }, fa: { mt: 35, lxx: 130, sp: 135 }, life: { mt: 433, lxx: 460 }, refs: { mt: ['Gen 11:12', 'Gen 11:14-15'], lxx: ['Gen 11:13', 'Gen 11:14-15'] } },
  { id: 'eber', n: ['Eber', 'Héber'], book: 'gen', group: 'gen11', f: 'shelah', fa: { mt: 30, lxx: 130, sp: 130 }, life: { mt: 464, lxx: 404, sp: 404 }, refs: ['Gen 11:14', 'Gen 11:16-17'] },
  { id: 'peleg', n: ['Peleg', 'Pelegue'], book: 'gen', group: 'gen11', f: 'eber', fa: { mt: 34, lxx: 134, sp: 134 }, life: { mt: 239, lxx: 339 }, refs: ['Gen 10:25', 'Gen 11:16', 'Gen 11:18-19'] },
  { id: 'reu', n: ['Reu', 'Reú'], book: 'gen', group: 'gen11', f: 'peleg', fa: { mt: 30, lxx: 130, sp: 130 }, life: { mt: 239, lxx: 339 }, refs: ['Gen 11:18', 'Gen 11:20-21'] },
  { id: 'serug', n: ['Serug', 'Serugue'], book: 'gen', group: 'gen11', f: 'reu', fa: { mt: 32, lxx: 132, sp: 132 }, life: { mt: 230, lxx: 330 }, refs: ['Gen 11:20', 'Gen 11:22-23'] },
  { id: 'nahor', n: ['Nahor', 'Naor'], book: 'gen', group: 'gen11', f: 'serug', fa: { mt: 30, lxx: 130, sp: 130 }, life: { mt: 148, lxx: 304 }, refs: ['Gen 11:22', 'Gen 11:24-25'] },
  { id: 'terah', n: ['Terah', 'Terá'], book: 'gen', group: 'gen11', f: 'nahor', fa: { mt: 29, lxx: 179, sp: 79 }, life: { mt: 205, lxx: 205, sp: 145 }, refs: ['Gen 11:24', 'Gen 11:26', 'Gen 11:32'] },
  { id: 'abraham', n: ['Abraham', 'Abraão'], book: 'gen', group: 'patri', f: 'terah', fa: { mt: 130, lxx: 130, sp: 70 }, life: 175, refs: ['Gen 11:26', 'Gen 11:32', 'Gen 12:4', 'Acts 7:4', 'Gen 21:5', 'Gen 25:7-8'] },
  { id: 'sarah', n: ['Sarah', 'Sara'], book: 'gen', group: 'patri', base: 'abraham', off: 10, life: 127, refs: ['Gen 17:17', 'Gen 23:1-2'] },
  { id: 'ishmael', n: ['Ishmael', 'Ismael'], book: 'gen', group: 'patri', f: 'abraham', fa: 86, life: 137, refs: ['Gen 16:16', 'Gen 25:17'] },
  { id: 'isaac', n: ['Isaac', 'Isaque'], book: 'gen', group: 'patri', f: 'abraham', fa: 100, life: 180, refs: ['Gen 21:5', 'Gen 35:28-29'] },
  { id: 'jacob', n: ['Jacob', 'Jacó'], book: 'gen', group: 'patri', f: 'isaac', fa: 60, life: 147, refs: ['Gen 25:26', 'Gen 47:9', 'Gen 47:28'] },
  { id: 'esau', n: ['Esau', 'Esaú'], book: 'gen', group: 'patri', f: 'isaac', fa: 60, life: null, lastOf: 'isaac', refs: ['Gen 25:26', 'Gen 35:29'] },
  { id: 'joseph', n: ['Joseph', 'José'], book: 'gen', group: 'patri', f: 'jacob', fa: 91, life: 110, refs: ['Gen 41:46', 'Gen 45:6', 'Gen 47:9', 'Gen 50:22-26'] },
];

/* Exodus to Solomon, then the kings of Judah and Israel (src/data/kings.ts). Anchors per text: EG = Jacob enters Egypt, E = the Exodus,
   T = temple begun (1 Kgs 6:1), R = Solomon's accession (T - 3). */
export const LATER: LaterPerson[] = [
  { id: 'egypt', era: true, n: ['Israel in Egypt', 'Israel no Egito'], book: 'exod', b: ['EG', 0], d: ['E', 0], refs: ['Gen 46:1-7', 'Exod 12:40-41', 'Gal 3:17'] },
  { id: 'aaron', n: ['Aaron', 'Arão'], book: 'exod', b: ['E', -83], d: ['E', 40], refs: ['Exod 7:7', 'Num 33:38-39'] },
  { id: 'moses', n: ['Moses', 'Moisés'], book: 'exod', b: ['E', -80], d: ['E', 40], refs: ['Exod 2:1-10', 'Exod 7:7', 'Acts 7:23-30', 'Deut 34:7'] },
  { id: 'wild', era: true, n: ['Wilderness years', 'Anos no deserto'], book: 'num', b: ['E', 0], d: ['E', 40], refs: ['Num 14:33-34', 'Josh 5:6'] },
  { id: 'caleb', n: ['Caleb', 'Calebe'], book: 'num', b: ['E', -39], d: null, last: ['E', 46], refs: ['Num 13:6', 'Josh 14:7-10'] },
  { id: 'joshua', approx: true, n: ['Joshua', 'Josué'], book: 'josh', b: ['E', -40], d: ['E', 70], refs: ['Exod 33:11', 'Num 14:30', 'Josh 13:1', 'Josh 24:29'] },
  { id: 'judges', era: true, approx: true, n: ['Judges', 'Juízes'], book: 'judg', b: ['E', 46], d: ['R', -80], refs: ['Judg 2:16-19', 'Acts 13:20'] },
  ...JUDGES,
  { id: 'eli', approx: true, n: ['Eli', 'Eli'], book: '1sam', b: ['R', -223], d: ['R', -125], refs: ['1Sam 1:9', '1Sam 4:15-18'] },
  { id: 'samuel', approx: true, n: ['Samuel', 'Samuel'], book: '1sam', b: ['R', -140], d: ['R', -42], refs: ['1Sam 1:20', '1Sam 3:1-21', '1Sam 8:1-5', '1Sam 25:1'] },
  { id: 'saul', era: true, n: ['Saul’s reign', 'Reinado de Saul'], book: '1sam', b: ['R', -80], d: ['R', -40], refs: ['1Sam 10:1', 'Acts 13:21'] },
  { id: 'david', n: ['David', 'Davi'], book: '2sam', b: ['R', -70], d: ['R', 0], rg: [['R', -40], ['R', 0]], refs: ['2Sam 5:4-5', '1Kgs 2:10-11'] },
  { id: 'solomon', era: true, n: ['Solomon’s reign', 'Reinado de Salomão'], book: '1kgs', b: ['R', 0], d: ['R', 40], refs: ['1Kgs 2:12', '1Kgs 6:1', '1Kgs 6:38', '1Kgs 11:42'] },
  ...KINGS,
  ...ASSYRIA,
  ...BABYLON,
  ...EGYPT,
  ...ARAM,
  ...MOAB,
  ...EDOM,
  ...AMMON,
  ...PHILISTIA,
  ...TYRE,
  ...PERSIA,
  ...RETURN,
  ...PROPHETS,
];

export const ALL_IDS: string[] = [...GENESIS.map(p => p.id), ...LATER.map(p => p.id)];
