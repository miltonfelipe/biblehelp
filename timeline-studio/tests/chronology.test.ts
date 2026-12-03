import { describe, expect, it } from 'vitest';
import { compute, computeAll, isAlive } from '../src/engine/chronology';
import { resolveEvents } from '../src/engine/events';
import { problemsFor } from '../src/engine/problems';

describe('Genesis chronology', () => {
  const all = computeAll('auto');

  it('puts the Flood in Noah’s 600th year of each text', () => {
    expect(all.mt.flood).toBe(1656);
    expect(all.lxx.flood).toBe(2242);
    expect(all.sp.flood).toBe(1307);
  });

  it('places Abram per text', () => {
    expect(all.mt.byId.abraham.b).toBe(2008);
    expect(all.lxx.byId.abraham.b).toBe(3474);
    expect(all.sp.byId.abraham.b).toBe(2249);
  });

  it('matches the Samaritan table year for year after the Flood', () => {
    const sp = all.sp.byId;
    expect([sp.shem.b, sp.arphaxad.b, sp.peleg.b, sp.peleg.d, sp.terah.b, sp.terah.d]).toEqual([1209, 1309, 1708, 1947, 2179, 2324]);
  });

  it('has Jared, Methuselah and Lamech die in the Samaritan Flood year', () => {
    for (const id of ['jared', 'methuselah', 'lamech']) expect(all.sp.byId[id].d).toBe(1307);
  });

  it('flags Methuselah outliving the Septuagint Flood', () => {
    expect(all.lxx.byId.methuselah.d).toBe(2256);
    expect(all.lxx.byId.methuselah.cat).toBe('conf');
    expect(all.mt.byId.methuselah.cat).toBe('fy');
  });

  it('includes Cainan only in the Septuagint', () => {
    expect(all.lxx.byId.cainan).toBeDefined();
    expect(all.mt.byId.cainan).toBeUndefined();
    expect(all.sp.byId.cainan).toBeUndefined();
    expect(all.lxx.byId.shelah.f).toBe('cainan');
  });

  it('ends Genesis with Joseph', () => {
    expect(all.mt.byId.joseph.b).toBe(2259);
    expect(all.mt.byId.joseph.d).toBe(2369);
  });
});

describe('Exodus to Solomon', () => {
  it('reads Ex 12:40 as each text does by default', () => {
    const all = computeAll('auto');
    expect(all.mt.anchors.E).toBe(2728);      // 430 years in Egypt
    expect(all.lxx.anchors.E).toBe(3979);     // 430 years from Abram in Canaan
    expect(all.sp.anchors.E).toBe(2754);
  });

  it('gives Ussher’s Exodus year for the Hebrew text with the short sojourn', () => {
    const mt = compute('mt', 'canaan');
    expect(mt.anchors.E).toBe(2513);
    expect(mt.anchors.T).toBe(2992);
  });

  it('uses 440 years in the Septuagint of 1 Kgs 6:1', () => {
    const lxx = compute('lxx', 'auto');
    expect(lxx.anchors.T - lxx.anchors.E + 1).toBe(440);
  });

  it('keeps the stated ages', () => {
    const mt = compute('mt', 'auto').byId;
    expect(mt.moses.d! - mt.moses.b).toBe(120);
    expect(mt.aaron.d! - mt.aaron.b).toBe(123);
    expect(mt.joshua.d! - mt.joshua.b).toBe(110);
    expect(mt.eli.d! - mt.eli.b).toBe(98);
    expect(mt.david.d! - mt.david.b).toBe(70);
    expect(mt.solomon.d! - mt.solomon.b).toBe(40);
  });

  it('does not count periods as living people', () => {
    const mt = compute('mt', 'auto');
    expect(isAlive(mt.byId.wild, mt.anchors.E + 5)).toBe(false);
    expect(isAlive(mt.byId.moses, mt.anchors.E + 5)).toBe(true);
  });
});

describe('events and problems', () => {
  const mt = compute('mt', 'auto');

  it('filters events to the people in the timeline but keeps the Flood', () => {
    const ev = resolveEvents(mt, 'en', new Set(['david']));
    expect(ev.some(e => e.flood)).toBe(true);
    expect(ev.some(e => e.text.includes('David'))).toBe(true);
    expect(ev.some(e => e.text.includes('Moses'))).toBe(false);
  });

  it('translates generated event text', () => {
    const ev = resolveEvents(mt, 'pt', new Set(['adam']));
    expect(ev.map(e => e.text)).toContain('Morre Adão aos 930 anos');
  });

  it('reports estimates and text variants', () => {
    const all = computeAll('auto');
    const list = problemsFor(['samuel', 'lamech'], all, 'mt', 'en');
    expect(list.find(p => p.id === 'samuel' && p.sev === 'warn')).toBeDefined();
    expect(list.find(p => p.id === 'lamech' && p.text.includes('777'))).toBeDefined();
  });
});

