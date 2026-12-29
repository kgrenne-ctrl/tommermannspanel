// Leser adressen (det som står etter #) og sier hva som skal vises. Ingen skjermkode, så den testes
// med node --test.
//   #kledning, #trapp, #matte    verktøyet
//   #matte/fall                  én utregning i Matte
//   #del-oppsett og lignende     et sted inne i et verktøy: verktøyet stedet ligger i
//   alt annet                    forsiden (null)
// verktoyFor: (id) => navnet på verktøyet som inneholder stedet, eller null

export const VERKTOYNAVN = ['kledning', 'trapp', 'matte'];

export function tolkRute(hash, verktoyFor = () => null) {
  const [navn, under = null] = String(hash ?? '').replace(/^#/, '').split('/');
  if (VERKTOYNAVN.includes(navn)) return { verktoy: navn, under: under || null };
  const inni = navn ? verktoyFor(navn) : null;
  return inni ? { verktoy: inni, under: null } : { verktoy: null, under: null };
}
