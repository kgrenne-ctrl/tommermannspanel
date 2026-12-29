// Skjermdelen for Matte: menyen med utregningene, og skjema og resultat for den som er åpen.
// Alt bygges ut fra oppføringene i matte-liste.js. Regner aldri selv, all matematikk ligger i
// src/matte/. Adressen styrer hva som vises: #matte er menyen, #matte/fall en utregning (se verktoy.js).
// Lagres under nøkkelen «matte»: { apen, verdier: { [id]: {...} }, sist: [id],
// favoritter: [id] }.

import { GRUPPER, KALKULATORER, finnKalkulator, sokKalkulatorer, tekstFor, startverdier, erSynlig, lesInndata } from './matte-liste.js';
import { kort, boks } from './biter.js';
import { lagre, hent } from './lagring.js';
import { ikonSvg } from './matte-ikoner.js';
import { merkeknapp } from './merkemodus.js';
import { lesTall } from './format.js';

const rot = document.getElementById('matte-del');

// Så mange av de sist brukte som huskes
const SIST_ANTALL = 4;

const lagret = hent('matte');
const tilstand = {
  apen: lagret?.apen && finnKalkulator(lagret.apen) ? lagret.apen : null,
  verdier: lagret?.verdier ?? {},
  sist: (lagret?.sist ?? []).filter((id) => finnKalkulator(id)),
  favoritter: (lagret?.favoritter ?? []).filter((id) => finnKalkulator(id)),
};

const lagreTilstand = () => lagre('matte', tilstand);

// ---------- Menyen ----------

let sok = '';

const STJERNE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>';

function stjerneKnapp(k) {
  const er = tilstand.favoritter.includes(k.id);
  return `<button type="button" class="matte-stjerne" data-stjerne="${k.id}" aria-pressed="${er}" aria-label="Favoritt: ${k.tittel}">${STJERNE}</button>`;
}

function menyKnapp(k) {
  return `<div class="matte-rad"><button type="button" class="matte-valg" data-kalk="${k.id}">
    <span class="matte-ikon">${ikonSvg(k.id)}</span>
    <span class="matte-valg-tekst"><strong>${k.tittel}</strong><span>${k.beskrivelse}</span></span></button>${stjerneKnapp(k)}</div>`;
}

function menyListe() {
  if (sok.trim()) {
    const treff = sokKalkulatorer(sok);
    return treff.length ? `<div class="matte-meny">${treff.map(menyKnapp).join('')}</div>`
      : '<p class="hjelp stor">Ingen utregning passer til søket. Prøv et annet ord.</p>';
  }
  const deler = [];
  // Sist brukt er små knapper på én linje eller to, så lista under ikke skyves langt ned
  const sist = tilstand.sist.filter((id) => !tilstand.favoritter.includes(id));
  if (sist.length) {
    deler.push(`<h3>Sist brukt</h3><div class="matte-sist">${sist.map((id) =>
      `<button type="button" data-kalk="${id}">${finnKalkulator(id).tittel}</button>`).join('')}</div>`);
  }
  if (tilstand.favoritter.length) {
    deler.push(`<h3>Favoritter</h3><div class="matte-meny">${tilstand.favoritter.map((id) => menyKnapp(finnKalkulator(id))).join('')}</div>`);
  }
  for (const g of GRUPPER) {
    const iGruppa = KALKULATORER.filter((k) => k.gruppe === g.id && !tilstand.favoritter.includes(k.id));
    if (iGruppa.length) deler.push(`<h3>${g.tittel}</h3><div class="matte-meny">${iGruppa.map(menyKnapp).join('')}</div>`);
  }
  return deler.join('');
}

function visMeny() {
  sok = '';
  rot.innerHTML = `<section class="del"><h2>Hva vil du regne ut?</h2>
    <label class="felt matte-sok"><span>Søk</span>
      <input type="text" id="matte-sok" enterkeyhint="search" autocomplete="off" autocapitalize="off" placeholder="f.eks. rekkverk eller sluk"></label>
    <div id="matte-liste">${menyListe()}</div></section>`;
}

// Snarveiene på forsiden: favorittene først, så de sist brukte. Ingen av delene gir en tom liste.
export function snarveier() {
  return [...new Set([...tilstand.favoritter, ...tilstand.sist])].slice(0, 4).map(finnKalkulator);
}

// ---------- Skjema ----------