describe('Divided kingdom', () => {
  const mt = compute('mt', 'auto');
  const K = mt.anchors.K;
  const B = (bc: number) => K + 931 - bc; // Thiele year BC → AM in this text

  it('divides the kingdom at Solomon’s death', () => {
    expect(K).toBe(mt.anchors.R + 40);
    expect(mt.byId.rehoboam.rg).toEqual([K, K + 18]);
    expect(mt.byId.jeroboam.rg![0]).toBe(K);
  });

  it('dates Judah’s kings from their stated age', () => {
    expect(mt.byId.rehoboam.b).toBe(K - 41);
    expect(mt.byId.hezekiah.b).toBe(B(715) - 25);
    expect(mt.byId.josiah.b).toBe(B(640) - 8);
    expect(mt.byId.josiah.d).toBe(B(609));
    expect(mt.byId.zedekiah.d).toBeNull();
    expect(mt.byId.zedekiah.last).toBe(B(586));
  });

  it('starts kings without a recorded age at their accession', () => {
    const ahab = mt.byId.ahab;
    expect(ahab.nob).toBe(true);
    expect(ahab.b).toBe(B(874));
    expect(ahab.life).toBeNull();
    expect(mt.byId.hezekiah.nob).toBe(false);
  });

  it('moves the kings with each text', () => {
    const lxx = compute('lxx', 'auto');
    expect(lxx.byId.rehoboam.rg![0]).toBe(lxx.anchors.R + 40);
    expect(lxx.byId.rehoboam.rg![0]).not.toBe(K);
  });

  it('adds accession events for kings in the timeline only', () => {
    const ev = resolveEvents(mt, 'en', new Set(['rehoboam']));
    expect(ev.find(e => e.text === 'Rehoboam (41) becomes king of Judah')?.y).toBe(K);
    expect(ev.some(e => e.text.includes('Jeroboam I becomes king'))).toBe(false);
    const pt = resolveEvents(mt, 'pt', new Set(['athaliah']));
    expect(pt.some(e => e.text === 'Atalia se torna rainha de Judá')).toBe(true);
    expect(resolveEvents(mt, 'en', new Set(['hoshea'])).find(e => e.text.startsWith('Samaria falls'))?.y).toBe(B(722));
  });
});

describe('Prophets', () => {
  const mt = compute('mt', 'auto');
  const B = (bc: number) => mt.anchors.K + 931 - bc;

  it('spans the dated ministry and fades after it', () => {
    const jer = mt.byId.jeremiah;
    expect(jer.b).toBe(B(627));
    expect(jer.last).toBe(B(586));
    expect(jer.d).toBeNull();
    expect(jer.nob).toBe(true);
    expect(jer.fade).toBe(20);
    expect(isAlive(jer, B(600))).toBe(true);
  });

  it('records Elijah taken up and Elisha’s death', () => {
    expect(mt.byId.elijah.taken).toBe(true);
    expect(mt.byId.elijah.d).toBe(B(848));
    expect(mt.byId.elisha.d).toBe(B(797));
    expect(mt.byId.elisha.life).toBeNull();
  });

  it('marks undated prophets as approximate', () => {
    expect(mt.byId.malachi.approx).toBe(true);
    expect(mt.byId.haggai.approx).toBe(false);
  });

  it('ties events to prophets', () => {
    const ev = resolveEvents(mt, 'en', new Set(['haggai']));
    expect(ev.find(e => e.text.startsWith('Haggai and Zechariah'))?.y).toBe(B(520));
  });
});

describe('Persia and the return', () => {
  const mt = compute('mt', 'auto');
  const B = (bc: number) => mt.anchors.K + 931 - bc;

  it('places the Persian kings', () => {
    expect(mt.byId.cyrus.rg).toEqual([B(539), B(530)]);
    expect(mt.byId.cyrus.d).toBe(B(530));
    expect(mt.byId.artaxerxes.rg).toEqual([B(465), B(424)]);
    expect(mt.byId.dariusmede.b).toBe(B(539) - 62);
  });

  it('dates the leaders of the return by regnal years', () => {
    expect(mt.byId.ezra.b).toBe(B(458));
    expect(mt.byId.nehemiah.b).toBe(B(445));
    expect(mt.byId.esther.act).toBe(true);
    expect(mt.byId.esther.cat).toBe('post');
  });

  it('adds return events and Persian accessions', () => {
    const ev = resolveEvents(mt, 'en', new Set(['esther', 'cyrus']));
    expect(ev.find(e => e.text.startsWith('Esther becomes queen'))?.y).toBe(B(479));
    expect(ev.some(e => e.text === 'Cyrus the Great becomes king of Persia')).toBe(true);
  });
});

