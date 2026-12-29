// Felles for alle tallfelt i appen.
// - Sier fra når det som er skrevet ikke er et tall. Ellers ble feltet lest som tomt, og et valgfritt
//   mål eller en innstilling ble stille borte.
// - Enter på tastaturet går til neste felt, og lukker tastaturet på det siste.

import { lesTall } from './format.js';

const erTallfelt = (el) => el?.matches?.('input[inputmode="decimal"]');

function sjekk(felt) {
  const feil = felt.value.trim() !== '' && lesTall(felt.value) === null;
  const forrige = felt.getAttribute('aria-invalid') === 'true';
  if (feil === forrige) return;
  if (feil) {
    felt.setAttribute('aria-invalid', 'true');
    felt.insertAdjacentHTML('afterend', '<small class="feltfeil" role="alert">Skriv bare tall</small>');
  } else {
    felt.removeAttribute('aria-invalid');
    felt.parentElement.querySelector('.feltfeil')?.remove();
  }
}

document.addEventListener('input', (hendelse) => { if (erTallfelt(hendelse.target)) sjekk(hendelse.target); });

document.addEventListener('keydown', (hendelse) => {
  if (hendelse.key !== 'Enter' || !erTallfelt(hendelse.target)) return;
  hendelse.preventDefault();
  const felt = [...hendelse.target.form.querySelectorAll('input[type="text"]')]
    .filter((f) => f.getClientRects().length > 0 && !f.closest('details:not([open])'));
  const neste = felt[felt.indexOf(hendelse.target) + 1];
  if (neste) neste.focus(); else hendelse.target.blur();
});

// Tomme innstillinger regnes med standardverdien. Vis den i feltet, så man ser hva som gjelder.
export function visStandard(id, verdi) {
  document.getElementById(id).placeholder = String(verdi).replace('.', ',');
}
