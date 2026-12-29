# Bakøy tømrerverktøy – regler for prosjektet

Webapp for Bakøys tømrere med tre verktøy: **Kledning** (inndeling av stående tømmermannskledning,
planen i `PLAN.md`), **Trapp** (inndeling og merking av vange, planen i `PLAN-trapp.md`) og
**Matte** (små utregninger for fall, vinkler, inndeling og mengder, planen i `PLAN-matte.md`).
Planene er fasit. Er noe i en plan uklart eller ser feil ut: spør Kenny før du koder, ikke etterpå.
Appen het «Tømmermannspanel» fram til 2026-11-11. Repoet og adressen har beholdt det navnet.

## Hvem appen er for
- Bakøys egne tømrere, på mobilen i nettleseren, gjerne på stillaset.
- Telefon først: store knapper, stor skrift, lite tekst. Ingen innlogging, ingen App Store.
- Virker uten nett når den har vært åpnet én gang (se «Uten nett» under).

## Hvordan Kenny vil ha det
- Kenny er prosjektleder og tømrer, og ny på koding. Forklar kort på norsk hva som gjøres og
  hvorfor, med vanlige ord i stedet for faguttrykk.
- **Aldri em dash (—)** i tekst, kommentarer eller kode. Bruk komma eller vanlig tankestrek (–).
- Én fase om gangen (se PLAN.md punkt 6). Ikke bygg neste fase før Kenny sier fra.

## Teknisk valg
- Ren HTML, CSS og JavaScript. Ingen rammeverk og ingen byggesteg.
- JavaScript-moduler (`import`/`export`), så samme fil brukes både i nettleseren og i testene.
- Tegning med SVG. Lagring i nettleseren (localStorage). Publisering på GitHub Pages.

## Regnemodellen ligger for seg selv
- All matematikk ligger i `src/`, uten noe skjermkode (ingen `document`, ingen HTML).
- Én mappe per kledningstype eller verktøy. Tømmermannskledning: `src/tommermann/`. Trapp:
  `src/trapp/`. Matte: `src/matte/`. Noe nytt får egen mappe, uten å endre det som finnes.
- `solver.js` regner ut ett felt. `fagverdier.js` holder standardverdiene.
- Skjermdelen leser bare resultatet fra regnemodellen. Den regner aldri selv.

## Alle mål i mm
- Alle lengder inn og ut av regnemodellen er i millimeter.
- Regn med desimaler hele veien. Avrund bare hver løpende posisjon til nærmeste mm til slutt.
  Aldri avrund klaringen og legg den sammen, da vokser feilen bortover veggen.

## Fagverdier (PLAN.md punkt 8)
Byggforsk 542.101 er ikke lest i fulltekst. Verdiene bygger på Treteknisk, G3 Gausdal og Talgø.
Alle skal kunne endres i innstillinger.
- **Omlegg:** standard (ideelt) 25 mm, minimum 20 mm, varsel over 30 mm (Kenny 2026-11-08, planen
  sa 25; G3 og Talgø anbefaler maks 25, men Bakøy flagger først over 30). Over maks gir varsel,
  ikke sperre. Under minimum er aldri lov.
- **Klaring:** ingen egen minsteverdi, den følger av omlegget (`g = bo − 2·o`).
- **Spikring:** ikke spikre gjennom to bord. Én spiker i underligger, to i overligger.
  Bord fra 123 mm og bredere festes med to festemidler.
- **Spikersjekk (avklart med Kenny 2026-11-08):** ingen kantavstand (0 mm), én spiker trenger
  bare klaring større enn 0. Fra 123 mm overligger regnes to spikre, med minst 30 mm mellom,
  så klaringen må være minst 30 mm.
- **Lekteavstand (råd):** cc 600–900 mm etter 542.101, Talgø anbefaler maks cc 600 mm.
- **Standard bordbredder:** 73, 98, 123, 148, 173, 198 og 223 mm. Målt faktisk bredde kan alltid
  legges inn.
- Kledningen kløyves ikke for å få det til å gå opp. Omlegget justeres i stedet.
- **Åpninger (avklart med Kenny 2026-11-08, PLAN.md punkt 4):** ingen belistning. Underbordet
  eller påbordet går 10–20 mm inn på karmen (innlegg, standard 15 mm) og dekker fugen.
  Feltlengde = mål fra karmkant + innlegg. Brukeren velger om underbord eller påbord går inn.
  Innlegget er likt på begge sider av en åpning (Kenny 2026-11-08).
  Rekkefølge for å få delingen til å gå opp: juster innlegget innenfor 10–20 mm først, juster
  omlegget (20–30 mm) bare når innlegget ikke strekker til. Startvalget (venstre, høyre,
  midten, en åpning, jevnest eller lik avstand) avgjør hvor justeringen havner. Påbord inn på karm ligger an på karmen og
  trenger IKKE kloss (Kenny 2026-11-08). Påbord i hjørnet trenger underlag.
- **Synlig underligger (lagt til i fase 1, 2026-11-08):** `bu − 2·o` kan ikke være negativ.
  Ellers ligger to overliggere oppå hverandre. Ikke i planen, men fysisk umulig å bygge.

## Versjonsnummer (så telefonene alltid får nyeste versjon)
- Alle JavaScript-filer lastes via et importkart i `index.html` med `?v=versjon`. Stilfila også.
- `scripts/versjon.mjs` setter nytt nummer. Det kjøres automatisk ved hver commit
  (`.githooks/pre-commit`, aktivert med `git config core.hooksPath .githooks`).
  Manuelt: `npm run versjon`.
- Ny JavaScript-fil i `src/`: kjør `npm run versjon`, ellers feiler `test/versjon.test.js`.
- `src/skjerm/oppdater.js` sjekker `versjon.json` ved oppstart og laster siden på nytt hvis
  telefonen har en eldre lagret side. Ikke start appen med `<script src=...>`, bruk `import`.

## Bruk uten nett (fase 6, 2026-11-09)
- `sw.js` (service worker) lagrer appen på telefonen. Siden og versjon.json hentes fra nett først
  (nyeste versjon når det er dekning), alt annet fra lageret først (filene har ?v=nummer).
- `scripts/versjon.mjs` skriver fillista og versjonsnummeret i `sw.js` ved hver commit. Nytt nummer
  = ny service worker, som henter alt på nytt og sletter det gamle lageret.
- `manifest.webmanifest` og ikonene (`assets/ikon-*.png`, laget fra `assets/ikon.svg` med `sh scripts/lag-ikon.sh`.
  Ikonet er vinkelhake og blyant uten tekst, valgt av Kenny 2026-11-16 fordi tekst ble uleselig.
  Innholdet er krympet til 82 % mot midten, så det tåler at Android beskjærer til sirkel. Etter bytte
  av ikon må appen legges til hjemskjermen på nytt for at telefonen skal vise det nye)
  gjør at appen kan legges på hjemskjermen.
- Nettleseren inne i Claude-appen godtar ikke service worker. Test uten nett i Chrome (localhost),
  og fjern registreringen etterpå.

## Utskrift og data for eksempler (2026-11-09)
- «Skriv ut / PDF» øverst i resultatet bygger `src/skjerm/utskrift.js` (`lagUtskrift`): hele huset,
  vegg for vegg med inndata, varsler, oppsett, tegning og hjørner, så huset, materialer og til slutt
  dataene som gjenskaper eksempelet. Nettleserens utskrift lagrer som PDF (filnavn fra sidetittelen).