describe('Assyria and Babylon', () => {
  const mt = compute('mt', 'auto');
  const B = (bc: number) => mt.anchors.K + 931 - bc;

  it('places the kings of Assyria and Babylon', () => {
    expect(mt.byId.sennacherib.rg).toEqual([B(705), B(681)]);
    expect(mt.byId.nebuchadnezzar.rg).toEqual([B(605), B(562)]);
    expect(mt.byId.nebuchadnezzar.realm).toBe('babylon');
    expect(mt.byId.belshazzar.d).toBe(B(539));
    expect(mt.byId.nabonidus.d).toBeNull();
  });

  it('places the kings of Aram', () => {
    expect(mt.byId.rezin.d).toBe(B(732));
    expect(mt.byId.hazael.rg).toEqual([B(842), B(796)]);
    const ev = resolveEvents(mt, 'en', new Set(['hazael']));
    expect(ev.some(e => e.text === 'Hazael becomes king of Aram')).toBe(true);
  });

  it('places Moab and Edom', () => {
    expect(mt.byId.mesha.rg).toEqual([B(860), B(830)]);
    expect(mt.byId.eglon.b).toBe(mt.anchors.E + 123);
    expect(mt.byId.eglon.d).toBe(mt.anchors.E + 141);
    const ev = resolveEvents(mt, 'en', new Set(['balak', 'mesha']));
    expect(ev.some(e => e.text === 'Mesha becomes king of Moab')).toBe(true);
    expect(ev.some(e => e.text.startsWith('Balak becomes'))).toBe(false);
  });

  it('places Ammon and Philistia from Saul and David', () => {
    const R = mt.anchors.R;
    expect(mt.byId.nahash.b).toBe(R - 80);
    expect(mt.byId.achish.act).toBe(true);
    expect(mt.byId.baalis.b).toBe(B(586));
  });

  it('puts the temple in Hiram’s 12th year', () => {
    expect(mt.anchors.T - mt.byId.hiram.rg![0] + 1).toBe(12);
    expect(mt.byId.hiram.b).toBe(B(979) - 19);
    expect(mt.byId.ethbaal.realm).toBe('tyre');
  });

  it('places the pharaohs', () => {
    expect(mt.byId.necho2.rg).toEqual([B(610), B(595)]);
    expect(mt.byId.shishak.rg![0]).toBeLessThan(mt.anchors.K);
    const ev = resolveEvents(mt, 'en', new Set(['necho2']));
    expect(ev.some(e => e.text === 'Necho II becomes king of Egypt')).toBe(true);
  });

  it('adds their accessions and events', () => {
    const ev = resolveEvents(mt, 'en', new Set(['sennacherib', 'nebuchadnezzar']));
    expect(ev.some(e => e.text === 'Sennacherib becomes king of Assyria')).toBe(true);
    expect(ev.find(e => e.text.startsWith('Nebuchadnezzar defeats'))?.y).toBe(B(605));
  });

  it('writes the automatic king line without Thiele', async () => {
    const { noteFor } = await import('../src/data/notes');
    expect(noteFor('sennacherib', mt, 'en')).toContain('King of Assyria: reigned 24 years. Dates: 705–681');
  });
});

describe('Judges', () => {
  const all = computeAll('auto');
  const mt = all.mt;
  const { E, R } = mt.anchors;

  it('runs Othniel to Jair in order from the Exodus', () => {
    expect(mt.byId.othniel.b).toBe(E + 83);
    expect(mt.byId.othniel.d! - mt.byId.othniel.b).toBe(40);
    expect(mt.byId.jair.d).toBe(E + 316);
    expect(mt.byId['opp-cushan'].era).toBe(true);
  });

  it('ends the Philistine 40 years at Mizpah and fits Samson inside', () => {
    const ph = mt.byId['opp-philistines'];
    expect(ph.d! - ph.b).toBe(40);
    expect(ph.d).toBe(mt.byId.eli.d! + 21);
    expect(mt.byId.samson.rg).toEqual([R - 124, R - 104]);
  });

  it('puts Jephthah about 300 years after Heshbon in the Hebrew text', () => {
    const years = mt.byId.jephthah.b - (E + 40);
    expect(years).toBeGreaterThanOrEqual(290);
    expect(years).toBeLessThanOrEqual(305);
  });

  it('keeps every judge before Saul', () => {
    for (const id of ['abdon', 'samson', 'jair']) expect(mt.byId[id].d!).toBeLessThanOrEqual(R - 80);
  });
});
