import type { Anchor, Bi, LaterPerson, Realm } from '../types';

/* The divided kingdom, from Solomon's death to the fall of Jerusalem.
   The Bible gives each king's length of reign and synchronisms with the other kingdom, but adding
   the reigns end to end overcounts because of co-regencies and rival reigns. The dates here follow
   Edwin Thiele's reconstruction (The Mysterious Numbers of the Hebrew Kings), the one most often
   used, written as offsets from K, the year the kingdom divides (Thiele: 931 BC). That ties every
   reign to Solomon's death, so the AM years move with each text's chronology. */
const K = (bc: number): [Anchor, number] => ['K', 931 - bc];

interface Raw {
  id: string; n: [string, string]; realm: Realm; reign: [number, number];
  age?: number; died?: number | null; last?: number; len?: number | Bi; refs: string[];
}
const king = (r: Raw): LaterPerson => ({
  id: r.id, n: r.n, book: '1kgs', group: r.realm, realm: r.realm, age: r.age, len: r.len, bc: r.reign,
  rg: [K(r.reign[0]), K(r.reign[1])],
  d: r.died === null ? null : K(r.died ?? r.reign[1]),
  last: r.last != null ? K(r.last) : undefined,
  refs: r.refs,
});
const months = (n: number): Bi => ({ en: `${n} month${n > 1 ? 's' : ''}`, pt: `${n} ${n > 1 ? 'meses' : 'mês'}` });

export const JUDAH: LaterPerson[] = [
  { id: 'exile', era: true, n: ['Exile in Babylon', 'Exílio na Babilônia'], book: '1kgs', group: 'judah', b: K(586), d: K(538), refs: ['2Kgs 25:8-11', '2Chr 36:20-23', 'Ezra 1:1-3'] },
  ...([
    { id: 'rehoboam', n: ['Rehoboam', 'Roboão'], reign: [931, 913], age: 41, len: 17, refs: ['1Kgs 11:43', '1Kgs 12:1-20', '1Kgs 14:21', '1Kgs 14:31'] },
    { id: 'abijah', n: ['Abijah', 'Abias'], reign: [913, 911], len: 3, refs: ['1Kgs 15:1-2', '1Kgs 15:8', '2Chr 13:1-2'] },
    { id: 'asa', n: ['Asa', 'Asa'], reign: [911, 870], len: 41, refs: ['1Kgs 15:9-10', '1Kgs 15:24', '2Chr 16:12-13'] },
    { id: 'jehoshaphat', n: ['Jehoshaphat', 'Josafá'], reign: [873, 848], age: 35, len: 25, refs: ['1Kgs 22:41-42', '1Kgs 22:50'] },
    { id: 'jehoram', n: ['Jehoram', 'Jeorão'], reign: [848, 841], age: 32, len: 8, refs: ['2Kgs 8:16-17', '2Kgs 8:24'] },
    { id: 'ahaziahj', n: ['Ahaziah of Judah', 'Acazias de Judá'], reign: [841, 841], age: 22, len: 1, refs: ['2Kgs 8:25-26', '2Kgs 9:27', '2Chr 22:2'] },
    { id: 'athaliah', n: ['Athaliah', 'Atalia'], reign: [841, 835], len: 6, refs: ['2Kgs 8:26', '2Kgs 11:1-3', '2Kgs 11:16'] },
    { id: 'joash', n: ['Joash', 'Joás'], reign: [835, 796], age: 7, len: 40, refs: ['2Kgs 11:21', '2Kgs 12:1', '2Kgs 12:20-21'] },
    { id: 'amaziah', n: ['Amaziah', 'Amazias'], reign: [796, 767], age: 25, len: 29, refs: ['2Kgs 14:1-2', '2Kgs 14:19-21'] },
    { id: 'uzziah', n: ['Uzziah (Azariah)', 'Uzias (Azarias)'], reign: [792, 740], age: 16, len: 52, refs: ['2Kgs 14:21', '2Kgs 15:1-7', '2Chr 26:3', 'Isa 6:1'] },
    { id: 'jotham', n: ['Jotham', 'Jotão'], reign: [750, 735], age: 25, died: 732, len: 16, refs: ['2Kgs 15:5', '2Kgs 15:32-33', '2Kgs 15:30', '2Kgs 15:38'] },
    { id: 'ahaz', n: ['Ahaz', 'Acaz'], reign: [735, 715], age: 20, len: 16, refs: ['2Kgs 16:1-2', '2Kgs 16:20'] },
    { id: 'hezekiah', n: ['Hezekiah', 'Ezequias'], reign: [715, 686], age: 25, len: 29, refs: ['2Kgs 18:1-2', '2Kgs 18:13', '2Kgs 20:6', '2Kgs 20:21'] },
    { id: 'manasseh', n: ['Manasseh', 'Manassés'], reign: [697, 642], age: 12, len: 55, refs: ['2Kgs 21:1', '2Kgs 21:18'] },
    { id: 'amon', n: ['Amon', 'Amom'], reign: [642, 640], age: 22, len: 2, refs: ['2Kgs 21:19', '2Kgs 21:23-24'] },
    { id: 'josiah', n: ['Josiah', 'Josias'], reign: [640, 609], age: 8, len: 31, refs: ['2Kgs 22:1', '2Kgs 22:3-8', '2Kgs 23:29-30'] },
    { id: 'jehoahazj', n: ['Jehoahaz of Judah', 'Jeoacaz de Judá'], reign: [609, 609], age: 23, died: null, last: 609, len: months(3), refs: ['2Kgs 23:30-31', '2Kgs 23:33-34', 'Jer 22:11-12'] },
    { id: 'jehoiakim', n: ['Jehoiakim', 'Jeoaquim'], reign: [609, 598], age: 25, len: 11, refs: ['2Kgs 23:34-36', '2Kgs 24:1', '2Kgs 24:6'] },
    { id: 'jehoiachin', n: ['Jehoiachin', 'Joaquim'], reign: [598, 597], age: 18, died: null, last: 561, len: months(3), refs: ['2Kgs 24:8', '2Kgs 24:12-15', '2Kgs 25:27-30'] },
    { id: 'zedekiah', n: ['Zedekiah', 'Zedequias'], reign: [597, 586], age: 21, died: null, last: 586, len: 11, refs: ['2Kgs 24:17-18', '2Kgs 25:2-7', 'Jer 52:11'] },
  ] as Omit<Raw, 'realm'>[]).map(r => king({ ...r, realm: 'judah' })),
];