- «Data for eksempler» under Huset: kopier dataene, eller lim inn og last inn (`lesEksempeldata`).
  Dataformat: `{ app: 'tommermannspanel', versjon, hus }`, der hus er det som lagres på telefonen.
- Når Kenny sender et eksempel: be om dataene (teksten), last dem inn med `lesEksempeldata` og
  `losHus` i node, så regnes nøyaktig det samme.

## Se appen lokalt
- `npm start` og åpne http://localhost:8000. Dobbeltklikk på `index.html` virker ikke, fordi
  nettleseren ikke laster JavaScript-moduler fra en fil på disken.

## Publisering
- Offentlig repo: https://github.com/kgrenne-ctrl/tommermannspanel (offentlig etter Kennys valg
  2026-11-08, fordi gratis GitHub Pages krever det). Ikke legg passord, priser fra leverandører
  eller annet internt i repoet.
- Appen: https://kgrenne-ctrl.github.io/tommermannspanel/ . GitHub Pages bygger fra `main`,
  rotmappa. Hver `git push` til `main` oppdaterer siden etter et par minutter.
- **Publiser automatisk (Kenny 2026-11-16, «Ja, alltid»):** når en endring er ferdig, testene er
  grønne og skjermen er sett på, committes og pushes den til `main` uten å spørre først. Sjekk etterpå
  at nettsiden viser ny `versjon.json`, og si fra hva som ble publisert. Neste fase startes fortsatt
  ikke før Kenny sier fra.

## Skjermdelen (fase 2)
- `src/skjerm/app.js` leser skjemaet og viser svaret. `tegning.js` lager SVG, `format.js` tall.
- `tegning.js` og `format.js` har ingen kobling til nettleseren, så de testes med `node --test`.
- Regn bare på nytt på `input`-hendelser, ikke `change`. `change` kommer også når man trykker
  utenfor et tekstfelt, og da tegnes knappen man trykket på bort før trykket registreres.

## Veggmodellen (fase 3)
- `src/tommermann/vegg.js` deler veggen i felt og regner dem som en kjede fra hjørne til hjørne.
- Sidebordet ved en åpning går i full høyde forbi åpningen (avklart 2026-11-08). Feltene over og
  under åpningen ligger mellom de to sidebordene og fortsetter rytmen, så de deler innlegg med
  feltene ved siden av. Over og under har samme deling og er ETT felt med to høyder
  (`deler: [[y0, y1], ...]`), kalt «Over og under vindu 1» (Kenny 2026-11-08).
- Hver åpning har ett innlegg (likt på begge sider). Det påvirker feltet til venstre, feltet over
  og under, og feltet til høyre. Innlegget prøves i hele mm fra 10 til 20, og det som gir best
  omlegg i feltene som avgjøres der, velges. Startvalget bestemmer rekkefølgen åpningene velges i,
  og dermed hvor restjusteringen havner.
- Startvalg «Jevnest over hele veggen» (`jevnt`, `velgJevnt`): alle innlegg velges samtidig med
  dynamisk programmering (kjede åpning for åpning), minst sum av (omlegg − 25)². Sjekket mot
  gjennomprøving av alle kombinasjoner. Målt på 300 tilfeldige vegger: bedre på 78, men liten
  gevinst (verste avvik i snitt 12,47 → 12,39 mm), fordi innlegget bare kan variere 10 mm.
  Selve kjeden ligger i `besteKjede` og er felles for `jevnt` og `lik`.
- **Lik avstand mellom påbordene** (startvalg `lik`, `velgLikAvstand`, Kenny 2026-11-09): det
  viktigste er at avstanden mellom påbordene er mest mulig lik. Alle felt sikter mot samme
  avstand G (prøves i hele mm slik at G ± `avvikPabord` gir omlegg 20–30). Hvert felt velger
  antall bord nærmest G. Innleggene velges samtidig for hele veggen.
  Avstand mellom påbord = senteravstand − påbordbredde; omlegg = (bu − avstand)/2.
  `lik` er standard startvalg, satt ett sted: `STANDARD_VEGG.startvalg` i `fagverdier.js`.
- **Ingen kløyving for å få det til å gå opp (Kenny 2026-11-10).** Kløyvde påbord (i `lik`) og
  kløyvde underbord (forslag per felt) ble lagt inn 2026-11-09 og tatt ut igjen. Koden ligger i
  git til og med commit b34b40e hvis de skal inn igjen. Uten kløyving gir `lik` lite: Kennys
  vegg (6650 mm, 98 mm bord) har spenn 16,3 mm fra venstre og 15,8 mm med `lik`, og 574
  tilfeldige vegger 33,5 → 31,0 mm i snitt. Med kløyving var spennet reelt 12,3 mm på Kennys
  vegg (appen viste 9,2, fordi avstanden mot hele endebord ikke var med).
  Hjørnebordet kløyves fortsatt mot naboveggen (se Hjørner og hus). Lagrede vegger kan ha
  `kloyvUnderbord` og `maksKloyvPabord` fra før. De leses ikke lenger.
- «Finn bedre oppsett» prøver karm, hjørner, startvalg og standardbredder. Omlegg innenfor
  20–30 mm regnes som like bra. Skjermen bruker `foreslaHus` (hus.js), som regner hvert forsøk
  gjennom huset (Kenny 2026-11-10): veggen med hjørnene slik huset gir dem, og naboveggene (regnes
  én gang per hjørnevalg og huskes). Et forslag tas med når veggen blir bedre, veggen ikke får
  et annet bord ytterst i et hjørne enn naboveggen har, og ingen nabovegg blir dårligere.
  Naboveggene som endres, står i forslaget (`naboer: [{ navn, bedre }]`). `foreslaVegg` (vegg.js)
  gjør selve prøvingen og regner veggen alene når den ikke får `regn` fra huset. I en fri ende
  regnes naboen som lik veggen selv, så der endrer et byttet hjørnebord også feltlengden.
  Knappen viser «Regner …» mens den regner (utregningen startes med `setTimeout`, så nettleseren
  rekker å tegne teksten først).
- Påbord er standard både i hjørnene og inn på karmen (Kenny 2026-11-08).
- `solver.js` har `losFeltFleksibel` for felt med slingringsmonn i lengden. `losFelt` er det
  samme med fast lengde.

## Lagring og merkeliste
- `src/skjerm/lagring.js` lagrer skjemaene (hel vegg, ett felt og valgt visning) i nettleseren
  (localStorage) ved hver endring, med try/catch. Bare på telefonen, ikke på nett.
- `lagMerkeliste(r)` i `vegg.js`: alle underbord fra venstre, med mål fra hjørnet og fra nærmeste
  karmkant til venstre, høyde (full / over og under), felt og distanseklosse.

## Hjørner og hus (fase 4, avklart med Kenny 2026-11-09)
- Hvert hjørne har en hjørnetype: `forbi` (kledningen går forbi hjørnet), `mot` (slutter mot
  naboveggen, som går forbi) eller `kasse` (slutter mot hjørnekasse med egen bredde).
- Vegglengden måles utenpå lektene. `forbi` gjør feltet lengre med naboveggens kledningstykkelse
  i hjørnet: underbordets tykkelse, pluss påbordets når naboveggen har påbord i hjørnet.
  `kasse` gjør feltet kortere med kassebredden. `losVegg` får dette som `forlengVenstre` og
  `forlengHoyre` (mm, minus = kortere).
