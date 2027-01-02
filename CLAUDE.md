# 2700 Tråden – hjemmesiden

Ejer: Kristoffer. Han er ikke teknisk. Svar på dansk i korte, enkle sætninger.
Spørg ikke om tekniske valg. Tag selv det mest almindelige valg, og sig kort, hvad du valgte.

## Sådan er siden sat op
- Ren statisk side: HTML, CSS og billeder. Der skal ikke bygges noget.
- Alt ligger i roden af repository'et. `index.html` ligger øverst.
- Siden udgives med GitHub Pages fra branchen `main` (roden).
  Hver ændring på `main` er live på https://2700traaden.dk efter et par minutter.
- Domænet styres hos Nordicway (DNS). Rør ikke ved DNS eller domæner, medmindre Kristoffer beder om det.

## Regler for ændringer
- Læg færdige ændringer direkte på `main`, og push dem. Ellers kommer de ikke på siden.
- Slet eller ændr aldrig filerne `CNAME` og `.nojekyll`. Uden dem forsvinder siden fra 2700traaden.dk.
- `netlify.toml` er en rest fra Netlify. Lad den ligge, indtil Kristoffer siger andet.
- Brug relative links (fx `assets/billede.jpg`, `../kunst/`), ligesom resten af siden.
- Ny side: læg den i sin egen mappe med en `index.html`, og tilføj den i `sitemap.xml`.
- Får du en zip med en ny version: pak den ud uden ekstra mappe og uden `__MACOSX`/`.DS_Store`,
  og erstat filerne i roden. Behold `CNAME`, `.nojekyll` og `CLAUDE.md`.

## Opslag-mappen (agenter)
- Agenter, der laver opslag, må KUN ændre filer i `opslag/` og `opslag/billeder/`. Læs `opslag/LÆS-MIG.md`.
- De skal arbejde på en branch `opslag/<navn>` og oprette en pull request. De må aldrig pushe til `main`.
- Reglen om at lægge ændringer direkte på `main` gælder kun for webmasteren, ikke for opslag-agenter.
- Siden udgives af GitHub Actions (`.github/workflows/udgiv.yml`), som bygger `opslag/opslag.json` med `scripts/byg-opslag.mjs`.
  Kategorier og bydele styres i `scripts/opslag-regler.json`.

## Faste regler for de enkelte formater
- Clickbait fra Lokaludvalget (luMMDD): brug ikke det faste skilt `segment-lokaludvalget.jpg`. Brug ugens karrusel-forside
  `assets/slides/luMMDD/01.webp` som billede ved opslaget (forside, arkiv og delingsside) og `assets/slides/luMMDD/01.jpg`
  som og:image på delingssiden. Gælder fra og med lu1221.
- Det rene københavneri (udlandMMDD): samme regel som Clickbait. Brug ugens forside `assets/slides/udlandMMDD/01.webp` som billede og `01.jpg` som og:image. Gælder fra og med udland1223.
- `assets/karrusel/skyline.png` hentes af Clickbait-agenten hver uge fra https://2700traaden.dk/assets/karrusel/skyline.png. Filen må ikke ændres, komprimeres eller flyttes.
- Et slide, man trykker på, må aldrig åbne mindre i fuld skærm end i feedet (styres i index.html, funktionen open).

## Hold forsiden let
- Kun det øverste opslag på forsiden må have sit første billede uden `loading="lazy"`.
  Når et nyt opslag sættes øverst, så giv det tidligere øverste opslags billeder `loading="lazy"`.
- Alle andre `<img>` i opslag på forsiden skal have `loading="lazy"`, også skiltet (`class="av"`).
- Skrifttyperne hentes som små woff2-filer (`assets/fonts/*-latin.woff2`). Læg ikke store billeder eller skrifttyper ind uden at gøre dem små.

## Fastgjort opslag
- Rækkefølgen øverst er valgt af Kristoffer: "Nytårsmenuer i 2700" (nytaar2026) lige under Det rene københavneri (udland1125), og "Julen i 2700" (jul2026) lige før Lokalsporten Kort (lokalsporten1122). Nye opslag sættes ind efter dato over dem.

## Når du er færdig
- Tjek efter et par minutter, at https://2700traaden.dk viser ændringen.
- Fortæl Kristoffer kort, hvad du har ændret, og om det er live.

