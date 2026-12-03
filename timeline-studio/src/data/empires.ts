import type { Anchor, Bi, LaterPerson, Realm } from '../types';

/* The kings of Assyria, Babylon, Egypt, Aram, Moab, Edom, Ammon, Philistia and Tyre who appear in the Bible. Their reigns are fixed by Assyrian and
   Babylonian records (eponym lists, the Babylonian Chronicles, a dated eclipse in 763 BC), which is
   also what anchors Thiele's dates for Judah and Israel. Years are written as offsets from K
   (K + 931 - year BC), so they move with each text's chronology like the other kings. */
const K = (bc: number): [Anchor, number] => ['K', 931 - bc];

interface Raw { id: string; n: [string, string]; reign: [number, number]; len: number | Bi; age?: number; approx?: boolean; last?: number; refs: string[] }
const king = (realm: Realm, group: string = realm) => (r: Raw): LaterPerson => ({
  id: r.id, n: r.n, book: '1kgs', group, realm, len: r.len, age: r.age, bc: r.reign, approx: r.approx, fade: 20,
  rg: [K(r.reign[0]), K(r.reign[1])],
  d: r.last != null ? null : K(r.reign[1]), last: r.last != null ? K(r.last) : undefined,
  refs: r.refs,
});
const A = king('assyria');
const B = king('babylon');
const G = king('egypt', 'egyptk');
const M = king('aram');
const Mo = king('moab');
const Ty = king('tyre'); // 'egypt' is already the id of the era “Israel in Egypt”

export const ASSYRIA: LaterPerson[] = [
  { id: 'assyriae', era: true, n: ['Assyrian Empire', 'Império Assírio'], book: '1kgs', group: 'assyria', b: K(911), d: K(609), refs: ['2Kgs 15:19', '2Kgs 17:5-6', 'Isa 10:5-12', 'Nah 3:1-7'] },
  A({ id: 'tiglathpileser', n: ['Tiglath-pileser III (Pul)', 'Tiglate-Pileser III (Pul)'], reign: [745, 727], len: 18, refs: ['2Kgs 15:19-20', '2Kgs 15:29', '2Kgs 16:7-10', '1Chr 5:26'] }),
  A({ id: 'shalmaneser5', n: ['Shalmaneser V', 'Salmaneser V'], reign: [727, 722], len: 5, refs: ['2Kgs 17:3-6', '2Kgs 18:9-10'] }),
  A({ id: 'sargon2', n: ['Sargon II', 'Sargão II'], reign: [722, 705], len: 17, refs: ['Isa 20:1'] }),
  A({ id: 'sennacherib', n: ['Sennacherib', 'Senaqueribe'], reign: [705, 681], len: 24, refs: ['2Kgs 18:13', '2Kgs 19:16-37', '2Chr 32:1-22', 'Isa 36:1'] }),
  A({ id: 'esarhaddon', n: ['Esarhaddon', 'Esar-Hadom'], reign: [681, 669], len: 12, refs: ['2Kgs 19:37', 'Isa 37:38', 'Ezra 4:2'] }),
  A({ id: 'ashurbanipal', n: ['Ashurbanipal (Osnappar)', 'Assurbanipal (Asnapar)'], reign: [669, 631], len: 38, approx: true, last: 631, refs: ['Ezra 4:10'] }),
  A({ id: 'ashuruballit', n: ['Ashur-uballit II', 'Assur-Ubalit II'], reign: [612, 609], len: 3, last: 609, refs: ['2Kgs 23:29'] }),
];