- `mot` med påbord ytterst på naboveggen: kledningen går likevel forbi hjørnet med naboveggens
  underbordtykkelse (klossen bak hjørnet), så påbordene møtes (Kenny 2026-11-09, ut fra hans
  skisse «Overligger i hjørnet»). Med underbord ytterst på naboveggen er tillegget 0.
- Vanlig er samme bord ytterst på begge veggene i et hjørne. Ulikt gir varsel (`hjorne-bord`).
- Hjørnebordet på veggen som slutter mot (`mot`) kløyves med tykkelsen på hjørnebordet på
  naboveggen (det som synes som endeved), så hjørnet er like bredt sett fra begge sider
  (Kenny 2026-11-09). `losVegg` får `klyvVenstre/klyvHoyre`: delingen regnes med helt bord og
  feltet så mye lengre, og etterpå kappes ytterkanten av hjørnebordet (`kloyvHjornebord`).
  `forleng` og `kledning` i resultatet er det som faktisk dekkes.
- Nullpunktet er alltid hjørnet på veggen. Bord som går forbi hjørnet får minusmål.
- «Hjørnene sett ovenfra» (`tegnHjorne` i tegning.js): hvert hjørne i riktig målestokk med
  begge veggene, bord og kloss. Snittet A–A har overdrevet bordtykkelse og viser hjørnet bare forenklet.
- Bordtykkelsen i snittene sett ovenfra (ett felt og A–A) tegnes som `TEGNET_TYKKELSE` (40 mm) i
  `tegning.js`, uansett feltlengde. Før fulgte den feltlengden i «Ett felt» (5 %), og lange felt
  fikk bord som så ut som stolper (Kenny 2026-11-10). Mål langs veggen er alltid i riktig skala.
- «Ett felt» har en skisse over tabellen med utdelingsmål (`tegnNullpunkt`, Kenny 2026-11-10):
  starten av feltet sett ovenfra, nullpunktet (0 = startkanten, oransje strek) og de første
  løpende målene. Nullpunktet er ytterkanten av første bord, og feltlengden måles fra samme kant.
- «Hel vegg»: nullpunktet for alle mål er venstre hjørne utenpå lektene (der vegglengden måles
  fra), ikke ytterkanten av kledningen. Hjørneskissene (`tegnHjorne`) viser det med oransje strek
  og «0» i venstre hjørne og vegglengden i høyre (Kenny 2026-11-10). Går kledningen forbi
  hjørnet, starter første bord før 0 og får minusmål.
- «Ett felt» har valget «Feltet starter» (`startsted`: ikke i hjørne, mot eller forbi naboveggen,
  Kenny 2026-11-10). I et hjørne vises «Hjørnet sett ovenfra» med `tegnHjorne` og
  `feltSomHjorne` (hus.js): nullpunktet er startkanten av feltet, og skissen sier hvor langt
  utenfor lekthjørnet den ligger (påbord mot: 19, påbord forbi: 38, underbord mot: 0, forbi: 19).
  Naboveggen er antatt: samme bord ytterst og 19 mm tykkelse. Hjørnebordet kløyves ikke her.
- Alle snitt sett ovenfra har veggen øverst og utsiden (påbordene) ned, også i «Ett felt»
  (snudd 2026-11-10 etter ønske fra Kenny, så de stemmer med veggsnittet og hjørneskissene).
- `src/tommermann/hus.js`: et hus er veggene i rekkefølge rundt huset. Høyre hjørne på vegg k er
  venstre hjørne på vegg k+1, og siste møter første når huset er lukket. `losHus` regner ut
  forlengelsene og sier fra når et hjørne ikke henger sammen (begge går forbi, eller ingen).
- «Hele huset sett ovenfra» (`tegnHus`) og «Hjørnene i huset» (`lagHjorneoversikt`, `hjorneLinjer`):
  skisse med rette hjørner som viser rekkefølgen og hvem som går forbi, og én linje per hjørne med
  tillegg og kløyving. `kontrollerFirkant` sjekker at motstående vegger i et hus med fire vegger er
  like lange. Hjørnene er også med i teksten som deles. Bare utvendige hjørner støttes.
- Bordtykkelse per vegg, standard 19 mm for både underbord og påbord (antakelse, kan endres).
- Skjermen viser én vegg om gangen med veggene som knapper øverst (status per vegg). Huset lagres
  under nøkkelen `hus` ({ vegger, aktiv, lukket, materialer }). Gammel nøkkel `vegg` blir første vegg.
  Hjørnet på veggen som vises, bestemmer hjørnet på naboveggen (`synkHjorner`).

## Materialer (fase 5, avklart med Kenny 2026-11-09)
- `src/tommermann/materialer.js`: `lagMaterialliste(vegger, { kapptillegg, svinn, priser })`.
  Bestilling i løpemeter per dimensjon (tykkelse × bredde). Bordlengde = høyden på delen bordet
  dekker + kapptillegg (standard 50 mm). Svinn standard 10 %, bestilt mengde rundes opp til hel meter.
- Kappliste per vegg og felt: antall stykker per lengde og dimensjon.
- Felt som ikke går opp, er ikke med, og lista sier fra om det.
- Lista kan kopieres eller deles som tekst (`materialTekst`).

## Språk og resultatside (gjennomgang 2026-11-09, godkjent av Kenny)
- Samme ord overalt på skjermen: **underbord, påbord, kloss** (ikke underligger/overligger/klaring
  i tekst brukeren ser). Koden kan fortsatt hete `underliggere` osv.
- Varsler skrives som tømrerspråk og sorteres i «Må fikses før du begynner», «Bør sjekkes» og
  «Greit å vite». Like varsler slås sammen.
- Resultatet for en vegg: status, varsler, forslag, **«Slik setter du opp»** (`lagOppsettliste`:
  første underbord, kloss, antall, kontrollmål per felt), tegning, materialer. Alt for den som
  planlegger (snitt, alle mål bord for bord, innlegg, felt for felt) ligger under «Detaljer».
- Mål fra karm skrives «X mm før / etter … karm», ikke med minus.
- «Fyll inn eksempelvegg» skal alltid gi en vegg som går opp (sjekkes av test i `vegg.test.js`).
- «Fyll inn eksempelhus (4 vegger)» under Huset (Kenny 2026-11-10) erstatter huset med
  `EKSEMPELHUS` fra `src/skjerm/eksempel.js`: 8 x 6 m, Sør, Øst, Nord, Vest, 98 mm bord,
  langveggene forbi og gavlene mot. Alle vegger skal gå opp med omlegg innenfor anbefalt
  (sjekkes av test i `hus.test.js`). Spør før det erstatter et hus med innhold.

## Tester
- `npm test` (eller `node --test`) kjører alle tester i `test/`.
- Alle tester skal være grønne før en fase er ferdig og før commit.
- NDLA-eksempelet i PLAN.md punkt 3 er første test og skal aldri slettes.

