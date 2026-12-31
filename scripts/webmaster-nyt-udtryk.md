
## Det nye udtryk (fra 1. januar 2027)
- Udtrykket ligger i `assets/nyt-udtryk.css` og `assets/nyt-udtryk.js`. De bygger selv sidens faste HTML om i browseren (karrusel, "Tidligere opslag", undermenuer, kalender).
- Nye opslag laves præcis som før: samme `<section class="fpost">` øverst i `index.html` efter dato, samme `del/`-side, samme arkiv. Datoen i `.fname span` skal stå som "31. december 2026", for den styrer karrusellen og ugedagene.
- Alle sider skal have `nyt-udtryk.css` sidst i `<head>` og `nyt-udtryk.js` lige før `</body>`. Kopiér en eksisterende side, så følger de med.
- Retter du i css- eller js-filen, så hæv tallet efter `?v=` på alle sider.
- Der må ikke være annoncer på siden. Læg ikke `annoncer.js` ind igen.
- Månedens deal på forsiden: `<section class="deal" data-serie="tilbud">` i `<aside class="side">`, under kalenderen. Siden Tilbud henter den selv derfra. Vis kun en deal, Kristoffer har bekræftet.
- Undergrupperne i kalenderen (Børn, Musik, Natur osv.) står i `GRUPPER` i `nyt-udtryk.js`. Børn, voksne, sport og lokalsamfund kommer fra kolonnen Arrangementstype i arket. Resten findes ud fra ord i titel og sted.
- Farver følger serien: Clickbait #B5191F, Københavneri #D25B18, Djøfsk #C93D1A, Guide #D1803F, Sport #10542F, Tilbud #2F6190. Overskrifter i Anton, brødtekst i Lora, små tekster i Poppins.
- Menuens ikoner (`assets/menutraad.js`) er valgt af Kristoffer: Overblik rød, Guiden orange, Kunst lyserød, Tilbud blå, Memes gul, resten oliven.
