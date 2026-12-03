import type { Anchor, LaterPerson } from '../types';

/* The judges. Judges gives the years of each oppression, each rest and each judge, but laid end to
   end they total about 410 years, more than 1 Kgs 6:1 allows (480 years from the Exodus to the
   temple). So, like most conservative reconstructions, this one lets some of them overlap:
   - the early sequence (Othniel to Jair) runs in order from about 75 years after the Exodus,
     counted from the Exodus (E), with Jabin and Deborah inside Ehud's 80 years of rest (Judg 3:30);
   - the Ammonite and Philistine oppressions begin together (Judg 10:7), so Jephthah, Ibzan, Elon
     and Abdon in the east and north run beside Samson in the west. These are counted back from
     Solomon's accession (R), like Eli and Samuel, and the Philistine 40 years (Judg 13:1) end
     with Samuel's victory at Mizpah (1 Sam 7:13).
   In the Hebrew text this puts Jephthah about 300 years after Israel took Heshbon (Judg 11:26).
   Every date here is approximate. */
type At = [Anchor, number];
const E = (n: number): At => ['E', n];
const R = (n: number): At => ['R', n];

const judge = (id: string, n: [string, string], from: At, to: At, refs: string[], died = true): LaterPerson => ({
  id, n, book: 'judg', group: 'judg-judges', act: true, nob: true, approx: true, fade: 20,
  b: from, d: died ? to : null, last: died ? undefined : to, refs,
});
const opp = (id: string, n: [string, string], from: At, to: At, refs: string[]): LaterPerson => ({
  id, n, book: 'judg', group: 'judg-opp', era: true, approx: true, b: from, d: to, refs,
});

export const JUDGES: LaterPerson[] = [
  judge('othniel', ['Othniel', 'Otniel'], E(83), E(123), ['Josh 15:16-17', 'Judg 3:9-11']),
  judge('ehud', ['Ehud', 'Eúde'], E(141), E(161), ['Judg 3:15-30', 'Judg 4:1']),
  judge('shamgar', ['Shamgar', 'Sangar'], E(161), E(161), ['Judg 3:31', 'Judg 5:6'], false),
  judge('deborah', ['Deborah', 'Débora'], E(181), E(221), ['Judg 4:4-5', 'Judg 5:1-31'], false),
  judge('barak', ['Barak', 'Baraque'], E(181), E(181), ['Judg 4:6-16', 'Heb 11:32'], false),
  judge('gideon', ['Gideon', 'Gideão'], E(228), E(268), ['Judg 6:11-14', 'Judg 8:28-32', 'Heb 11:32']),
  judge('abimelech', ['Abimelech', 'Abimeleque'], E(268), E(271), ['Judg 9:6', 'Judg 9:22', 'Judg 9:53-55']),
  judge('tola', ['Tola', 'Tolá'], E(271), E(294), ['Judg 10:1-2']),
  judge('jair', ['Jair', 'Jair'], E(294), E(316), ['Judg 10:3-5']),
  judge('jephthah', ['Jephthah', 'Jefté'], R(-142), R(-136), ['Judg 11:1', 'Judg 11:26', 'Judg 12:7', 'Heb 11:32']),
  judge('ibzan', ['Ibzan', 'Ibsã'], R(-136), R(-129), ['Judg 12:8-10']),
  judge('elon', ['Elon', 'Elom'], R(-129), R(-119), ['Judg 12:11-12']),
  judge('abdon', ['Abdon', 'Abdom'], R(-119), R(-111), ['Judg 12:13-15']),
  // Samson's birth is told (Judg 13:24), so his bar is a life, with the 20 years he judged marked.
  { id: 'samson', n: ['Samson', 'Sansão'], book: 'judg', group: 'judg-judges', approx: true, b: R(-143), d: R(-104), rg: [R(-124), R(-104)], refs: ['Judg 13:1-5', 'Judg 13:24', 'Judg 15:20', 'Judg 16:30-31', 'Heb 11:32'] },

  opp('opp-cushan', ['Cushan-rishathaim of Aram', 'Cusã-Risataim da Mesopotâmia'], E(75), E(83), ['Judg 3:8']),
  opp('opp-eglon', ['Eglon of Moab', 'Eglom de Moabe'], E(123), E(141), ['Judg 3:12-14']),
  opp('opp-jabin', ['Jabin of Hazor', 'Jabim de Hazor'], E(161), E(181), ['Judg 4:1-3']),
  opp('opp-midian', ['Midian', 'Midiã'], E(221), E(228), ['Judg 6:1-6']),
  opp('opp-ammon', ['Ammonites', 'Amonitas'], R(-160), R(-142), ['Judg 10:7-9']),
  opp('opp-philistines', ['Philistines', 'Filisteus'], R(-144), R(-104), ['Judg 10:7', 'Judg 13:1', '1Sam 7:13']),
];

export const JUDGE_IDS = JUDGES.map(j => j.id);
