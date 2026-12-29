// Regnemodell for mengder i Matte. Ingen skjermkode her.
// Lengder inn i mm, volum ut i m³. Ingenting avrundes her, det gjør skjermdelen.
//
// regnBetong: plate eller såle, rund og firkantet søyle, og trapp (PLAN-matte.md punkt 4).

const erTall = (x) => typeof x === 'number' && Number.isFinite(x);
const MM3 = 1e9; // mm³ i én m³

// Større enn dette er en skrivefeil (to tall skrevet i ett, for eksempel).
const MAKS_MAL = 200000;

export const BETONGTYPER = Object.freeze(['plate', 'rund', 'firkant', 'trapp']);

const MAL = {
  plate: [['lengde', 'Lengden'], ['bredde', 'Bredden'], ['tykkelse', 'Tykkelsen']],
  rund: [['diameter', 'Diameteren'], ['hoyde', 'Høyden']],
  firkant: [['lengde', 'Den ene siden'], ['bredde', 'Den andre siden'], ['hoyde', 'Høyden']],
  trapp: [['opptrinn', 'Opptrinnet'], ['inntrinn', 'Inntrinnet'], ['bredde', 'Bredden'], ['tykkelse', 'Tykkelsen på plata']],
};

// inndata: { type, antall, svinn, og målene i MAL }
//   antall: antall like (plater, søyler), eller antall trinn i trappa
//   svinn:  prosent, 0 når tomt
// Trapp: trinnene er trekanter oppå en skrå plate.
//   trinn = antall × opptrinn × inntrinn / 2 × bredde
//   plate = tykkelse (vinkelrett på skråningen) × antall × √(opptrinn² + inntrinn²) × bredde
// Gir { ok: true, type, antall, svinn, perStykk, trinn, plate, skra, netto, medSvinn, varsler }
// eller { ok: false, feil }. trinn, plate og skra er null når det ikke er trapp.
export function regnBetong(inndata) {
  const { type } = inndata;
  const svinn = erTall(inndata.svinn) ? inndata.svinn : 0;
  if (!BETONGTYPER.includes(type)) return { ok: false, feil: [`Ukjent form: ${type}`] };
  const antall = erTall(inndata.antall) ? inndata.antall : 1;
  const feil = [];
  for (const [navn, tekst] of MAL[type]) {
    if (!erTall(inndata[navn]) || inndata[navn] <= 0) feil.push(`${tekst} må være større enn 0.`);
    else if (inndata[navn] > MAKS_MAL) feil.push(`${tekst} er over ${MAKS_MAL / 1000} meter. Sjekk at målet er i mm.`);
  }
  if (!Number.isInteger(antall) || antall < 1) feil.push('Antallet må være et helt tall, minst 1.');
  if (svinn < 0 || svinn > 100) feil.push('Svinnet må være fra 0 til 100 %.');
  if (feil.length) return { ok: false, feil };

  const d = inndata;
  let trinn = null; let plate = null; let skra = null; let perStykk;
  if (type === 'plate') perStykk = (d.lengde * d.bredde * d.tykkelse) / MM3;
  else if (type === 'rund') perStykk = (Math.PI * (d.diameter / 2) ** 2 * d.hoyde) / MM3;
  else if (type === 'firkant') perStykk = (d.lengde * d.bredde * d.hoyde) / MM3;
  else {
    skra = antall * Math.hypot(d.opptrinn, d.inntrinn);
    trinn = (antall * d.opptrinn * d.inntrinn * d.bredde) / 2 / MM3;
    plate = (d.tykkelse * skra * d.bredde) / MM3;
    perStykk = trinn + plate;
  }
  const netto = type === 'trapp' ? perStykk : perStykk * antall;
  const varsler = type === 'trapp' ? [{
    niva: 'vite',
    type: 'betong-trapp',
    tekst: 'Regnet er trinnene og den skrå plata. Fundament nede, opplegg oppe og repos kommer i tillegg.',
    kilde: '',
  }] : [];
  return { ok: true, type, antall, svinn, perStykk, trinn, plate, skra, netto, medSvinn: netto * (1 + svinn / 100), varsler };
}