export const BABYLON: LaterPerson[] = [
  { id: 'babylone', era: true, n: ['Babylonian Empire', 'Império Babilônico'], book: '1kgs', group: 'babylon', b: K(626), d: K(539), refs: ['2Kgs 24:1', 'Jer 25:8-12', 'Dan 2:37-39'] },
  B({ id: 'merodachbaladan', n: ['Merodach-baladan', 'Merodaque-Baladã'], reign: [721, 710], len: 11, last: 703, refs: ['2Kgs 20:12-19', 'Isa 39:1-8'] }),
  B({ id: 'nebuchadnezzar', n: ['Nebuchadnezzar II', 'Nabucodonosor II'], reign: [605, 562], len: 43, refs: ['2Kgs 24:1', '2Kgs 24:10-16', '2Kgs 25:1-21', 'Jer 25:1', 'Dan 1:1', 'Dan 4:28-37'] }),
  B({ id: 'evilmerodach', n: ['Evil-merodach', 'Evil-Merodaque'], reign: [562, 560], len: 2, refs: ['2Kgs 25:27-30', 'Jer 52:31-34'] }),
  B({ id: 'neriglissar', n: ['Neriglissar (Nergal-sharezer)', 'Neriglissar (Nergal-Sarezer)'], reign: [560, 556], len: 4, refs: ['Jer 39:3', 'Jer 39:13'] }),
  B({ id: 'nabonidus', n: ['Nabonidus', 'Nabonido'], reign: [556, 539], len: 17, last: 539, refs: ['Dan 5:7', 'Dan 5:29'] }),
  B({ id: 'belshazzar', n: ['Belshazzar', 'Belsazar'], reign: [553, 539], approx: true, len: { en: 'about 14 years as regent for Nabonidus', pt: 'cerca de 14 anos como regente de Nabonido' }, refs: ['Dan 5:1-30', 'Dan 7:1', 'Dan 8:1'] }),
];

/* Egypt: only the pharaohs the Bible names. The pharaohs of Joseph, the Exodus and Solomon's
   marriage are not named, so they are not shown. Egyptian dates before 690 BC are less certain. */
export const EGYPT: LaterPerson[] = [
  G({ id: 'shishak', n: ['Shishak (Shoshenq I)', 'Sisaque (Sheshonq I)'], reign: [945, 924], len: 21, approx: true, refs: ['1Kgs 11:40', '1Kgs 14:25-26', '2Chr 12:2-9'] }),
  G({ id: 'so', n: ['So (Osorkon IV?)', 'Sô (Osorkon IV?)'], reign: [730, 715], len: { en: 'about 15 years', pt: 'cerca de 15 anos' }, approx: true, last: 715, refs: ['2Kgs 17:4'] }),
  G({ id: 'tirhakah', n: ['Tirhakah (Taharqa)', 'Tiraca (Taharqa)'], reign: [690, 664], len: 26, refs: ['2Kgs 19:9', 'Isa 37:9'] }),
  G({ id: 'necho2', n: ['Necho II', 'Neco II'], reign: [610, 595], len: 15, refs: ['2Kgs 23:29-35', '2Kgs 24:7', '2Chr 35:20-24', 'Jer 46:2'] }),
  G({ id: 'hophra', n: ['Hophra (Apries)', 'Hofra (Apriés)'], reign: [589, 570], len: 19, refs: ['Jer 44:30', 'Jer 37:5-11', 'Ezek 29:1-3'] }),
];

/* Aram (Syria), the kingdom of Damascus. Few Aramean records survive, so these dates are worked out
   from the kings of Israel and Judah they fought and from Assyrian records; most are approximate. */
