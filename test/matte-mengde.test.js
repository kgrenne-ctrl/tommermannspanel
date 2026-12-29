// Tester for betong og kappliste. Kontrolleksemplene fra PLAN-matte.md punkt 4 står først og
// skal aldri slettes. Kjøres med: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { regnBetong } from '../src/matte/mengde.js';
import { lagKappliste } from '../src/matte/kappliste.js';

const naer = (a, b, m) => assert.ok(Math.abs(a - b) <= m, `${a} skulle vært ${b}`);

test('Betong, kontrolleksempel: plate, rund søyle og trapp', () => {
  naer(regnBetong({ type: 'plate', lengde: 6000, bredde: 4000, tykkelse: 100 }).netto, 2.4, 1e-9);
  naer(regnBetong({ type: 'rund', diameter: 300, hoyde: 2400 }).netto, 0.170, 0.0005);
  const t = regnBetong({ type: 'trapp', antall: 5, opptrinn: 170, inntrinn: 275, bredde: 1000, tykkelse: 120 });
  naer(t.trinn, 0.117, 0.0005);
  naer(t.plate, 0.194, 0.0005);
  naer(t.netto, 0.311, 0.0005);
});

test('Betong: antall og svinn', () => {
  const r = regnBetong({ type: 'firkant', lengde: 200, bredde: 300, hoyde: 1000, antall: 6, svinn: 10 });
  naer(r.netto, 0.36, 1e-9);
  naer(r.medSvinn, 0.396, 1e-9);
});

test('Betong: umulige mål gir beskjed', () => {
  assert.equal(regnBetong({ type: 'plate', lengde: 0, bredde: 1, tykkelse: 1 }).ok, false);
  assert.equal(regnBetong({ type: 'plate', lengde: 60004000, bredde: 1000, tykkelse: 100 }).ok, false);
  assert.equal(regnBetong({ type: 'rund', diameter: 300, hoyde: 1000, antall: 1.5 }).ok, false);
  assert.equal(regnBetong({ type: 'kule' }).ok, false);
});

test('Kappliste, kontrolleksempel: 4 × 2400, 3 × 1800 og 2 × 1200 av 5400', () => {
  const r = lagKappliste({ lengder: [5400], snitt: 3,
    biter: [{ lengde: 2400, antall: 4 }, { lengde: 1800, antall: 3 }, { lengde: 1200, antall: 2 }] });
  assert.equal(r.antall, 4);
  assert.equal(r.nedre, 4);
  assert.deepEqual(r.kapp, [
    { antall: 2, biter: [2400, 2400], rest: 597 },
    { antall: 1, biter: [1800, 1800, 1200], rest: 594 },
    { antall: 1, biter: [1800, 1200], rest: 2397 },
  ]);
});

test('Kappliste: 300 tilfeldige lister. Alle biter med én gang, ingen lengde overfylt, aldri under nedre grense', () => {
  let s = 7;
  const t = (a, b) => { s = (s * 1664525 + 1013904223) % 4294967296; return Math.round(a + (s / 4294967296) * (b - a)); };
  for (let i = 0; i < 300; i += 1) {
    const biter = Array.from({ length: t(1, 6) }, () => ({ lengde: t(200, 4800), antall: t(1, 8) }));
    const lengder = [4800, t(4900, 6000)];
    const snitt = t(0, 5);
    const r = lagKappliste({ lengder, snitt, biter });
    assert.equal(r.ok, true);
    const ut = r.kapp.flatMap((k) => Array(k.antall).fill(k.biter)).flat().sort((a, b) => a - b);
    const inn = biter.flatMap((b) => Array(b.antall).fill(b.lengde)).sort((a, b) => a - b);
    assert.deepEqual(ut, inn);
    assert.equal(r.kapp.reduce((a, k) => a + k.antall, 0), r.antall);
    for (const k of r.kapp) {
      const brukt = k.biter.reduce((a, b) => a + b, 0) + (k.biter.length - 1) * snitt;
      assert.ok(brukt <= r.lengde + 1e-6);
      assert.ok(Math.abs(r.lengde - brukt - k.rest) < 1e-6);
    }
    assert.ok(r.antall >= r.nedre);
    for (const a of r.alternativer) assert.ok(a.lopemeter >= r.lopemeter);
  }
});

test('Kappliste: for lang bit, tomt og desimaltall i antall gir beskjed', () => {
  assert.match(lagKappliste({ lengder: [3600], snitt: 3, biter: [{ lengde: 4000, antall: 1 }] }).feil[0], /får ikke plass/);
  assert.equal(lagKappliste({ lengder: [], biter: [] }).ok, false);
  assert.equal(lagKappliste({ lengder: [5400], biter: [{ lengde: 100, antall: 1.5 }] }).ok, false);
  // En lengde som er for kort, hoppes over når en annen holder
  const r = lagKappliste({ lengder: [3600, 4800], snitt: 3, biter: [{ lengde: 4000, antall: 1 }] });
  assert.equal(r.lengde, 4800);
  assert.deepEqual(r.forKorte, [3600]);
});