function feltHtml(f, v) {
  const id = `m-${f.id}`;
  const ledetekst = tekstFor(f.ledetekst, v);
  const hjelp = tekstFor(f.hjelp, v);
  let inndata;
  if (f.type === 'valg') {
    inndata = `<select id="${id}" data-felt-id="${f.id}">${f.valg.map((o) =>
      `<option value="${o.verdi}"${o.verdi === v[f.id] ? ' selected' : ''}>${o.tekst}</option>`).join('')}</select>`;
  } else {
    inndata = `<input id="${id}" data-felt-id="${f.id}" type="text" inputmode="decimal" `
      + `placeholder="${tekstFor(f.plassholder, v)}" value="${String(v[f.id] ?? '').replace(/"/g, '')}">`;
  }
  return `<div class="matte-felt${f.halv ? ' halv' : ''}" data-felt="${f.id}"${erSynlig(f, v) ? '' : ' hidden'}>
    <label class="felt" for="${id}"><span data-ledetekst>${ledetekst}</span>${inndata}</label>
    <p class="hjelp" data-hjelp${hjelp ? '' : ' hidden'}>${hjelp}</p></div>`;
}

function visKalkulator(k) {
  const v = tilstand.verdier[k.id];
  rot.innerHTML = `
    <button type="button" class="knapp lenkeknapp matte-tilbake" data-tilbake>Tilbake til alle utregningene</button>
    <div class="matte-kalk">
      <form id="matte-skjema" autocomplete="off" onsubmit="return false">
        <section class="del">
          <div class="del-topp"><h2>${k.tittel}</h2>${stjerneKnapp(k)}</div>
          <div class="matte-rutenett">${k.felt.map((f) => feltHtml(f, v)).join('')}</div>
          <div class="knapperad to">
            <button type="button" class="knapp lenkeknapp" data-eksempel>Fyll inn eksempel</button>
            <button type="button" class="knapp fare" data-tom>Tøm</button>
          </div>
        </section>
      </form>
      <section id="matte-resultat"></section>
    </div>`;
  visResultat(k);
}

// Etter hver endring: skjul og vis felt, og bytt ledetekst, plassholder og hjelp som følger
// verdiene. Skjemaet tegnes ikke på nytt, så man blir stående i feltet man skriver i.
function oppdaterSkjema(k) {
  const v = tilstand.verdier[k.id];
  for (const f of k.felt) {
    const boksen = rot.querySelector(`[data-felt="${f.id}"]`);
    boksen.hidden = !erSynlig(f, v);
    boksen.querySelector('[data-ledetekst]').textContent = tekstFor(f.ledetekst, v);
    const hjelp = boksen.querySelector('[data-hjelp]');
    hjelp.textContent = tekstFor(f.hjelp, v);
    hjelp.hidden = !hjelp.textContent;
    if (f.type === 'tall') boksen.querySelector('input').placeholder = tekstFor(f.plassholder, v);
  }
}

// ---------- Resultat ----------

function visVarsler(varsler) {
  const linjer = (niva) => varsler.filter((x) => x.niva === niva)
    .map((x) => `<p>${x.tekst}${x.kilde ? ` (${x.kilde})` : ''}</p>`).join('');
  const deler = [];
  if (linjer('ma')) deler.push(boks('feil', `<p><strong>Må fikses før du begynner</strong></p>${linjer('ma')}`));
  if (linjer('bor')) deler.push(boks('varsel', `<p><strong>Bør sjekkes</strong></p>${linjer('bor')}`));
  if (linjer('vite')) deler.push(boks('info', `<p><strong>Greit å vite</strong></p>${linjer('vite')}`));
  return deler.join('');
}

