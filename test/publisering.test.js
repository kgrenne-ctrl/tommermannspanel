// Feil funnet i gjennomgangen før publisering (2026-12-29), så de ikke kommer tilbake.
// Kjøres med: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { finnModuler } from '../scripts/versjon.mjs';
import { tolkRute } from '../src/skjerm/rute.js';
import { lesTall } from '../src/skjerm/format.js';
import { losFelt } from '../src/tommermann/solver.js';
import { losTrapp } from '../src/trapp/solver.js';
import { lagTrapphull } from '../src/trapp/trapphull.js';
import { fordelBord } from '../src/matte/inndeling.js';

const les = (fil) => readFileSync(new URL(`../${fil}`, import.meta.url), 'utf8');

test('Alle skriptene kan leses av nettleseren, også de som bare virker på skjermen', () => {
  for (const fil of finnModuler()) {
    execFileSync(process.execPath, ['--check', '--experimental-default-type=module', fileURLToPath(new URL(`../${fil}`, import.meta.url))], { stdio: 'pipe' });
  }
});

test('Adressen: snarveier inne i et verktøy skal aldri gi forsiden', () => {
  const verktoyFor = (id) => (id === 'del-oppsett' ? 'kledning' : null);
  assert.deepEqual(tolkRute('#del-oppsett', verktoyFor), { verktoy: 'kledning', under: null });
  assert.deepEqual(tolkRute('#matte/fall'), { verktoy: 'matte', under: 'fall' });
  assert.deepEqual(tolkRute('#trapp'), { verktoy: 'trapp', under: null });
  for (const hash of ['', '#', '#tull']) assert.equal(tolkRute(hash, verktoyFor).verktoy, null);
});

test('Tusenskille med punktum leses som tusen, ikke som desimal', () => {
  assert.equal(lesTall('2.400'), 2400);
  assert.equal(lesTall('12.500'), 12500);
  assert.equal(lesTall('92,4'), 92.4);
  assert.equal(lesTall('92.4'), 92.4);
  assert.equal(lesTall('abc'), null);
});

test('Urimelig store mål gir en feilmelding med en gang, ikke en app som låser seg', () => {
  assert.ok(losFelt({ L: 1e9, bu: 148, bo: 148 }).feil.length);
  assert.ok(losTrapp({ type: 'utvendig', hoyde: 1e9, ovreTrinn: 'dekke', lengdevalg: 'fri', nese: 20 }).feil.length);
});

test('Trapphull helt fram til forkanten av nederste trinn: minstemålet går alltid opp', () => {
  let antall = 0;
  for (let hoyde = 2400; hoyde <= 3200; hoyde += 50) {
    const l = losTrapp({ type: 'boenhet', hoyde, ovreTrinn: 'dekke', lengdevalg: 'fri', nese: 20 }).alle?.[0];
    if (!l) continue;
    const minst = lagTrapphull(l, { etasjeskiller: 300, type: 'boenhet' });
    const igjen = lagTrapphull(l, { etasjeskiller: 300, type: 'boenhet', hullLengde: minst.minsteHull });
    assert.equal(igjen.varsler.length, 0, `høyde ${hoyde}`);
    antall += 1;
  }
  assert.ok(antall > 10);
});

test('Terrassebord: valgt antall gir spalten nærmest den man ønsker', () => {
  let antall = 0;
  for (let bredde = 1000; bredde < 5000; bredde += 37) {
    const r = fordelBord({ bredde, bordbredde: 120, spalte: 5 });
    if (!r.ok) continue;
    for (const a of r.alternativer) {
      assert.ok(Math.abs(r.spalte - 5) <= Math.abs(a.spalte - 5) + 1e-9, `bredde ${bredde}`);
    }
    antall += 1;
  }
  assert.ok(antall > 50);
});

test('Bruk uten nett: ferske filer ved installering, og siden venter ikke evig på dårlig dekning', () => {
  const sw = les('sw.js');
  assert.ok(sw.includes("cache: 'reload'"));
  assert.ok(sw.includes('Promise.race'));
});
