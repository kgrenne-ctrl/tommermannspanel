// Regnemodell for kappliste i Matte (PLAN-matte.md punkt 4). Ingen skjermkode her. Mål i mm.
//
// Biter (lengde og antall) legges i hele lengder. Mellom to biter i samme lengde går ett sagsnitt.
// Metode: lengste bit først, inn i den første lengden den får plass i. Er svaret over nedre
// grense (summen av bitene delt på lengden), prøves flere rekkefølger. Det er ikke garantert
// beste løsning.
// Er det gitt flere lengder å kjøpe, regnes hver lengde for seg, og den som gir færrest
// løpemeter velges. Lengdene blandes ikke.

const erTall = (x) => typeof x === 'number' && Number.isFinite(x);
const SLINGRING = 1e-6;

const MAKS_BITER = 500;
const FORSOK = 300;

// Legger bitene i lengder i den rekkefølgen de står. `best` = i den lengden med minst til overs.
function leggI(biter, lengde, snitt, best) {
  const ut = [];
  for (const b of biter) {
    let valgt = null;
    for (const l of ut) {
      const etter = l.rest - snitt - b;
      if (etter < -SLINGRING) continue;
      if (!best) { valgt = l; break; }
      if (!valgt || l.rest < valgt.rest) valgt = l;
    }
    if (valgt) {
      valgt.biter.push(b);
      valgt.rest -= snitt + b;
    } else {
      ut.push({ biter: [b], rest: lengde - b });
    }
  }
  return ut;
}

// Tilfeldig rekkefølge med fast start, så samme inndata alltid gir samme svar
function lagTilfeldig() {
  let s = 12345;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

function kappEnLengde(biter, lengde, snitt) {
  const sum = biter.reduce((a, b) => a + b, 0);
  const nedre = Math.ceil(sum / lengde - SLINGRING);
  let beste = leggI(biter, lengde, snitt, false);
  const prov = (rekke, best) => {
    const svar = leggI(rekke, lengde, snitt, best);
    if (svar.length < beste.length) beste = svar;
  };
  if (beste.length > nedre) prov(biter, true);
  const tilfeldig = lagTilfeldig();
  for (let i = 0; i < FORSOK && beste.length > nedre; i += 1) {
    // Rist på rekkefølgen: lengste først, men hver bit flyttes litt
    const rekke = biter.map((b) => [b, b * (0.6 + 0.8 * tilfeldig())]).sort((a, b) => b[1] - a[1]).map(([b]) => b);
    prov(rekke, i % 2 === 0);
  }
  for (const l of beste) l.biter.sort((a, b) => b - a);
  return { lengde, antall: beste.length, nedre, lengder: beste, lopemeter: (beste.length * lengde) / 1000 };
}

// inndata: { lengder: [mm], snitt, biter: [{ lengde, antall }] }
// Gir { ok: true, lengde, antall, nedre, snitt, antallBiter, sumBiter, lopemeter, avkapp,
// kapp: [{ antall, biter: [mm], rest }] (like lengder slått sammen), alternativer, forKorte,
// varsler } eller { ok: false, feil }.
export function lagKappliste(inndata) {
  const snitt = erTall(inndata.snitt) ? inndata.snitt : 0;
  const lengder = [...new Set((inndata.lengder ?? []).filter((x) => x !== null && x !== undefined))];
  const biter = inndata.biter ?? [];
  const feil = [];
  if (!lengder.length) feil.push('Skriv inn en lengde du kan kjøpe.');
  if (lengder.some((x) => !erTall(x) || x <= 0)) feil.push('Lengden du kjøper må være større enn 0.');
  if (snitt < 0) feil.push('Sagsnittet kan ikke være under 0.');
  if (!biter.length) feil.push('Skriv inn minst én bit.');
  biter.forEach((b, i) => {
    if (!erTall(b.lengde) || b.lengde <= 0) feil.push(`Bit ${i + 1}: lengden må være større enn 0.`);
    if (!Number.isInteger(b.antall) || b.antall < 1) feil.push(`Bit ${i + 1}: antallet må være et helt tall, minst 1.`);
  });
  if (feil.length) return { ok: false, feil };
  const antallBiter = biter.reduce((a, b) => a + b.antall, 0);
  if (antallBiter > MAKS_BITER) return { ok: false, feil: [`Det blir over ${MAKS_BITER} biter. Del lista i to.`] };

  const alle = biter.flatMap((b) => Array(b.antall).fill(b.lengde)).sort((a, b) => b - a);
  const lange = lengder.filter((l) => l >= alle[0] - SLINGRING);
  if (!lange.length) {
    return { ok: false, feil: [`Den lengste biten er ${alle[0]} mm. Den får ikke plass i lengden${lengder.length > 1 ? 'e' : ''} du kan kjøpe.`] };
  }
  const svar = lange.map((l) => kappEnLengde(alle, l, snitt)).sort((a, b) => a.lopemeter - b.lopemeter || a.antall - b.antall);
  const [valgt, ...alternativer] = svar;

  const grupper = new Map();
  for (const l of valgt.lengder) {
    const nokkel = l.biter.join('+');
    const g = grupper.get(nokkel) ?? { antall: 0, biter: l.biter, rest: Math.max(0, l.rest) };
    g.antall += 1;
    grupper.set(nokkel, g);
  }
  const sumBiter = alle.reduce((a, b) => a + b, 0);
  return {
    ok: true,
    lengde: valgt.lengde,
    antall: valgt.antall,
    nedre: valgt.nedre,
    snitt,
    antallBiter,
    sumBiter,
    lopemeter: valgt.lopemeter,
    avkapp: 1 - sumBiter / (valgt.antall * valgt.lengde),
    kapp: [...grupper.values()],
    alternativer: alternativer.map(({ lengde, antall, lopemeter }) => ({ lengde, antall, lopemeter })),
    forKorte: lengder.filter((l) => !lange.includes(l)),
    varsler: valgt.antall > valgt.nedre ? [{
      niva: 'vite',
      type: 'ikke-garantert',
      tekst: `Appen har prøvd mange rekkefølger, men det er ikke garantert at dette er det minste antallet. Det kan aldri bli færre enn ${valgt.nedre}.`,
      kilde: '',
    }] : [],
  };
}