## Det nye udtryk (fra 1. januar 2027)
- Udtrykket ligger i `assets/nyt-udtryk.css` og `assets/nyt-udtryk.js`. De bygger selv sidens faste HTML om i browseren (karrusel, "Tidligere opslag", undermenuer, kalender).
- Nye opslag laves præcis som før: samme `<section class="fpost">` øverst i `index.html` efter dato, samme `del/`-side, samme arkiv. Datoen i `.fname span` skal stå som "31. december 2026", for den styrer karrusellen og ugedagene.
- Alle sider skal have `nyt-udtryk.css` sidst i `<head>` og `nyt-udtryk.js` lige før `</body>`. Kopiér en eksisterende side, så følger de med.
- Retter du i css- eller js-filen, så hæv tallet efter `?v=` på alle sider.
- Der må ikke være annoncer på siden. Læg ikke `annoncer.js` ind igen.
- Månedens deal på forsiden: `<section class="deal" data-serie="tilbud" data-til="2027-01-30">` i `<aside class="side">`, under kalenderen. Siden Tilbud henter den selv derfra. `data-til` er den sidste dag, den vises. Derefter forsvinder den af sig selv, så ret altid datoen, når der kommer en ny. Vis kun en deal, Kristoffer har bekræftet.
- Undergrupperne i kalenderen (Børn, Musik, Natur osv.) står i `GRUPPER` i `nyt-udtryk.js`. Børn, voksne, sport og lokalsamfund kommer fra kolonnen Arrangementstype i arket. Resten findes ud fra ord i titel og sted.
- Farver følger serien: Clickbait #B5191F, Københavneri #D25B18, Djøfsk #C93D1A, Guide #D1803F, Sport #10542F, Tilbud #2F6190. Overskrifter i Anton, brødtekst i Lora, små tekster i Poppins.
- Menuens ikoner (`assets/menutraad.js`) er valgt af Kristoffer: Overblik rød, Guiden orange, Kunst lyserød, Tilbud blå, Memes gul, Arkiv lyseblå, Om lysegrøn, Kalender oliven.
- Menuen på computer er kun ikoner og har fast bredde. Navnet kommer frem i en lille boks ved siden af, og ved Overblik og Kalender står undergrupperne under navnet. En sol viser, hvor man er. Toppen med logo og skyline går hele vejen over siden, og menuen begynder under den. Store skærme uden mus viser navnene under ikonerne.
- Menuen på mobil er også kun ikoner. Ét tryk åbner en boks med navnet og undergrupperne, næste tryk går til siden. Boksen har et kryds og må højst fylde ca. 70 % af skærmen, så man også kan trykke ved siden af. Memes og Om har ingen undergrupper og går direkte til siden.
- Karrusellen henter selv alle forsider og prøver igen, hvis et billede fejler. Nye billeder skal være pushet sammen med opslaget.
- Guiden har undersider: `guides/ugeguiden/`, `weekendguiden/`, `maanedsguiden/`, `spis/` og `indkoeb/`. De fylder sig selv. Uge-, weekend- og månedsguider findes i `arkiv/index.html` ud fra filnavnet (`ugenMMDD`, `todoweekendMMDD`, `maanedMMDD`), så der skal ikke rettes noget på undersiderne.
- Spis og Indkøb: giv guiden `data-emne="spis"` eller `data-emne="indkoeb"` på `<article class="feature">` i `guides/index.html` (begge dele: `data-emne="spis indkoeb"`).
- Tilbud har undersiderne `tilbud/deals/` (2700 Deals: overskriften hentes fra forsiden, den lange tekst står på siden selv i `<div class="dealtekst" data-til="...">`. Skift begge hver måned, og brug samme `data-til`) og `tilbud/ugens/` (Ugens tilbud: finder selv `tilbudMMDD` i `tilbud/index.html`). Ugens tilbud skal ikke rettes på undersiden.
- Lokal kunst har Galleri (`kunst/`) og Udstil (`kunst/udstil/`). Formularen på Udstil åbner en færdig mail til kontakt@2700tråden.dk. Der gemmes ikke noget på siden.
- Bokse, knapper og billeder er kantede. Brug ikke runde hjørner og skygger.
