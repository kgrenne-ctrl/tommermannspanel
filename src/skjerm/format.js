// Små hjelpere for tall på skjermen. Ingen regning av kledning her.

// Leser et tall slik folk skriver det på mobilen: "1350", "92,4", "1 350".
// Gir null hvis feltet er tomt eller ikke er et tall.
export function lesTall(tekst) {
  if (tekst === null || tekst === undefined) return null;
  const rent = String(tekst).replace(/\s/g, '');
  const renset = rent.replace(',', '.');
  if (renset === '') return null;
  // «2.400» og «12.500»: punktum som tusenskille. Uten dette ble 2.400 lest som 2,4 mm.
  if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(rent)) return Number(rent.replace(/\./g, ''));
  const tall = Number(renset);
  return Number.isFinite(tall) ? tall : null;
}

// Skriver et mål på norsk: desimalkomma og mellomrom som tusenskille.
export function mm(tall, desimaler = 0) {
  return tall.toLocaleString('nb-NO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: desimaler,
  });
}

// Skriver en vinkel på norsk med gradtegn: 22,5°. Vinkler vises med én desimal.
export function grader(tall, desimaler = 1) {
  return `${mm(tall, desimaler)}°`;
}

// Navn som brukeren skriver, settes rett inn i siden og i tegningene. Tegnene < og > ville
// blitt lest som kode og ødelagt visningen, så de tas bort.
export function trygtNavn(tekst) {
  return String(tekst ?? '').replace(/[<>]/g, '').trim();
}