## Bakøy-stil
Appen har Bakøy Entreprenør AS sin profil. Kilde: `context/brand-assets/brand-assets.md` i Kennys
Claude-mappe. Ved uenighet gjelder den fila.
- Firmanavnet skrives alltid «Bakøy Entreprenør AS».
- Merkeblå `#074EA2` i toppbåndet.
- Oransje `#F36F21` bare som grafisk aksent (streken under båndet), aldri på liten tekst.
- Logoen ligger på det blå båndet, så bruk `assets/BAKOY_logo_hvit_transparent.png`. Aldri JPG.
- Font: `font-family: Aptos, system-ui, sans-serif`. Ikke legg Aptos-fontfila inn i appen før
  lisensen er sjekket.
- Alle farger er CSS-variabler i `:root` øverst i `css/stil.css`. Bruk alltid variablene, aldri
  fargekoder rett i koden.

## Utseende og oppbygning av siden (omarbeidet 2026-11-11 etter ønske fra Kenny)
- Lys grå side (`--side`) med hvite kort. Hver del av skjemaet og resultatet er en
  `<section class="del">` med `h2` først. Den oransje streken foran `h2` er eneste pynt.
- Knapper: `.knapp` er vanlig (omriss), `.knapp.primar` er hovedknappen i en del (fylt blå),
  `.lenkeknapp` er rolig (lys flate) for det som sjelden brukes, `.knapp.fare` sletter eller tømmer.
- To valg vises som én bryter (`.valgknapper`). Bokser som åpnes (`details`) har egen pil.
- «Hel vegg» har snarveier øverst (`#v-hurtig`, `visHurtig` i vegg-skjerm.js) som blir stående når
  man blar: veggen som vises med status, og lenker til delene (`del-resultat`, `del-oppsett`,
  `del-tegning`, `del-hus`, `del-materialer`). Statusmerket lages ett sted, `statusMerke`.
- Fra 1100 px bredde står skjemaet til venstre (blir stående og blar for seg selv) og resultatet
  til høyre. Under det er alt i én kolonne, laget for telefon først.
- Felt i `.to-kol` står på linje i bunnen, så feltene treffer hverandre når en ledetekst går over
  to linjer. Felt som kan få noe under seg (målt bredde, hjørnene) står på linje i toppen.
- Nye farger og mål legges som variabler i `:root` i `css/stil.css`, aldri rett i reglene.

## Forside og verktøyvelger (forside 2026-11-16 etter ønske fra Kenny, bryter fra fase T0)
- Appen åpner på en forside (`#forside` i `index.html`) med ett kort per verktøy: symbol (SVG i
  strek, tegnet rett i index.html, oransje som aksent), navn, én linje og pil. Kortet for sist brukte
  verktøy får merket «Sist brukt». Matte-kortet viser antall utregninger fra `KALKULATORER`.
- Adressen styrer visningen (`src/skjerm/verktoy.js`): `#kledning`, `#trapp`, `#matte` viser verktøyet,
  alt annet viser forsiden. Tilbakeknappen på telefonen går derfor til forsiden. Logoen (`.topp-hjem`)
  og hjemknappen (`.hjemknapp`) er lenker til `#`. Bryteren bytter med `location.replace`, så den lager
  ikke nye steg i historikken.
- Inne i et verktøy står hjemknappen og bryteren «Kledning | Trapp | Matte» på samme rad
  (`#verktoyrad`, `name="verktoy"`, `.valgknapper.tre`). Delene og raden har `hidden` fra start.
- Toppbåndet viser «Tømrerverktøy / Bakøy Entreprenør AS» på forsiden, ellers verktøyets navn
  (`#topp-tittel`, `#topp-under`). Sist brukte verktøy huskes (nøkkel `verktoy`).
- Fra 700 px står kortene ved siden av hverandre med symbolet øverst. Test: `test/forside.test.js`.
- Undertittelen i toppbåndet må være kort nok til å stå på én linje på 375 px.
- Alt for kledning ligger inne i `#kledning-del`, også bryteren «Ett felt | Hel vegg». Kledningsdelen
  er ellers uendret.
- Sidetittel og hjemskjerm heter «Bakøy tømrerverktøy» («Tømrerverktøy» som kort navn). Utskrift
  av kledning heter fortsatt «Tømmermannspanel ÅÅÅÅ-MM-DD».

## Trapp (fase T1, 2026-11-11, avklart med Kenny)
- Planen er `PLAN-trapp.md`. Faser T0–T10, én om gangen. Utvendig tretrapp med uttatt vange først.
- `src/trapp/solver.js`: `losTrapp` regner ett rett løp. Lengden gis på tre måter (`lengdevalg`):
  `trinn` (inntrinnet gitt direkte eller av bordene i trinnet, `trinnFraBord`), `lengde`
  (tilgjengelig lengde) eller `fri` (b = 620 − 2·h, opptrinn nærmest ønsket 175 mm).
- Ord: opptrinn `h = H / n`, inntrinn `b`. Antall inntrinn er `n − 1` når dekket eller gulvet oppe
  er øverste trinn (`ovreTrinn: 'dekke'`), og `n` med eget trinn øverst (`'eget'`).
- Trinn av bord: dybde = antall × bredde + (antall − 1) × spalte. Inntrinn = dybde − nese.
- Inntrinn under 250 mm er aldri lov (forskriftskrav), og slike løsninger er ikke med.
  Trappeformel utenfor 600–640 gir varsel, ikke sperre (preakseptert ytelse).
- Rangering: trappeformel innenfor 600–640 først, nærmest 620, så opptrinn nærmest 175.
- Varsler har `niva`: `ma` (må fikses før du begynner), `bor` (bør sjekkes), `vite` (greit å
  vite), samme tre grupper som i kledningsdelen. I tillegg `type`, `tekst` og `kilde`.
- Løpende høyder og posisjoner (`hoyder`, `posisjoner`) avrundes hver for seg til nærmeste mm,
  aldri avrundet trinn lagt sammen.
- `src/trapp/fagverdier.js`: `STANDARD_TRAPP` (Bakøys verdier, Kenny 2026-11-11: ønsket opptrinn
  175, nese 20, trinn 48 inne og 28 ute, vange 48 × 223) og `TRAPPETYPER` (krav fra § 12-14).
  Sannsynlig, ikke bekreftet: utvendig trapp bygd sammen med huset skal være minst 0,90 m bred
  (hovedregelen, fordi den ikke er «internt i boenhet»).
- § 8-9 (trapp i uteareal, ikke bygd sammen med huset) gir bare «greit å vite» på utvendig trapp:
  inntrinn minst 280 og under 30 grader er preaksepterte ytelser, ikke krav.
- Ikke funnet kilde for (2026-11-11): minste resthøyde i uttatt vange, antall vanger, åpning
  mellom trinn, nedre grense for rekkverk. Ikke legg inn tall for disse før Kenny har bestemt dem.
- Kontrolleksempel 1 (utvendig, 850 mm, 2 stk 28 × 145) er første test i
  `test/trapp-solver.test.js` og skal aldri slettes.

## Skjerm for trapp (fase T2, 2026-11-11)
- `index.html`: skjemaet `#trapp-skjema` (Trappa, Trinnene, Innstillinger) og `#trapp-resultat`.
  Feltene har id som starter med `t-`. Samme kort, brytere og knapper som kledningsdelen.
- `src/skjerm/trapp-skjerm.js` leser skjemaet, kaller `losTrapp` og viser resultatet: nøkkeltall
  (opptrinn, inntrinn, trappeformel, stigning), varsler i tre grupper etter `niva`, andre
  inndelinger som knapper, tegning og «Trinn for trinn» (`lagTrinnliste` i solver.js).
  Skjemaet lagres under nøkkelen `trapp`.
