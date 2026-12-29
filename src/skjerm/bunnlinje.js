// Linja nederst på telefonen: de viktigste tallene mens man fyller ut skjemaet, og en knapp til
// resultatet. Står man i resultatet, går knappen tilbake til målene. Da slipper man å bla gjennom
// hele skjemaet for hver endring. Leser bare det som allerede står i resultatet, regner ingenting.
// Skjules på bred skjerm (stil.css), der skjema og resultat står ved siden av hverandre.

const DELER = [
  { skjema: 'skjema', resultat: 'resultat' },
  { skjema: 'vegg-skjema', resultat: 'vegg-resultat' },
  { skjema: 'trapp-skjema', resultat: 'trapp-resultat' },
  { skjema: 'matte-skjema', resultat: 'matte-resultat' },
];
const finn = (id) => document.getElementById(id);
const linje = finn('bunnlinje');
const tall = finn('bunn-tall');
const knapp = finn('bunn-knapp');

// Tastaturet er oppe når man står i et tekstfelt og det synlige området er blitt mye lavere. Da skyves
// linja ut, så den ikke dekker feltet på telefoner der den ellers hadde lagt seg over tastaturet.
const hoyest = new Map(); // bredde -> største høyde
function sjekkTastatur() {
  const hoyde = window.visualViewport?.height ?? window.innerHeight;
  const storst = Math.max(hoyde, hoyest.get(window.innerWidth) ?? 0);
  hoyest.set(window.innerWidth, storst);
  const skriver = document.activeElement?.matches('input[type="text"], textarea') ?? false;
  linje.classList.toggle('tastatur', skriver && storst - hoyde > 150);
}

let del = null;
let venter = false;

const synlig = (el) => el !== null && el.getClientRects().length > 0;

function innhold(resultat) {
  const forste = resultat.querySelector('.del');
  if (!forste) return '';
  const merke = forste.querySelector('.del-topp .merke')?.outerHTML ?? '';
  if (forste.dataset.bunn) return `${merke}<span>${forste.dataset.bunn}</span>`;
  const kort = [...forste.querySelectorAll('.nokkeltall .kort')].slice(0, 2)
    .map((k) => `<span><small>${k.querySelector('.kort-tittel').textContent}</small> <strong>${k.querySelector('.kort-verdi').textContent}</strong></span>`);
  if (kort.length) return kort.join('');
  return merke || '<span class="merke merke-feil">Sjekk målene</span>';
}

function oppdater() {
  venter = false;
  del = DELER.find((d) => synlig(finn(d.skjema))) ?? null;
  const html = del ? innhold(finn(del.resultat)) : '';
  linje.hidden = !html;
  document.body.classList.toggle('har-bunnlinje', Boolean(html));
  if (!html) return;
  // Bare når noe er nytt, så skjermleseren ikke leser det samme om igjen når man blar
  if (tall.dataset.html !== html) { tall.innerHTML = html; tall.dataset.html = html; }
  const under = finn(del.resultat).getBoundingClientRect().top > window.innerHeight * 0.5;
  knapp.textContent = under ? 'Se resultat' : 'Endre mål';
  knapp.dataset.til = under ? del.resultat : del.skjema;
}

function snart() {
  if (venter) return;
  venter = true;
  requestAnimationFrame(oppdater);
}

knapp.addEventListener('click', () => {
  document.activeElement?.blur?.(); // lukker tastaturet
  const mal = finn(knapp.dataset.til);
  (knapp.dataset.til === del.resultat ? mal.querySelector('.del') ?? mal : mal).scrollIntoView({ block: 'start' });
});

new MutationObserver(snart).observe(document.querySelector('main'), {
  childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'],
});
window.addEventListener('scroll', snart, { passive: true });
window.addEventListener('resize', () => { sjekkTastatur(); snart(); });
window.visualViewport?.addEventListener('resize', sjekkTastatur);
document.addEventListener('focusin', sjekkTastatur);
document.addEventListener('focusout', () => setTimeout(sjekkTastatur, 50));
sjekkTastatur();
snart();