export const ARAM: LaterPerson[] = [
  { id: 'arame', era: true, approx: true, n: ['Kingdom of Aram (Damascus)', 'Reino de Arã (Damasco)'], book: '1kgs', group: 'aram', b: K(950), d: K(732), refs: ['1Kgs 11:23-25', '2Kgs 16:9', 'Isa 17:1-3', 'Amos 1:3-5'] },
  M({ id: 'rezon', n: ['Rezon', 'Rezom'], reign: [950, 931], len: { en: 'through Solomon’s reign', pt: 'durante o reinado de Salomão' }, approx: true, last: 931, refs: ['1Kgs 11:23-25'] }),
  M({ id: 'benhadad1', n: ['Ben-hadad I', 'Ben-Hadade I'], reign: [900, 860], len: { en: 'about 40 years', pt: 'cerca de 40 anos' }, approx: true, last: 860, refs: ['1Kgs 15:18-20', '2Chr 16:2-4'] }),
  M({ id: 'benhadad2', n: ['Ben-hadad II', 'Ben-Hadade II'], reign: [860, 842], len: { en: 'about 18 years', pt: 'cerca de 18 anos' }, approx: true, refs: ['1Kgs 20:1-34', '1Kgs 22:31', '2Kgs 5:1-5', '2Kgs 6:24', '2Kgs 8:7-15'] }),
  M({ id: 'hazael', n: ['Hazael', 'Hazael'], reign: [842, 796], len: { en: 'about 46 years', pt: 'cerca de 46 anos' }, approx: true, refs: ['1Kgs 19:15', '2Kgs 8:7-15', '2Kgs 10:32-33', '2Kgs 12:17-18', '2Kgs 13:3', '2Kgs 13:22-24'] }),
  M({ id: 'benhadad3', n: ['Ben-hadad III', 'Ben-Hadade III'], reign: [796, 770], len: { en: 'about 26 years', pt: 'cerca de 26 anos' }, approx: true, last: 770, refs: ['2Kgs 13:3', '2Kgs 13:24-25', 'Amos 1:4'] }),
  M({ id: 'rezin', n: ['Rezin', 'Rezim'], reign: [750, 732], len: { en: 'about 18 years', pt: 'cerca de 18 anos' }, approx: true, refs: ['2Kgs 15:37', '2Kgs 16:5-9', 'Isa 7:1-8'] }),
];

/* Moab and Edom. Few of their kings are named, and only Mesha can be dated from Kings; Balak and
   Eglon are placed by the Exodus anchor like the judges (Eglon's 18 years are the oppression of
   Judg 3:14). Their bars are the years the text shows them acting. Edom's early kings (Gen 36:31-39)
   reigned "before any king reigned over Israel" but cannot be dated, so they are not drawn. */
export const MOAB: LaterPerson[] = [
  { id: 'moabe', era: true, approx: true, n: ['Kingdom of Moab', 'Reino de Moabe'], book: '1kgs', group: 'moab', b: ['E', 39], d: K(582), refs: ['Num 21:13', 'Num 22:4', 'Isa 15:1', 'Jer 48:1-47'] },
  { id: 'balak', approx: true, act: true, nob: true, fade: 20, n: ['Balak', 'Balaque'], book: '1kgs', group: 'moab', b: ['E', 40], d: null, last: ['E', 40], refs: ['Num 22:2-6', 'Num 23:7', 'Num 24:10-25', 'Josh 24:9', 'Mic 6:5'] },
  { id: 'eglon', approx: true, act: true, nob: true, n: ['Eglon', 'Eglom'], book: '1kgs', group: 'moab', b: ['E', 123], d: ['E', 141], refs: ['Judg 3:12-25'] },
  Mo({ id: 'mesha', n: ['Mesha', 'Messa'], reign: [860, 830], len: { en: 'about 30 years', pt: 'cerca de 30 anos' }, approx: true, last: 830, refs: ['2Kgs 1:1', '2Kgs 3:4-27'] }),
];

export const EDOM: LaterPerson[] = [
  { id: 'edome', era: true, approx: true, n: ['Kingdom of Edom', 'Reino de Edom'], book: '1kgs', group: 'edom', b: ['E', 39], d: K(553), refs: ['Gen 36:31-43', 'Num 20:14-21', 'Obad 1:1-21'] },
  { id: 'hadadedom', approx: true, act: true, nob: true, fade: 20, n: ['Hadad the Edomite', 'Hadade, o edomeu'], book: '1kgs', group: 'edom', b: ['R', -30], d: null, last: ['R', 25], refs: ['1Kgs 11:14-22', '1Kgs 11:25'] },
];

/* Ammon and Philistia. None of their kings has a recorded accession or length of reign, so each bar
   is the years the text shows him acting, placed from Saul's and David's years (anchor R) or, for
   Baalis, from the fall of Jerusalem. All approximate. */