- «Hva bestemmer inntrinnet?»: Bordene (`trinn`), Plassen (`lengde`) eller Fritt (`fri`). Bare
  feltene for valget vises. Under bordene står hvor dypt trinnet blir (`trinnFraBord`).
- Går trappa ikke opp, vises forslagene fra `losTrapp`. Forslag om flere bord er en knapp.
- `src/skjerm/trapp-tegning.js` (`tegnTrapp`): trappa sett fra siden i riktig målestokk.
  x = 0 er forkant av nederste trinn, y = 0 er ferdig underlag. Vangen tegnes fra omrisset i
  `vange.js`. Farger: `--trinn`, `--vange`, `--dekke` i `:root`.
- «Fyll inn eksempeltrapp» legger inn `EKSEMPELTRAPP` (`src/skjerm/eksempel.js`), som er
  kontrolleksempel 1. Test i `test/trapp-skjerm.test.js` sjekker at den går opp.
- Typene heter det samme i valget og i meldingene: «Utvendig», «Inne i boligen», «Felles trapp for
  flere boliger», «Annen trapp».

## Uttatt vange (fase T3, 2026-11-11)
- `src/trapp/vange.js` (`lagVange`): hakk, resthøyde, merker langs overkanten, bunn- og toppkutt,
  emnelengde og omrisset av vangen (sett fra siden og lagt flatt). Ingen skjermkode.
- Geometri: setet for trinn k ligger i y = k·h − t (underkant trinn). Den loddrette flaten i hakket
  står i x = (k − 1)·b + nese, så trinnet stikker nesa ut foran. Spissene ligger på overkanten,
  `s` = √(h² + b²) fra hverandre. Hakkdybde = h·b/s. Resthøyde = vangebredde − hakkdybde.
- Bunn: vannrett kutt der vangen står. Nederste opptrinn i vangen = h − t + belegg nede.
  «Belegg nede som legges senere» (helle, flis) senker vangen, så alle opptrinn blir like etterpå.
- Topp: loddrett kutt mot bjelken, merket fra innerste hjørne i øverste hakk (dekket er øverste
  trinn) eller nesa foran det (eget trinn øverst, der dekket begynner). IKKE oppgi hvor
  loddstreken krysser overkanten: det punktet ligger utenfor emnet (rettet 2026-11-11).
  Med dekket øverst må dekket stikke like langt ut foran bjelken som nesa på trinnene.
- Om dekket eller eget trinn er øverst, leser `lagVange` fra løsningen (like mange inntrinn som
  opptrinn = eget trinn), så vangen og trappa ikke kan spriker.
- Merkene regnes fra nederste spiss (0), hvert avrundet for seg. `spissFraEnden` er hvor langt
  nederste spiss står fra enden av emnet. `emnelengde` er minste lengde på bordet (rundet opp).
- `merker` har én spiss mer enn antall hakk: hjelpespissen øverst (`hjelp: true`). Vinkelen trenger
  to spisser for å tegne øverste hakk. Hjelpespissen kappes bort, men bordet må rekke til den, så
  `emnelengde` regnes til den (rettet 2026-11-11: eksempeltrappa var oppgitt 1279 mm, riktig 1368).
- `hakk`: hvert hakk lagt flatt (spiss, innerste hjørne, neste spiss). `reis`: matrisen fra vangen
  lagt flatt til vangen reist i trappa (brukes av animasjonen).
- Spissene nummereres fra 0 overalt (tabell, steg og skisser).
- For smal vange (hakket går gjennom) gir varsel som må fikses. Resthøyde har ingen grense
  før Kenny har bestemt den. Appen regner ikke bæreevne og sier det.
- Skjermen: delen «Vangen» i skjemaet (vangebredde, trinntykkelse, belegg nede; tom
  trinntykkelse følger typen trapp, 28 ute og 48 inne) og delen «Vangen» i resultatet.
- «Slik merker du vangen» (omarbeidet 2026-11-11, Kenny syntes merkingen var vanskelig å forstå
  og at tallene overlappet): fem steg med skisse i hvert. 1 Merk spissene (`tegnVangeFlatt` +
  tabell), 2 Tegn hakkene med vinkelen (`tegnHakk`: ett hakk forstørret med vinkelen lagt på,
  målene treffer to spisser ved siden av hverandre), 3 Tegn bunnen (`tegnBunn`), 4 Tegn toppen
  (`tegnTopp`), 5 Kapp og prøv.
- `tegnVangeFlatt`: tallene står på høykant, og skriften er aldri høyere enn 55 % av avstanden
  mellom spissene, så tallene ikke kan overlappe (test i `trapp-skjerm.test.js`). Lange vanger
  får fast bredde (om lag 56 piksler mellom spissene) og skyves sideveis på telefonen.
  Under vangen står målet fra enden av bordet til spiss 0 (`v-ende`, Kenny 2026-11-11).
- Oransje bare på streker og flater i skissene (spiss 0, vinkelen), aldri på tekst.
- «Se det steg for steg» (Kenny 2026-11-11 ba om en interaktiv fremstilling av merkingen): boksen
  øverst i «Slik merker du vangen». `lagMerkesteg` (`src/skjerm/trapp-merking.js`) lager stegene:
  bordet og spiss 0, én spiss om gangen, ett hakk om gangen med vinkelen, bunnen, toppen, kapp og
  «Slik står den». `tegnMerkesteg` (trapp-tegning.js) tegner hvert steg med utsnitt der det skjer.
  Forrige/Neste, glider og «Spill av» (1,6 s per steg) ligger i trapp-skjerm.js. Steget huskes
  når appen regner på nytt.
- Siste steg dreier vangen fra flatt til stående med CSS-animasjon (`.reis`, `--reis: matrix(...)`
  fra `vange.reis`), så kommer trinnene fram. Av med `prefers-reduced-motion`.
- Varsler uten forskrift bak har `kilde: null`, og da vises ingen kilde.

## Materialer og utskrift for trapp (fase T4, avklart med Kenny 2026-11-11)
- `src/trapp/materialer.js` (`lagTrappMaterialer`, `trappMaterialTekst`): vanger, trinn, kappliste og
  bestilling. Vangene må være hele og bestilles i stykk med minste lengde (emnet + kapptillegg).
  Trinnbord bestilles i løpemeter med svinn, rundet opp til hel meter. Trinnene går over hele
  bredden over vangene pluss utstikket. Trinn som ikke er gitt av bord: ett trinn per inntrinn, inntrinn + nese dypt
  (øverste trinn med eget trinn: bare inntrinnet).
- Antall vanger: appen foreslår ut fra største avstand mellom vangene, senter til senter. Kennys
  praksis, ikke beregnet: 600 mm med trinn under 48 mm (28 mm terrassebord), 1000 mm fra 48 mm.
  Trinn mellom 28 og 48 mm får 600 (ingen gjetning midt imellom). Tømreren kan velge antall selv
  og får «bør sjekkes» når avstanden blir større. Alt kan endres under Innstillinger.
- «Bredde over vangene» måles over ytterkant av vangene (Kenny 2026-11-11, endret samme dag: først
  var bredden lengden på trinnene). Trinnene er bredde + 2 × utstikk («Trinnene stikker ut forbi
  vangene på hver side», valgfritt, 0). Utstikket endrer altså lengden på trinnene i kapplista, ikke
  plasseringen av vangene. Kravet til bredde i TEK17 sjekkes mot trinnene (`losTrapp` får `utstikk`).
