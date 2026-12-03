import type { Bi } from '../types';

/** Abbreviations used in references, with the full English name Bible Gateway expects. */
export const REF_BOOKS: Record<string, { en: string; pt: string; full: string; lxx?: string }> = {
  Gen: { en: 'Gen', pt: 'Gn', full: 'Genesis', lxx: 'genesis' },
  Exod: { en: 'Exod', pt: 'Êx', full: 'Exodus' },
  Num: { en: 'Num', pt: 'Nm', full: 'Numbers' },
  Deut: { en: 'Deut', pt: 'Dt', full: 'Deuteronomy' },
  Josh: { en: 'Josh', pt: 'Js', full: 'Joshua' },
  Judg: { en: 'Judg', pt: 'Jz', full: 'Judges' },
  '1Sam': { en: '1 Sam', pt: '1Sm', full: '1 Samuel' },
  '2Sam': { en: '2 Sam', pt: '2Sm', full: '2 Samuel' },
  '1Kgs': { en: '1 Kgs', pt: '1Rs', full: '1 Kings' },
  '2Kgs': { en: '2 Kgs', pt: '2Rs', full: '2 Kings' },
  '2Chr': { en: '2 Chr', pt: '2Cr', full: '2 Chronicles' },
  Ezra: { en: 'Ezra', pt: 'Ed', full: 'Ezra' },
  Isa: { en: 'Isa', pt: 'Is', full: 'Isaiah' },
  Jer: { en: 'Jer', pt: 'Jr', full: 'Jeremiah' },
  Dan: { en: 'Dan', pt: 'Dn', full: 'Daniel' },
  '1Chr': { en: '1 Chr', pt: '1Cr', full: '1 Chronicles' },
  Ezek: { en: 'Ezek', pt: 'Ez', full: 'Ezekiel' },
  Hos: { en: 'Hos', pt: 'Os', full: 'Hosea' },
  Amos: { en: 'Amos', pt: 'Am', full: 'Amos' },
  Obad: { en: 'Obad', pt: 'Ob', full: 'Obadiah' },
  Jonah: { en: 'Jonah', pt: 'Jn', full: 'Jonah' },
  Mic: { en: 'Mic', pt: 'Mq', full: 'Micah' },
  Nah: { en: 'Nah', pt: 'Na', full: 'Nahum' },
  Hab: { en: 'Hab', pt: 'Hc', full: 'Habakkuk' },
  Zeph: { en: 'Zeph', pt: 'Sf', full: 'Zephaniah' },
  Hag: { en: 'Hag', pt: 'Ag', full: 'Haggai' },
  Zech: { en: 'Zech', pt: 'Zc', full: 'Zechariah' },
  Mal: { en: 'Mal', pt: 'Ml', full: 'Malachi' },
  Neh: { en: 'Neh', pt: 'Ne', full: 'Nehemiah' },
  Esth: { en: 'Esth', pt: 'Et', full: 'Esther' },
  Luke: { en: 'Luke', pt: 'Lc', full: 'Luke' },
  Acts: { en: 'Acts', pt: 'At', full: 'Acts' },
  Gal: { en: 'Gal', pt: 'Gl', full: 'Galatians' },
  Heb: { en: 'Heb', pt: 'Hb', full: 'Hebrews' },
};

export const VERSION: Record<'en' | 'pt', string> = { en: 'KJV', pt: 'ARC' };

/** Books shown in the explorer, in canonical order, with the folders inside them. */
export type Section = 'law' | 'history' | 'prophets';
export interface LibBook { id: string; name: Bi; section: Section; groups?: { id: string; name: Bi }[] }
export const LIBRARY: LibBook[] = [
  {
    id: 'gen', section: 'law', name: { en: 'Genesis', pt: 'Gênesis' }, groups: [
      { id: 'gen5', name: { en: 'Genesis 5: Adam to Noah', pt: 'Gênesis 5: de Adão a Noé' } },
      { id: 'noah', name: { en: 'Sons of Noah', pt: 'Filhos de Noé' } },
      { id: 'gen11', name: { en: 'Genesis 11: Shem to Terah', pt: 'Gênesis 11: de Sem a Terá' } },
      { id: 'patri', name: { en: 'Patriarchs', pt: 'Patriarcas' } },
    ],
  },
  { id: 'exod', section: 'law', name: { en: 'Exodus', pt: 'Êxodo' } },
  { id: 'num', section: 'law', name: { en: 'Numbers', pt: 'Números' } },
  { id: 'josh', section: 'history', name: { en: 'Joshua', pt: 'Josué' } },
  {
    id: 'judg', section: 'history', name: { en: 'Judges', pt: 'Juízes' }, groups: [
      { id: 'judg-judges', name: { en: 'Judges of Israel', pt: 'Juízes de Israel' } },
      { id: 'judg-opp', name: { en: 'Oppressions', pt: 'Opressões' } },
    ],
  },
  { id: '1sam', section: 'history', name: { en: '1 Samuel', pt: '1 Samuel' } },
  { id: '2sam', section: 'history', name: { en: '2 Samuel', pt: '2 Samuel' } },
  {
    id: '1kgs', section: 'history', name: { en: '1–2 Kings', pt: '1–2 Reis' }, groups: [
      { id: 'judah', name: { en: 'Kings of Judah', pt: 'Reis de Judá' } },
      { id: 'israel', name: { en: 'Kings of Israel', pt: 'Reis de Israel' } },
      { id: 'assyria', name: { en: 'Kings of Assyria', pt: 'Reis da Assíria' } },
      { id: 'babylon', name: { en: 'Kings of Babylon', pt: 'Reis da Babilônia' } },
      { id: 'egyptk', name: { en: 'Kings of Egypt', pt: 'Reis do Egito' } },
      { id: 'aram', name: { en: 'Kings of Aram (Syria)', pt: 'Reis de Arã (Síria)' } },
      { id: 'moab', name: { en: 'Kings of Moab', pt: 'Reis de Moabe' } },
      { id: 'edom', name: { en: 'Edom', pt: 'Edom' } },
      { id: 'ammon', name: { en: 'Kings of Ammon', pt: 'Reis de Amom' } },
      { id: 'philistia', name: { en: 'Philistines', pt: 'Filisteus' } },
      { id: 'tyre', name: { en: 'Kings of Tyre and Sidon', pt: 'Reis de Tiro e Sidom' } },
    ],
  },
  {
    id: 'ezra', section: 'history', name: { en: 'Ezra, Nehemiah, Esther', pt: 'Esdras, Neemias, Ester' }, groups: [
      { id: 'persia', name: { en: 'Kings of Persia', pt: 'Reis da Pérsia' } },
      { id: 'return', name: { en: 'Return from exile', pt: 'Volta do exílio' } },
    ],
  },
  {
    id: 'proph', section: 'prophets', name: { en: 'Prophets', pt: 'Profetas' }, groups: [
      { id: 'proph-early', name: { en: 'In Samuel and Kings', pt: 'Em Samuel e Reis' } },
      { id: 'proph-major', name: { en: 'Major prophets', pt: 'Profetas maiores' } },
      { id: 'proph-minor', name: { en: 'Minor prophets', pt: 'Profetas menores' } },
    ],
  },
];
export const SECTIONS: Record<Section, Bi> = {
  law: { en: 'Law (Pentateuch)', pt: 'Lei (Pentateuco)' },
  history: { en: 'Historical books', pt: 'Livros históricos' },
  prophets: { en: 'Prophets', pt: 'Profetas' },
};