export const ISRAEL: LaterPerson[] = [
  { id: 'israelk', era: true, n: ['Kingdom of Israel', 'Reino de Israel'], book: '1kgs', group: 'israel', b: K(931), d: K(722), refs: ['1Kgs 12:16-20', '2Kgs 17:5-6', '2Kgs 18:9-11'] },
  ...([
    { id: 'jeroboam', n: ['Jeroboam I', 'Jeroboão I'], reign: [931, 910], len: 22, refs: ['1Kgs 12:20', '1Kgs 11:26-40', '1Kgs 14:20'] },
    { id: 'nadab', n: ['Nadab', 'Nadabe'], reign: [910, 909], len: 2, refs: ['1Kgs 15:25', '1Kgs 15:27-28'] },
    { id: 'baasha', n: ['Baasha', 'Baasa'], reign: [909, 886], len: 24, refs: ['1Kgs 15:33', '1Kgs 16:6'] },
    { id: 'elah', n: ['Elah', 'Elá'], reign: [886, 885], len: 2, refs: ['1Kgs 16:8-10'] },
    { id: 'zimri', n: ['Zimri', 'Zinri'], reign: [885, 885], len: { en: '7 days', pt: '7 dias' }, refs: ['1Kgs 16:15-18'] },
    { id: 'omri', n: ['Omri', 'Onri'], reign: [885, 874], len: 12, refs: ['1Kgs 16:21-23', '1Kgs 16:28'] },
    { id: 'ahab', n: ['Ahab', 'Acabe'], reign: [874, 853], len: 22, refs: ['1Kgs 16:29', '1Kgs 18:17-46', '1Kgs 22:34-40'] },
    { id: 'ahaziahi', n: ['Ahaziah of Israel', 'Acazias de Israel'], reign: [853, 852], len: 2, refs: ['1Kgs 22:51', '2Kgs 1:17'] },
    { id: 'joram', n: ['Joram', 'Jorão'], reign: [852, 841], len: 12, refs: ['2Kgs 3:1', '2Kgs 9:24'] },
    { id: 'jehu', n: ['Jehu', 'Jeú'], reign: [841, 814], len: 28, refs: ['2Kgs 9:1-13', '2Kgs 10:35-36'] },
    { id: 'jehoahazi', n: ['Jehoahaz of Israel', 'Jeoacaz de Israel'], reign: [814, 798], len: 17, refs: ['2Kgs 13:1', '2Kgs 13:9'] },
    { id: 'jehoash', n: ['Jehoash', 'Jeoás'], reign: [798, 782], len: 16, refs: ['2Kgs 13:10', '2Kgs 14:16'] },
    { id: 'jeroboam2', n: ['Jeroboam II', 'Jeroboão II'], reign: [793, 753], len: 41, refs: ['2Kgs 14:23', '2Kgs 14:29'] },
    { id: 'zechariah', n: ['Zechariah', 'Zacarias'], reign: [753, 753], len: months(6), refs: ['2Kgs 15:8-10'] },
    { id: 'shallum', n: ['Shallum', 'Salum'], reign: [752, 752], len: months(1), refs: ['2Kgs 15:13-14'] },
    { id: 'menahem', n: ['Menahem', 'Menaém'], reign: [752, 742], len: 10, refs: ['2Kgs 15:17', '2Kgs 15:22'] },
    { id: 'pekahiah', n: ['Pekahiah', 'Pecaías'], reign: [742, 740], len: 2, refs: ['2Kgs 15:23-25'] },
    { id: 'pekah', n: ['Pekah', 'Peca'], reign: [752, 732], len: 20, refs: ['2Kgs 15:27', '2Kgs 15:30'] },
    { id: 'hoshea', n: ['Hoshea', 'Oseias'], reign: [732, 722], died: null, last: 722, len: 9, refs: ['2Kgs 15:30', '2Kgs 17:1-6'] },
  ] as Omit<Raw, 'realm'>[]).map(r => king({ ...r, realm: 'israel' })),
];

export const KINGS: LaterPerson[] = [...JUDAH, ...ISRAEL];
export const KING_IDS = KINGS.map(k => k.id);
