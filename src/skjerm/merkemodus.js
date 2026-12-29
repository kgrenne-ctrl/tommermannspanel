// «Ett og ett mål»: løpende mål i stor skrift over hele skjermen, ett om gangen (PLAN.md punkt 4,
// Merkemodus). Laget for telefonen i den ene hånda og tommestokken i den andre: knappene står
// nederst, der tommelen er, og skjermen holdes på så lenge visningen er åpen.
// Regner ingenting. Skjermene gir en liste: { tittel, punkter: [{ navn, mal, linjer: [tekst] }] }.

const lister = new Map();   // nøkkel -> lista fra siste gang skjermen ble tegnet
const plass = new Map();    // nøkkel -> { innhold, i }: hvor man var, så lenge målene er de samme
let apen = null;            // { nokkel, i }
let skjermlas = null;
let forrigeFokus = null;

const vask = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const innholdAv = (liste) => liste.punkter.map((p) => p.mal).join('|');

// Knappen som åpner visningen. Lista huskes, så knappen kan tegnes som vanlig HTML.
export function merkeknapp(nokkel, liste, tekst = 'Vis ett og ett mål') {
  lister.set(nokkel, liste);
  if (!liste.punkter.length) return '';
  return `<button type="button" class="knapp primar bred merkeknapp" data-merk="${nokkel}">${tekst}</button>`;
}

const boks = document.createElement('dialog');
boks.id = 'merkemodus';
boks.setAttribute('aria-labelledby', 'merk-tittel');
boks.innerHTML = `
  <div class="merk-topp"><span><strong id="merk-tittel"></strong><small class="merk-teller"></small></span>
    <button type="button" class="knapp" data-merk-lukk>Lukk</button></div>
  <div class="merk-midt" aria-live="polite" aria-atomic="true">
    <p class="merk-navn"></p><p class="merk-mal"></p><div class="merk-linjer"></div></div>
  <div class="merk-framdrift" aria-hidden="true"><span></span></div>
  <div class="merk-bunn">
    <button type="button" class="knapp" data-merk-forrige>Forrige</button>
    <button type="button" class="knapp primar" data-merk-neste></button></div>`;
document.body.append(boks);

function vis() {
  const liste = lister.get(apen.nokkel);
  const p = liste.punkter[apen.i];
  const siste = apen.i === liste.punkter.length - 1;
  boks.querySelector('#merk-tittel').textContent = liste.tittel;
  boks.querySelector('.merk-navn').textContent = p.navn;
  boks.querySelector('.merk-teller').textContent = `${apen.i + 1} av ${liste.punkter.length}`;
  const mal = boks.querySelector('.merk-mal');
  mal.textContent = p.mal;
  mal.classList.toggle('lang', p.mal.length > 5);
  boks.querySelector('.merk-linjer').innerHTML = (p.linjer ?? []).filter(Boolean).map((t) => `<p>${vask(t)}</p>`).join('');
  boks.querySelector('.merk-framdrift span').style.width = `${((apen.i + 1) / liste.punkter.length) * 100}%`;
  boks.querySelector('[data-merk-forrige]').disabled = apen.i === 0;
  boks.querySelector('[data-merk-neste]').textContent = siste ? 'Ferdig' : 'Neste';
  // Er alle merket, starter man på nytt neste gang
  plass.set(apen.nokkel, { innhold: innholdAv(liste), i: siste ? 0 : apen.i });
}

async function holdSkjermenPa() {
  try {
    skjermlas = await navigator.wakeLock?.request('screen') ?? null;
    if (!apen) slippSkjermen(); // lukket mens vi ventet på svar
  } catch {
    skjermlas = null; // ikke støttet, eller telefonen sparer strøm
  }
}
function slippSkjermen() {
  skjermlas?.release().catch(() => {});
  skjermlas = null;
}

function apne(nokkel) {
  const liste = lister.get(nokkel);
  if (!liste?.punkter.length || typeof boks.showModal !== 'function') return;
  const forrige = plass.get(nokkel);
  apen = { nokkel, i: forrige?.innhold === innholdAv(liste) ? forrige.i : 0 };
  forrigeFokus = document.activeElement;
  vis();
  boks.showModal();
  boks.querySelector('[data-merk-neste]').focus();
  // Et eget steg i historikken, så tilbakeknappen på telefonen lukker visningen
  window.history.pushState({ merkemodus: true }, '');
  holdSkjermenPa();
}

function rydd() {
  if (!apen) return;
  apen = null;
  if (boks.open) boks.close();
  slippSkjermen();
  forrigeFokus?.focus?.({ preventScroll: true });
}
const lukk = () => { if (apen) window.history.back(); };

document.addEventListener('click', (hendelse) => {
  const knapp = hendelse.target.closest('[data-merk]');
  if (knapp) apne(knapp.dataset.merk);
});
boks.addEventListener('click', (hendelse) => {
  const knapp = hendelse.target.closest('button');
  if (!knapp || !apen) return;
  if (knapp.dataset.merkLukk !== undefined) { lukk(); return; }
  const antall = lister.get(apen.nokkel).punkter.length;
  if (knapp.dataset.merkForrige !== undefined) apen.i = Math.max(0, apen.i - 1);
  else if (apen.i === antall - 1) { lukk(); return; } else apen.i += 1;
  vis();
});
boks.addEventListener('cancel', (hendelse) => { hendelse.preventDefault(); lukk(); });
window.addEventListener('popstate', rydd);
// Skjermlåsen slippes når man bytter app. Ta den igjen når man kommer tilbake.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && apen) holdSkjermenPa();
});