interface RawAct { id: string; n: [string, string]; group: string; from: [Anchor, number]; to: [Anchor, number]; died?: boolean; refs: string[] }
const acting = (r: RawAct): LaterPerson => ({
  id: r.id, n: r.n, book: '1kgs', group: r.group, act: true, nob: true, approx: true, fade: 20,
  b: r.from, d: r.died ? r.to : null, last: r.died ? undefined : r.to, refs: r.refs,
});

export const AMMON: LaterPerson[] = [
  { id: 'ammone', era: true, approx: true, n: ['Kingdom of Ammon', 'Reino de Amom'], book: '1kgs', group: 'ammon', b: ['E', 39], d: K(582), refs: ['Deut 2:19', 'Judg 11:4-33', 'Jer 49:1-6', 'Amos 1:13-15'] },
  acting({ id: 'nahash', n: ['Nahash', 'Naás'], group: 'ammon', from: ['R', -80], to: ['R', -26], died: true, refs: ['1Sam 11:1-11', '1Sam 12:12', '2Sam 10:1-2'] }),
  acting({ id: 'hanun', n: ['Hanun', 'Hanum'], group: 'ammon', from: ['R', -26], to: ['R', -23], refs: ['2Sam 10:1-14', '2Sam 12:26-31', '1Chr 19:1-6'] }),
  acting({ id: 'baalis', n: ['Baalis', 'Baalis'], group: 'ammon', from: K(586), to: K(586), refs: ['Jer 40:13-14', 'Jer 41:1-3'] }),
];

export const PHILISTIA: LaterPerson[] = [
  { id: 'philistiae', era: true, approx: true, n: ['Philistine cities', 'Cidades filisteias'], book: '1kgs', group: 'philistia', b: ['E', 46], d: K(604), refs: ['Josh 13:2-3', 'Judg 3:3', 'Amos 1:6-8', 'Zech 9:5-7'] },
  acting({ id: 'achish', n: ['Achish of Gath', 'Aquis de Gate'], group: 'philistia', from: ['R', -50], to: ['R', -40], refs: ['1Sam 21:10-15', '1Sam 27:1-12', '1Sam 28:1-2', '1Sam 29:1-11', '1Kgs 2:39-40'] }),
];

/* Tyre and Sidon. The Bible names only Hiram and Ethbaal; their reigns, and Hiram's age, come from
   the Tyrian king list quoted by Josephus (Against Apion 1.117-126), which puts the temple's
   foundation in Hiram's 12th year: with Thiele's 931 BC that gives Hiram 979-945 BC. */
export const TYRE: LaterPerson[] = [
  { id: 'tyree', era: true, approx: true, n: ['Tyre and Sidon', 'Tiro e Sidom'], book: '1kgs', group: 'tyre', b: ['E', 46], d: K(332), refs: ['Josh 19:28-29', '2Sam 24:7', 'Isa 23:1-18', 'Ezek 26:1-21'] },
  Ty({ id: 'hiram', n: ['Hiram I', 'Hirão I'], reign: [979, 945], len: 34, age: 19, refs: ['2Sam 5:11', '1Kgs 5:1-12', '1Kgs 9:10-14', '1Kgs 9:26-28', '1Kgs 10:22'] }),
  Ty({ id: 'ethbaal', n: ['Ethbaal (Ittobaal I)', 'Etbaal (Itobaal I)'], reign: [887, 856], len: 32, age: 16, approx: true, refs: ['1Kgs 16:31'] }),
  Ty({ id: 'ithobaal3', n: ['Ithobaal III (prince of Tyre)', 'Itobaal III (príncipe de Tiro)'], reign: [591, 573], len: { en: 'about 18 years', pt: 'cerca de 18 anos' }, approx: true, last: 573, refs: ['Ezek 28:1-19', 'Ezek 26:7', 'Ezek 29:17-18'] }),
];

export const EMPIRE_IDS = [...ASSYRIA, ...BABYLON, ...EGYPT, ...ARAM, ...MOAB, ...EDOM, ...AMMON, ...PHILISTIA, ...TYRE].map(p => p.id);
