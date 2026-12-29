// Lagrer appen på telefonen, så den virker uten nett (på stillaset).
// Listen og versjonsnummeret under settes av scripts/versjon.mjs ved hver commit. Når nummeret
// endres, ser nettleseren at dette er en ny fil, henter alt på nytt og sletter det gamle.
//
// - Selve siden (index.html) og versjon.json hentes fra nett først, så man får nyeste versjon
//   når man har dekning. Uten nett, eller når nettet ikke svarer på 3 sekunder, brukes det som er lagret.
// - Alt annet (skript med ?v=nummer, stil, bilder) hentes fra lageret først. Filene har
//   versjonsnummer i navnet, så en lagret fil er aldri utdatert.

// versjon:start (settes av scripts/versjon.mjs, ikke rediger for hånd)
const VERSJON = '20261229-083948';
const FILER = [
  "./",
  "./versjon.json",
  "./manifest.webmanifest",
  "./css/stil.css?v=20261229-083948",
  "./src/matte/inndeling.js?v=20261229-083948",
  "./src/matte/kappliste.js?v=20261229-083948",
  "./src/matte/mengde.js?v=20261229-083948",
  "./src/matte/tak.js?v=20261229-083948",
  "./src/matte/vinkel.js?v=20261229-083948",
  "./src/skjerm/app.js?v=20261229-083948",
  "./src/skjerm/biter.js?v=20261229-083948",
  "./src/skjerm/bunnlinje.js?v=20261229-083948",
  "./src/skjerm/eksempel.js?v=20261229-083948",
  "./src/skjerm/felt.js?v=20261229-083948",
  "./src/skjerm/format.js?v=20261229-083948",
  "./src/skjerm/lagring.js?v=20261229-083948",
  "./src/skjerm/matte-ikoner.js?v=20261229-083948",
  "./src/skjerm/matte-liste.js?v=20261229-083948",
  "./src/skjerm/matte-skjerm.js?v=20261229-083948",
  "./src/skjerm/matte-tegning.js?v=20261229-083948",
  "./src/skjerm/merkemodus.js?v=20261229-083948",
  "./src/skjerm/oppdater.js?v=20261229-083948",
  "./src/skjerm/rute.js?v=20261229-083948",
  "./src/skjerm/tegning.js?v=20261229-083948",
  "./src/skjerm/trapp-merking.js?v=20261229-083948",
  "./src/skjerm/trapp-skjerm.js?v=20261229-083948",
  "./src/skjerm/trapp-tegning.js?v=20261229-083948",
  "./src/skjerm/trapp-utskrift.js?v=20261229-083948",
  "./src/skjerm/utskrift.js?v=20261229-083948",
  "./src/skjerm/vegg-skjerm.js?v=20261229-083948",
  "./src/skjerm/verktoy.js?v=20261229-083948",
  "./src/tommermann/fagverdier.js?v=20261229-083948",
  "./src/tommermann/hus.js?v=20261229-083948",
  "./src/tommermann/materialer.js?v=20261229-083948",
  "./src/tommermann/solver.js?v=20261229-083948",
  "./src/tommermann/vegg.js?v=20261229-083948",
  "./src/trapp/fagverdier.js?v=20261229-083948",
  "./src/trapp/materialer.js?v=20261229-083948",
  "./src/trapp/solver.js?v=20261229-083948",
  "./src/trapp/trapphull.js?v=20261229-083948",
  "./src/trapp/vange.js?v=20261229-083948",
  "./assets/BAKOY_logo_hvit_transparent.png",
  "./assets/ikon-180.png",
  "./assets/ikon-192.png",
  "./assets/ikon-512.png"
];
// versjon:slutt

const LAGER = `tommermannspanel-${VERSJON}`;

// Filene hentes ferske fra nettet (cache: 'reload'). Ellers kunne en gammel side fra nettleserens
// eget lager bli lagret sammen med nye skript, og appen ville ikke startet uten nett.
self.addEventListener('install', (hendelse) => {
  hendelse.waitUntil(caches.open(LAGER)
    .then((lager) => lager.addAll(FILER.map((fil) => new Request(fil, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (hendelse) => {
  hendelse.waitUntil(caches.keys()
    .then((navn) => Promise.all(navn.filter((n) => n.startsWith('tommermannspanel-') && n !== LAGER)
      .map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (hendelse) => {
  const { request } = hendelse;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const erSiden = request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/');
  const erVersjon = url.pathname.endsWith('/versjon.json');

  if (erSiden || erVersjon) {
    hendelse.respondWith(nettForst(request, erSiden ? './' : './versjon.json'));
    return;
  }

  // Lageret først, ellers nett (og lagre det som hentes)
  hendelse.respondWith(caches.match(request).then((lagret) => lagret ?? fetch(request).then((svar) => {
    if (svar.ok) {
      const kopi = svar.clone();
      caches.open(LAGER).then((lager) => lager.put(request, kopi));
    }
    return svar;
  })));
});

// Nett først, men aldri lenger ventetid enn VENTETID når siden er lagret: med én strek dekning på
// stillaset kan nettet henge i et halvt minutt. Siden lagres bare ved installering, sammen med
// skriptene den hører til, så det som ligger i lageret alltid passer sammen.
const VENTETID = 3000;
async function nettForst(request, lagretSom) {
  const fraNett = fetch(request, { cache: 'no-cache' });
  const lagret = await (await caches.open(LAGER)).match(lagretSom);
  if (!lagret) return fraNett;
  const forSent = new Promise((ferdig) => { setTimeout(() => ferdig(lagret), VENTETID); });
  return Promise.race([fraNett.then((svar) => (svar.ok ? svar : lagret), () => lagret), forSent]);
}