- Kapptillegg 50 mm og svinn 10 % som i kledningsdelen, kan endres under Innstillinger.
- Materiallista krever bredden på trappa. Uten bredde står det hva som mangler.
- Utskrift: «Skriv ut / PDF» i Resultat. `src/skjerm/trapp-utskrift.js` (`lagTrappUtskrift`):
  trappa (inndata, resultat, varsler, tegning, trinn for trinn), vangen (stegene fra
  `lagVangeSteg`, vangen lagt flatt, skissene, spissene), materialer og dataene. PDF-fila heter
  «Trapp ÅÅÅÅ-MM-DD».
- Utskriften av trapp har eget oppsett (`tu-`, Kenny 2026-11-11: «design/layout på utskrift kan gjøres
  bedre»), etter Bakøys Word-maler: blått bånd med tittel og undertittel, nøkkeltall som kort,
  blå overskrifter i versaler med blå strek, «Bakøy tabell» og nøkkel/verdi, meldinger i farget
  boks. Side 1: nøkkeltall, inndata og kontroll ved siden av hverandre, trappa sett fra siden med
  trinnlista ved siden av. Side 2: merking av vangen, hvert steg med nummer og skissen ved siden av
  (skissene høyst 38 mm). Materialer og data følger uten egen side. Egen sidetype (`page: trapp`,
  `@page trapp`) med «Bakøy Entreprenør AS · Trapp» og «Side X av Y» nederst. Kledningsutskriften
  (`u-`) er uendret. Eksempeltrappa og en trapp med 15 hakk gir tre sider hver.
- «Data for eksempler» i skjemaet for trapp: `{ app: 'tommermannspanel', verktoy: 'trapp', versjon,
  trapp }`, der trapp er det som lagres på telefonen. `lesTrappdata` avviser data for kledning.
- `lagVangeSteg` (trapp-merking.js) har teksten i de fem stegene for vangen, felles for skjerm og
  utskrift.
- PDF-en sjekkes med Chrome uten skjerm (`--headless --print-to-pdf`) på en midlertidig testside i
  rotmappa som slettes etterpå, og ses på side for side.

## Innvendig rett trapp (fase T5, 2026-11-11)
- `src/trapp/trapphull.js` (`lagTrapphull`): minste trapphull og fri høyde. Etasjeskilleren er fra
  underkant himling til ferdig gulv oppe. Trapphullet måles vannrett fra forkanten av dekket og
  bakover. Fri høyde måles loddrett fra linja gjennom forkantene av trinnene til underkant himling
  ved kanten av hullet. Krav 2,0 m inne i boligen, ellers 2,1 m (`TRAPPETYPER.friHoyde`, § 12-14).
  For kort hull gir «må fikses». Minstemålet rundes opp til hel mm.
- Kontrolleksempel 2 (2700 mm, 3640 mm, etasjeskiller 300, krav 2,0 m): minste trapphull 3323 mm,
  3300 mm gir 1984,6 mm fri høyde og varsel (`test/trapp-trapphull.test.js`).
- Høyden kan være målt «ferdig til ferdig» eller «slik det står nå» (`maltSom: 'naa'`). Da er ferdig
  høyde = målt − gulv nede + gulv oppe (`losTrapp` gir `svar.hoyde`). «Gulv nede som legges senere»
  er det samme feltet som senker vangen (`beleggNede`). Feltet for gulv oppe vises bare ved «nå».
- Tette opptrinn (stusstrinn): avkrysning og tykkelse (ingen standardverdi, tømreren skriver den).
  Ett stusstrinn per trinn, opptrinn − trinntykkelse høyt, like langt som bredden over vangene.
  Med dekket øverst er øverste opptrinn bjelken, så antallet er antall trinn. Stusstrinnet står på
  den loddrette flaten i hakket, så trinnet stikker nese − tykkelse fram foran det (varsel når det
  blir under 0).
- Skjema: delen «Trapphull» etter «Trappa». Resultat: «Trapphull og fri høyde» etter tegningen.
  Tegningen viser etasjeskilleren fram til kanten av hullet, lengden på hullet og fri høyde
  (rødt når den er for liten). Uten lengde på hullet vises minste trapphull stiplet.

## Hel vange (fase T6, 2026-11-11)
- Vangetype velges i skjemaet: «Uttatt (trinn oppå)» eller «Hel (trinn mellom)». `lagVange` velger
  `lagUttattVange` eller `lagHelVange` etter `valg.vangetype`. Begge gir det samme til tegningene:
  `flatt`, `merker`, `hakk`, `linje` (hvor langt inn spissene ligger: 0 for uttatt, «over forkant» for
  hel), `kutt` (bunn og topp lagt flatt), `kuttMal`, `reis` og `trinn` (strekene for trinnene, bare hel).
  Tegningene og stegene bruker disse, ikke indekser i omrisset.
- Hel vange: spissene ligger på en hjelpelinje gjennom forkantene av trinnene. Vinkelen legges på
  hjelpelinja som for uttatt vange. Armen for inntrinnet, forlenget med nesa, er overkant trinn.
  Underkant trinn er trinntykkelsen under. Ingenting skjæres ut.
- Antakelser (ikke avklart med Kenny, sagt i leveransen): trinnene står midt i vangen når «Vange
  over forkant trinn» er tomt. Bunnen kappes vannrett der vangen står og loddrett foran i linje med
  forkanten av nederste trinn. Toppen loddrett mot bjelken (nesa bak forkanten av dekket) og
  vannrett i høyde med underkant dekke, med dekkebord like tykke som trinnene. Med eget trinn
  øverst kappes toppen i høyde med dekket.
- Hel vange: alltid to vanger, ingen utstikk (feltene skjules). Trinnene er bredden over vangene minus
  to vangetykkelser, både i materiallista og i kravet til bredde (`losTrapp` får `vangetype` og
  `vangeTykkelse`). Spenner trinnene mer enn Bakøys grense, «bør sjekkes».
- Funn: med vange 48 × 223 og trinn av 2 × 145 (295 mm dype) blir det bare 22 mm vange over og under
  trinnet. Hel vange trenger bredere bord enn uttatt.
- Tester: `test/trapp-helvange.test.js` (reist opp stemmer, strekene blir vannrette i riktig høyde).

## Matte (fase M0, 2026-11-11, avklart med Kenny)
- Planen er `PLAN-matte.md`. Faser M0–M10, én om gangen. Trapp er satt på pause etter T6, og
  T7 (sprosser) skal bruke `fordelSpiler` fra `src/matte/inndeling.js` (finnes fra M2).
- Matte er mange små utregninger, ikke ett stort skjema. Hver utregning er én oppføring i
  `src/skjerm/matte-liste.js` (`KALKULATORER`): felt, `mangler`, `regn`, `vis`, `tegn` og `eksempel`.
  Formatet står øverst i fila. `src/skjerm/matte-skjerm.js` bygger meny, skjema og resultat av
  oppføringene. **En ny utregning skal ikke endre `index.html`**: legg til en oppføring, en
  regnefunksjon i `src/matte/` og tester. `#matte-del` i `index.html` er tom og fylles av skjermen.