// Tabell med løpende mål. Første kolonne er nummeret, de andre er tall og står til høyre.
function listeHtml({ tittel, kolonner, rader, merk = false, brytes = false }, k) {
  const knapp = merk ? merkeknapp(`matte-${k.id}`, { tittel, punkter: rader.map(([nr, mal, ...andre]) => ({
    navn: `Nr ${nr}`, mal, linjer: [kolonner[1], ...andre.map((a, i) => `${kolonner[i + 2].replace(' (mm)', '')}: ${a} mm`)] })) }) : '';
  return `${knapp}<table class="maltabell matte-liste${brytes ? ' brytes' : ''}">
    <caption>${tittel}</caption>
    <thead><tr>${kolonner.map((k) => `<th>${k}</th>`).join('')}</tr></thead>
    <tbody>${rader.map((rad) => `<tr>${rad.map((celle) => `<td class="tall">${celle}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

function visResultat(k) {
  const ut = document.getElementById('matte-resultat');
  const d = lesInndata(k, tilstand.verdier[k.id]);
  const mangler = k.mangler(d);
  if (mangler) {
    ut.innerHTML = `<p class="hjelp stor">${mangler}</p>`;
    return;
  }
  const svar = k.regn(d);
  if (!svar.ok) {
    ut.innerHTML = `<section class="del">${boks('feil', svar.feil.map((t) => `<p>${t}</p>`).join(''))}</section>`;
    return;
  }
  const { nokkeltall, utregning, forklaring = [], liste = null } = k.vis(svar, d);
  ut.innerHTML = `
    <section class="del">
      <h2>Resultat</h2>
      <div class="nokkeltall">${nokkeltall.map(([t, verdi, under]) => kort(t, verdi, under)).join('')}</div>
      ${forklaring.length ? `<div class="matte-forklaring">${forklaring.map((t) => `<p>${t}</p>`).join('')}</div>` : ''}
      ${visVarsler(svar.varsler ?? [])}
      ${k.tegn ? `<div class="matte-tegning">${k.tegn(svar, d)}</div>` : ''}
      ${liste ? listeHtml(liste, k) : ''}
      <details class="detaljer matte-utregning">
        <summary>Slik er det regnet</summary>
        ${utregning.map((linje) => `<p>${linje}</p>`).join('')}
      </details>
    </section>`;
}

// ---------- Åpne, lukke og endre ----------

// Åpnet fra menyen: da ligger menyen ett steg tilbake i historikken
let fraMenyen = false;
export const glemMenyen = () => { fraMenyen = false; }; // man er tilbake på forsiden

export const apenUtregning = () => tilstand.apen;

// Viser menyen (null) eller en utregning. Kalles når adressen endrer seg.
export function visMatte(id) {
  const k = id ? finnKalkulator(id) : null;
  tilstand.apen = k ? k.id : null;
  if (!k) {
    fraMenyen = false;
    visMeny();
  } else {
    tilstand.verdier[k.id] = startverdier(k, tilstand.verdier[k.id]);
    tilstand.sist = [k.id, ...tilstand.sist.filter((s) => s !== k.id)].slice(0, SIST_ANTALL);
    visKalkulator(k);
  }
  lagreTilstand();
}

// Tilbake til menyen, uten at tilbakeknappen på telefonen får et ekstra steg
function lukk() {
  if (fraMenyen) window.history.back();
  else window.location.replace('#matte');
}

// Spør før det som er skrevet inn blir borte, men ikke for ett eller to tall
function spor(k, tekst) {
  const fylt = k.felt.filter((f) => f.type === 'tall' && lesTall(tilstand.verdier[k.id][f.id] ?? '') !== null
    && String(tilstand.verdier[k.id][f.id]) !== String(k.eksempel[f.id] ?? startverdier(k, {})[f.id] ?? ''));
  return fylt.length < 3 || window.confirm(tekst);
}

rot.addEventListener('click', (hendelse) => {
  const knapp = hendelse.target.closest('button');
  if (!knapp) return;
  if (knapp.dataset.kalk) { fraMenyen = true; window.location.hash = `#matte/${knapp.dataset.kalk}`; return; }
  if (knapp.dataset.tilbake !== undefined) { lukk(); return; }
  if (knapp.dataset.stjerne) {
    const id = knapp.dataset.stjerne;
    const er = tilstand.favoritter.includes(id);
    tilstand.favoritter = er ? tilstand.favoritter.filter((f) => f !== id) : [...tilstand.favoritter, id];
    lagreTilstand();
    if (tilstand.apen) {
      knapp.setAttribute('aria-pressed', String(!er));
    } else {
      // Lista over endrer høyde. Hold knappen på samme sted på skjermen, så man ikke mister plassen.
      const foer = knapp.getBoundingClientRect().top;
      document.getElementById('matte-liste').innerHTML = menyListe();
      const ny = rot.querySelector(`[data-stjerne="${id}"]`);
      window.scrollBy({ top: ny.getBoundingClientRect().top - foer, behavior: 'instant' });
      ny.focus({ preventScroll: true });
    }
    return;
  }
  const k = finnKalkulator(tilstand.apen);
  if (!k) return;
  if (knapp.dataset.eksempel !== undefined) {
    if (!spor(k, 'Erstatte målene du har skrevet inn med eksempelet?')) return;
    tilstand.verdier[k.id] = startverdier(k, { ...k.eksempel });
  } else if (knapp.dataset.tom !== undefined) {
    if (!spor(k, 'Tømme alle målene i denne utregningen?')) return;
    tilstand.verdier[k.id] = startverdier(k, {});
  } else {
    return;
  }
  lagreTilstand();
  visKalkulator(k);
});

// Regn på nytt bare på 'input' (se CLAUDE.md om hvorfor ikke 'change'). Nedtrekk sender også 'input'.
rot.addEventListener('input', (hendelse) => {
  if (hendelse.target.id === 'matte-sok') {
    sok = hendelse.target.value;
    document.getElementById('matte-liste').innerHTML = menyListe();
    return;
  }
  const felt = hendelse.target.closest('[data-felt-id]');
  const k = finnKalkulator(tilstand.apen);
  if (!felt || !k) return;
  tilstand.verdier[k.id][felt.dataset.feltId] = felt.value;
  lagreTilstand();
  oppdaterSkjema(k);
  visResultat(k);
});
