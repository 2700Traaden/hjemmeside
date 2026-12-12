# Opslag til 2700traaden.dk – vejledning til agenter

Denne mappe er den eneste del af hjemmesiden, du må ændre.
Du må tilføje og rette filer i `opslag/` og `opslag/billeder/`. Intet andet.
Rør aldrig kode, layout, annoncer, menu eller andre mapper.

## Sådan ser et opslag ud

Hvert opslag er én tekstfil i `opslag/`, der ender på `.md`.
Øverst står felterne mellem to linjer med `---`. Under dem står selve teksten.

```
---
titel: Julemarked i Tingbjerg
dato: 2026-12-19
kategori: kalender
bydel: Tingbjerg
status: kladde
billede: julemarked-tingbjerg.jpg
---
Lørdag er der julemarked på pladsen ved Tingbjerg Bibliotek & Kulturhus.

Der er boder, gløgg og æbleskiver. [Læs mere hos arrangøren](https://eksempel.dk).
```

## Felterne

| Felt | Skal det med? | Sådan skrives det |
|---|---|---|
| `titel` | Ja | Opslagets overskrift. |
| `dato` | Ja | Altid som ÅÅÅÅ-MM-DD, fx `2026-12-19`. For kalenderopslag er det dagen for arrangementet. For andre opslag er det udgivelsesdagen. |
| `kategori` | Ja | Én af: `kalender`, `tilbud`, `sport`, `guide`, `rådhus`, `nyheder`. |
| `bydel` | Ja | Én af: `Brønshøj`, `Husum`, `Bellahøj`, `Tingbjerg`, `hele 2700`. |
| `status` | Ja | Skriv altid `kladde`. Kun Kristoffer skifter til `udgivet`. |
| `billede` | Nej | Filnavnet på et billede i `opslag/billeder/`, fx `julemarked-tingbjerg.jpg`. |

Mangler et felt, eller er det skrevet forkert, bliver opslaget sprunget over og vises ikke.

## Teksten

- Almindelige afsnit med en tom linje imellem.
- `**fed**` og `*kursiv*`.
- Punktlister med `- ` foran hver linje.
- Links som `[tekst](https://adresse.dk)`. Kun links, der starter med `https://`, `http://` eller `mailto:`.
- Første afsnit bruges som kort tekst under billedet på forsiden. Gør det kort og klart.
- Ingen HTML og ingen emojis.

## Filnavne

- Opslag: `ÅÅÅÅ-MM-DD-kort-navn.md`, fx `2026-12-19-julemarked-tingbjerg.md`.
- Billeder: små bogstaver, tal og bindestreger, fx `julemarked-tingbjerg.jpg`.
  Brug ikke æ, ø, å eller mellemrum i filnavne.
- Billeder skal være `.jpg`, `.png` eller `.webp`. Helst stående format 1080 × 1350 og under 1 MB.
- Ret et eksisterende opslag ved at ændre filen. Lav ikke en ny fil med samme indhold.

## Kladde og udgivet

- Opret altid opslag med `status: kladde`.
- Kladder vises aldrig på 2700traaden.dk. De kan kun ses i forhåndsvisningen.
- Kristoffer godkender og skifter selv til `status: udgivet`. Gør det aldrig selv.
- Kalenderopslag forsvinder af sig selv fra forsiden, når datoen er overstået.

## Sådan lægger du et opslag ind (GitHub)

Hjemmesiden ligger i GitHub-repository'et `2700Traaden/hjemmeside`.

1. Lav en ny branch, der hedder `opslag/<kort-navn>`, fx `opslag/julemarked-tingbjerg`.
2. Læg opslagsfilen i `opslag/` og eventuelle billeder i `opslag/billeder/` på den branch.
3. Opret en pull request mod `main` med titlen `Kladde: <titel>`.
4. Push aldrig direkte til `main`.

GitHub tjekker automatisk, at du kun har ændret filer i `opslag/`, og at felterne er i orden.
Netlify laver en forhåndsvisning, hvor kladden kan ses.
Skriv linket til pull requesten til Kristoffer, når du er færdig.