- Regnefunksjonene tar ett objekt inn og gir `{ ok: true, ..., varsler }` eller `{ ok: false, feil }`,
  med uavrundede tall. Varsler har samme form som i trapp (`niva`, `type`, `tekst`, `kilde`).
- Felt kan skjules og byttes etter verdiene (`vis`, og ledetekst, plassholder og hjelp som
  funksjon). Skjemaet tegnes ikke på nytt ved hver endring, bare skjul/vis og tekster byttes, så
  man blir stående i feltet man skriver i. Skjulte felt regnes som tomme (`lesInndata`).
- Tomt felt gir en rolig beskjed (`mangler`), ikke en feil. Umulige mål gir `feil`, aldri NaN.
- Hver utregning viser nøkkeltall, varsler i de tre gruppene, en skisse (`matte-tegning.js`, ingen
  kobling til nettleseren) og «Slik er det regnet» med formelen og tallene satt inn.
- Skissene: viewBox 400 bred, høyden følger figuren. Vinkler som ikke kan tegnes lesbart (under 6°
  og over 70° i fall), tegnes overdrevet, og da står «Ikke i målestokk». Mål på høyre side må ha plass
  til «12 345 mm». Farger: `--skisse-flate`, `--skisse-strek`, oransje bare på vinkelbuen.
- Lagring under nøkkelen `matte`: `{ apen, verdier: { [id]: {...} }, sist: [id] }`. Åpen utregning
  og verdiene i hver huskes. «Sist brukt» vises i menyen først når det er minst 5 utregninger.
- `format.js` har `grader(v)` (én desimal og gradtegn). Forhold skrives med `forholdTekst`:
  1:50, 1:68,6, og to desimaler under 1:10 (1:2,48).
- **Fall og takvinkel** (`regnFall` i `src/matte/tak.js`): grader, prosent, 1:x, mm per meter eller
  målt høydeforskjell på en lengde. Alt regnes fra tangens. Valgfri lengde gir høydeforskjellen.
  Under 5° vises «greit å vite» om fall til sluk (TEK17 § 13-15, preaksepterte ytelser, lest på
  dibk.no 2026-11-11 via sammendrag).
- **Fase M1 (2026-11-11):** «Trekanten» (`regnTrekant`, seks valg av to kjente), «Kiler og oppforing»
  (`regnOppforing`, høyden i hvert c/c-punkt fra lav ende, siste punkt er alltid enden, hvert punkt
  regnes fra starten) i `src/matte/tak.js`, og «Rett vinkel og diagonal» (`regnDiagonal` i
  `src/matte/vinkel.js`: diagonal, største 3-4-5 i hele 100 mm, skjevhet (lang² − kort²) / (4 × a)).
  Fall over en lengde lå allerede i «Fall og takvinkel».
- Trekanten viser «Saga mot liggende» (90 − v) og «Saga mot stående» (v) med vinkelen på emnet under.
  Over 45° på saga kommer «greit å vite» om å merke og kappe etter strek, uten tall for hva sager går til.
- Skjevheten forutsetter at motstående sider er like lange. Det står alltid som «greit å vite», og
  «Slik er det regnet» viser kontrollen √((d1² + d2²) / 2) mot diagonalen. Ingen toleranse er lagt inn.
- **Symboler i menyen (2026-11-16):** hver utregning har et symbol i `src/skjerm/matte-ikoner.js`
  (`IKONER`, nøkkel = id), samme stil som forsiden: strek på blå boks, klassen `a` er oransje aksent
  og `t` er tynn strek. **En ny utregning trenger også et symbol**, ellers feiler testen.
- `vis` kan også gi `forklaring` (avsnitt rett under nøkkeltallene: hva tømreren skal gjøre) og
  `liste` (tabell med løpende mål, `maltabell matte-liste`).
- Tallene i kortene i Matte er 22 px og kan bryte før «mm» (`#matte-resultat .kort-verdi`), fordi
  «10 000 mm» ikke fikk plass på 375 px. Kledning og Trapp er uendret.
- Oransje i skissene: vinkelbuen, og pila som viser hvor noe skal skyves (diagonal).
- `mm()` skriver tusenskillet som hardt mellomrom (U+00A0). Tester som leter etter «3 000» må bytte
  det til vanlig mellomrom først (`rens` i `test/matte-skjerm.test.js`).
- **Fase M2 (2026-11-11):** `src/matte/inndeling.js` med `fordelLikt` (lik, fast c/c med rest,
  lekter med minste og største), `fordelSpiler` og `fordelBord`. **Trapp T7 skal bruke
  `fordelSpiler`**, ikke regne spiler på nytt. Merker regnes hvert for seg fra start (i × L / n).
- Spiler: største åpning har 100 som standard (`KRAV_APNING_REKKVERK`, TEK17 § 12-15 femte ledd, lest
  på dibk.no 2026-11-11). Over 100 gir «må fikses», ellers «greit å vite» med kravet. Merket er
  forkanten av spilen målt fra innsiden av stolpen. Spilebredde har ingen standard.
- Terrassebord: bord helt ut i begge kanter, antall som gir spalten nærmest ønsket, med ett færre og
  ett mer som alternativ. Lekter har ingen standardverdier (leggeanvisningen er ikke slått opp).
- **Utsetting av spiler (Kenny 2026-11-11, etter skjermbilde av 1200 mm med 48 mm spiler):** under
  oversikten tegnes «Slik setter du ut målene» (`tegnSpilerUtsetting`): stolpen, båndet fra innsiden
  av stolpen (0), oransje merker med målene fra lista, stiplet ned til forkanten av spilen, og
  åpning og spilebredde målsatt under. De tre første spilene vises forstørret, «…» når det er flere.
  Over skissene står fire nummererte trinn i `forklaring`, med åpningen mot den andre stolpen som
  kontrollmål. Kan gjøres likt for Lik avstand og Terrassebord hvis Kenny vil.
- «Sist brukt» vises nå i menyen (sju utregninger etter M2).
- **Fase M3 (2026-11-11):** «Sperre» (`regnSperre`), «Stendere i gavl og skråvegg»
  (`regnGavlstendere`) og «Takflate» (`regnTakflate`) i `src/matte/tak.js`, alle under «Fall og tak».
  Sperre: lengde langs overkant mellom loddsnittene, emne = overkant + sperrehøyde × tan(v),
  halve mønebordet trukket fra løpet, loddsnitt på v og vannrett snitt på 90 − v på saga.
  Fuglemunn bare når sete er fylt inn: loddrett = sete × tan, dybde = sete × sin, rest = høyde − dybde,
  langs underkant = sete / cos. Ingen grense for hvor mye som kan tas ut (står i prosjekteringen), og
  «greit å vite» om at appen regner geometri, ikke bæreevne, står alltid.
- Gavlstendere: lengdene gjelder kort side (mot lav ende), lang side er tykkelse × tan(v) lengre.
  Siste stender står i enden, som i oppforing. Saga på v, vinkel på emnet 90 − v.
- Takflate: mm inn, m² ut med to desimaler. Saltak gir per side og mål fra raft til møne.
- Kapp over 45° på saga gir samme «greit å vite» i trekant, sperre og gavl (`sagVarsel` i tak.js).
- Skissene for sperre og gavl er to per utregning: oversikt i riktig forhold og en forstørret
  detalj (fuglemunnen, toppen av stenderen). Fuglemunnen bruker clipPath `fuglemunn-klipp`, og svilla
  tegnes minst så dyp som hakket (bratt tak gir dypt hakk). Smalt utstikk får målet på egen linje.
