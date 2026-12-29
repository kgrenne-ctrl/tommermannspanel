// Tester for mobilrunden (2026-12-29): søket i Matte, talltastatur på målfelt, og at trappeskjemaet er
// delt i seksjoner uten at noe felt er blitt borte. Kjøres med: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KALKULATORER, sokKalkulatorer } from '../src/skjerm/matte-liste.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const id = (tekst) => sokKalkulatorer(tekst).map((k) => k.id);

test('Søk i Matte finner utregningen med ordene tømrerne bruker', () => {
  assert.equal(id('').length, KALKULATORER.length);
  assert.equal(id('  ').length, KALKULATORER.length);
  assert.deepEqual(id('gelender'), ['spiler']);
  assert.deepEqual(id('SLUK'), ['fall']);
  assert.ok(id('støp').includes('betong'));
  assert.equal(id('gjæring')[0], 'gjaering', 'treff i tittelen først');
  assert.deepEqual(id('finnes ikke'), []);
  for (const k of KALKULATORER) assert.ok(k.sok?.length > 5, `${k.id} mangler søkeord`);
});

test('Alle målfelt i skjemaene har talltastatur', () => {
  for (const [felt] of html.matchAll(/<input[^>]*type="text"[^>]*>/g)) {
    if (!felt.includes('id="v-navn"')) assert.ok(felt.includes('inputmode="decimal"'), felt);
  }
});

test('Trappeskjemaet: seksjonene står i rekkefølge, og sjeldne valg er sammenlagt', () => {
  const skjema = html.slice(html.indexOf('<form id="trapp-skjema"'), html.indexOf('<section id="trapp-resultat"'));
  const steder = ['<h2>Trappa</h2>', '<h2>Trinnene</h2>', '<h2>Vangen</h2>', 'id="t-trapphull"', 'id="t-flere"', 'id="t-eksempel"']
    .map((t) => skjema.indexOf(t));
  assert.ok(steder.every((s, i) => s > (steder[i - 1] ?? 0)), steder.join(' '));
  const flere = skjema.slice(steder[4], steder[5]);
  for (const felt of ['t-utstikk', 't-overkant', 't-tetteOpptrinn', 't-svinn', 't-data']) assert.ok(flere.includes(`id="${felt}"`), felt);
  for (const felt of ['t-hoyde', 't-bredde', 't-vangeBredde', 't-antallVanger', 't-trinnTykkelse']) {
    assert.ok(skjema.includes(`id="${felt}"`) && !flere.includes(`id="${felt}"`), `${felt} skal være synlig`);
  }
});