- **Fase M4 (2026-11-11):** «Gjæring i hjørne» (`regnGjaering`), «Mangekant» (`regnMangekant`) og
  «Sammensatt gjæring» (`regnSammensatt`) i `src/matte/vinkel.js`, under «Vinkler og gjæring».
  Gjæring: emnet = hjørne / 2, saga = 90 − hjørne / 2. Innvendig/utvendig endrer bare hvilken side som
  er lengst. Mangekant: saga = 180 / n, side = mål × tan (over flatene) eller × sin (over hjørnene),
  valgfri bredde gir innsiden. Sammensatt: dreieskive = atan(sin S / tan(W / 2)), blad =
  asin(cos S × cos(W / 2)), S er vinkelen mellom baksiden av lista og **veggen** (som i planen), og
  opp-ned mot anlegget = 90 − W / 2. Formlene er en antakelse til Kenny har prøvd dem på ekte list.
  Alltid «greit å vite» om to prøvestumper. `sagVarsel` er eksportert fra tak.js og brukes i vinkel.js.
- Tester: `test/matte-tak.test.js`, `test/matte-vinkel.test.js` og `test/matte-inndeling.test.js` (kontrolleksemplene i planen punkt 4 først, skal aldri slettes)
  og `test/matte-skjerm.test.js` (hver oppføring er fullstendig, eksempelet går opp uten NaN eller
  tankestrek, skissen). Nye utregninger fanges opp av de felles testene automatisk.
- Se appen lokalt i nettleseren inne i Claude-appen: `python3 -m http.server 8000 --bind 127.0.0.1`
  (uten `--bind` svarte ikke serveren der 2026-11-11).

## Gjennomgang før publisering (2026-12-29)
Mobil med én hånd er førsteprioritet. Der dette avsnittet og eldre avsnitt over er uenige, gjelder dette.
- **Adressen** tolkes i `src/skjerm/rute.js`. `#matte/<id>` er én utregning, så tilbakeknappen går til
  lista. Snarveier (`href="#del-…"`) ruller uten å endre adressen (`verktoy.js`). Før kastet de brukeren
  til forsiden. Ukjent adresse gir forsiden bare når stedet ikke finnes i et verktøy.
- **Bunnlinja** (`bunnlinje.js`, under 1100 px): status eller de to første nøkkeltallene, og «Se
  resultat» / «Endre mål». Den er det eneste stedet skjermleseren leser opp nye svar (`aria-live`).
  `data-bunn` på første `.del` i resultatet overstyrer teksten.
- **«Ett og ett mål»** (`merkemodus.js`, Merkemodus i PLAN.md): `merkeknapp(nøkkel, { tittel, punkter })`
  gir knappen. Tilbakeknappen lukker, plassen huskes så lenge målene er like, skjermen holdes på.
  I Matte: `liste.merk: true`, bare på lister med løpende mål.
- **Matte-oppføringer** kan ha `halv: true` på felt (to ved siden av hverandre) og `liste.brytes: true`.
- **Tallfelt** (`felt.js`): sier fra når teksten ikke er et tall, og Enter går til neste felt. «2.400» er 2400.
- **Grenser** mot at appen låser seg: felt og vegg 100 m, trapp 20 m høyde, innlegg 100 mm.
- **Priser** går ikke ut av telefonen: de er ikke med i delt materialliste, «Kopier data» eller utskriftens
  data (`utenPriser`). Beløpene vises fortsatt på skjermen.
- Eksempel og tøm spør først når noe er fylt inn. Trapphullet er sammenlagt når trappa er ute.
- **sw.js**: installeringen henter alt ferskt (`cache: 'reload'`), siden lagres bare der, og nettet får
  3 sekunder før den lagrede siden vises.
- **Betong** (`src/matte/mengde.js`) og **Kappliste** (`src/matte/kappliste.js`) er bygget. Sagsnitt 3 mm
  er en antakelse. Kapplista er ikke garantert beste løsning, og viser nedre grense.
- Trykkflater minst 44 px. Sjekk 320, 375 og 390 px bredde, uten sideveis rulling, etter endringer.
- Feilene som ble funnet, har tester i `test/publisering.test.js`.

## Mobilrunden (Kenny 2026-12-29)
Gjelder foran eldre avsnitt der de er uenige.
- **Verktøyraden** (`#verktoyrad`) står fast øverst under 1100 px (`--verktoy-hoyde`). `.hurtig` ligger rett
  under. På lave skjermer (telefonen på siden) og bred skjerm står raden ikke fast. `scroll-padding` på
  `html` og `scroll-margin-top` på delene holder feltet man går til fri for radene.
  Trykk på verktøyet man er i, går til toppen, og i Matte til lista.
- **Trappeskjemaet:** Trappa, Trinnene, Vangen, så sammenlagt Trapphull og «Flere valg» (utstikk, tette
  opptrinn, vange over forkant, innstillinger, data). Merket «I bruk» (`visBruk`) vises når noe der er
  fylt inn. Nye sjeldne valg skal dit, og med i `visBruk`.
- **Trapp har snarveier** (`#t-hurtig`, `visHurtig` i trapp-skjerm.js) som Hel vegg. Skjult uten resultat.
- **Matte-menyen:** søk (`sokKalkulatorer`, egne ord i `sok` på hver oppføring, må finnes), «Sist brukt» som
  små knapper og favoritter med stjerne (`favoritter` i nøkkelen `matte`).
- **Forsiden** viser fire snarveier til Matte: favoritter, så sist brukt, ellers `FORSLAG` i verktoy.js.
- **Bunnlinja** skyves ut når tastaturet er oppe (`sjekkTastatur`).
- `trapp-skjerm.js` tegner en lagret trapp mens fila lastes. Konstanter må stå øverst i fila, ellers
  stopper hele appen for den som har en trapp lagret. Last alltid siden på nytt med lagrede data i testen.

## Mappestruktur
```
index.html            siden som åpnes i nettleseren
css/stil.css          utseende, fargene øverst
sw.js                 lagrer appen på telefonen, så den virker uten nett
manifest.webmanifest  navn og ikon når appen legges på hjemskjermen
versjon.json          versjonsnummeret appen sjekker mot (skrives ved commit)
assets/               logo og app-ikoner
src/tommermann/       regnemodellen for kledning: felt, vegg, hus (hjørner), materialer, fagverdier
src/trapp/            regnemodellen for trapp: inndeling og trinnliste (solver.js), uttatt vange
                      (vange.js), trapphull og fri høyde, materialer og fagverdier
src/matte/            regnemodellen for Matte: fall og tak (tak.js), diagonal (vinkel.js), inndeling (inndeling.js), betong (mengde.js), kappliste
src/skjerm/           skjermdelen (felt, vegg, trapp, merking av vange, matte, tegning, utskrift,
                      lagring, tallformat, felles biter, versjonssjekk, verktøyvelger)
scripts/versjon.mjs   setter versjonsnummer på filene (kjøres ved commit)
scripts/lag-ikon.sh    lager app-ikonene fra assets/ikon.svg
.githooks/            git-kroker (pre-commit setter versjon)
test/                 automatiske tester
PLAN.md               planen for kledning (fasit)
PLAN-trapp.md         planen for trapp (fasit)
PLAN-matte.md         planen for Matte (fasit)
```
