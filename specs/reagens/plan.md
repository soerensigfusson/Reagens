# Plan: Reagens

Status: **godkendt** 15. december 2026. Bygger på den godkendte spec og `specs/principper.md`. Numre i parentes, fx (AK 16), henviser til acceptkriterierne i `spec.md`.

## Arkitektur og designvalg

### 1. Spillogikken flyttes til `logic.js`

I dag ligger alt i `index.html`. Logikken flyttes til en ren fil uden DOM, tegning eller GSAP. Den virker både i browseren (som `window.ReagensLogic`) og i Node (`module.exports`), så den kan testes uden pakker og uden build-trin, som principperne kræver.

- *Fravalgt:* ES-moduler (`import`). De kræver, at siden serveres over http, også ved lokale tjek, og giver ingen gevinst i en så lille kodebase.
- *Fravalgt:* at teste logikken inde i siden via en testbrowser. Langsomt, og testene ville ikke kunne køre for sig selv.

### 2. Beslutningen ved tryk bliver en ren funktion

Hvad et tryk skal gøre (vælg, fravælg, hæld eller afvis), afgøres i dag midt i koden, der starter animationer. Det flyttes til `decideTap()` i `logic.js`, så reglerne i AK 2–4 kan testes direkte. `index.html` udfører bare svaret med den rigtige animation.

### 3. Sværhedsgrad i én tabel-funktion

`levelConfig(prøve)` giver antal farver og om prøven har skjulte lag (AK 10–14). Alle regler for sværhedsgrad står ét sted og kan testes for prøve 1–40.

Skjulte lag fra prøve 14 til 21: prøverne 16 og 19 er uden, de øvrige har dem. Det giver "to ud af hver tre" (AK 14).

### 4. Tre nye farver

Farve 10–12 bliver **lime**, **hvid** og **vinrød**. De er valgt, så de skiller sig fra de ni eksisterende og fra den mørke farve, skjulte lag har. Kulsort er fravalgt, fordi den ligner skjulte lag. Mint og lyseblå er fravalgt, fordi de ligner turkis.

### 5. Glassenes størrelse beregnes ud fra skærmen

*Ændret 16. december 2026 efter tjek på iPhone SE, godkendt. Den oprindelige regel (1 række op til 6 glas, 2 op til 12, ellers 3) gav 30 px brede glas på iPhone SE.*

I dag har glassene en fast bredde efter skærmens bredde, og der er højst to rækker. Med 12 farver, 2 tomme glas og ekstra glas bliver det 15 glas, som ikke kan være der (AK 15). Fremover:

- Glassenes bredde beregnes i JavaScript ud fra både den ledige bredde og højde mellem overskrift og knapper. Der prøves med 1, 2 og 3 rækker, og det antal, der giver de største glas, vælges.
- Er glassene smallere end 42 px, gøres de lavere og bredere, ned til et forhold på 2,8 mellem højde og bredde (normalt 3,5).
- Kolonnerne spredes ud over den ledige bredde.
- Trykfladen dækker hele glassets felt, inklusive luften ved siden af og lidt over og under, så den er mindst 44 px bred.
- Hylderne holder sig inden for skærmens kant.

### 6. Fortryd tælles i tilstanden

Tilstanden `S` får feltet `undosLeft` (5 ved ny prøve og ved Forfra). Fortryd, også af ekstra glas, trækker én fra (AK 16–18). Knappen viser "Fortryd 3", og den låste stilling tilbyder kun fortryd, når der er fortryd tilbage (AK 20).

### 7. Gammel fremgang konverteres

`migrate(gemt)` læser den gemte tilstand. Mangler `undosLeft`, sættes den til 5 (AK 29). Ugyldige data giver `null`, og så startes prøve 1.

## Datamodel

```
State {
  level: number              // prøvens nummer, fra 1
  tubes: number[][]          // farvenumre, bund først
  hidden: boolean[][]        // samme form som tubes
  moves: number
  undosLeft: number          // (ny) 0–5
  history: {tubes, hidden, extra}[]   // til fortryd
  extra: boolean             // ekstra glas brugt
  mystery: boolean
  init: {tubes, hidden}      // til Forfra
  sel: number|null           // gemmes ikke som valgt ved genåbning
}
```

## Grænseflader i `logic.js`

```
CAP = 4, MAX_UNDOS = 5, COLOR_COUNT = 12
levelConfig(level)            -> {colors, mystery}
newState(level, rng?)         -> State          // blander, sikrer løsbarhed (AK 1, 7)
isDone(tube), isSolved(tubes) -> boolean        // (AK 5, 6)
canPour(tubes, a, b)          -> boolean
pour(state, a, b)             -> antal lag      // afslører nyt øverste lag (AK 2, 9)
decideTap(state, i)           -> {type: 'select'|'deselect'|'pour'|'refuse', from?, to?}
undo(state), addExtra(state), reset(state) -> boolean   // false hvis ikke tilladt (AK 16–18)
isDeadEnd(state)              -> boolean        // (AK 19)
hasMove(state)                -> boolean
migrate(saved)                -> State|null     // (AK 28, 29)
```

`rng` er valgfri, så testene kan bruge et fast frø og få samme blanding hver gang.

## Filer

| Fil | Ændring |
|---|---|
| `logic.js` | Ny. Al spillogik fra `index.html` plus det nye. |
| `index.html` | Bruger `ReagensLogic`. Ny beregning af glasstørrelse, tælleren på Fortryd, tre nye farver og navne til skærmlæser. |
| `sw.js` | `logic.js` gemmes til offline. Cacheversionen tælles op. |
| `tests/logic.test.js` | Ny. Tests med Nodes indbyggede `node:test`. |
| `README.md` | Hvordan testene køres: `node --test tests/`. |
| `specs/reagens/tasks.md` | Fase 3. |

## Teststrategi

**Automatisk, `tests/logic.test.js`:**

| AK | Test |
|---|---|
| 1, 7 | For prøve 1–30 med faste frø: hver farve 4 gange, løsbar, intet glas færdigt fra start. |
| 2, 3, 4 | `decideTap` og `pour` i konstruerede stillinger: hæld delvist ved for lidt plads, hæld i tomt glas, afvis forkert farve, skift valg, ryst på tomt og færdigt glas. |
| 5, 6 | `isDone` og `isSolved`. |
| 8, 9 | Ny prøve med skjulte lag har kun øverste lag synligt. Efter et hæld er det nye øverste lag synligt. |
| 10–14 | `levelConfig` for prøve 1–40 mod en tabel skrevet ud fra spec'en. |
| 16–18 | Fortryd fem gange, sjette afvises. Forfra giver 5 igen og nulstiller træk. Fortryd af ekstra glas bruger ét. |
| 19 | Stillingen fra dit screenshot er låst. Samme stilling med ekstra glas er ikke låst. En løselig stilling er ikke låst. |
| 28, 29 | `migrate` af en gemt tilstand fra nuværende version giver 5 fortryd. Ødelagte data giver `null`. |

**Tjek i testbrowser med styret ur, på stillbilleder:**

| AK | Tjek |
|---|---|
| 15 | Prøve 22 med ekstra glas på 375×667 (iPhone SE) og 390×844: alle glas synlige, intet overlap. |
| 20 | Låst stilling viser boksen med de rigtige knapper. |
| 21–26 | Billedstribe af valg, hæld i begge retninger og prop, som tidligere. |
| 27 | Med reduceret bevægelse står alt på plads uden mellemstadier. |
| 33 | Samme skærm i lyst og mørkt tema, også med de tre nye farver. |
| 34 | Glassenes labels læst fra siden. |
| 31 | Offline genstart i testbrowser. |

**Manuelt på iPhone:** AK 30 og 32 (installation og opdatering) samt en samlet gennemspilning.

## Risici

- **Plads på små telefoner (AK 15).** Tre rækker med 15 glas på en iPhone SE giver smalle glas. Hvis de bliver for små at ramme, skal spec'en ændres, fx til færre farver. Det tjekkes tidligt i opgaverne.
- **Låst-tjek ved mange farver.** Gennemregningen stopper efter 20.000 stillinger og siger så "ikke låst". Med 12 farver kan den sjældent overse en låst stilling. Det er bedre end at stoppe spillet forkert.
- **Løsbarhed ved 12 farver.** Målt nu: 20 ud af 20 blandinger med 12 farver blev fundet løsbare, på cirka 5 ms hver. Lav risiko.
- **Nye farver.** Lime, hvid og vinrød vurderes på stillbilleder i begge temaer. Ligner de andre farver for meget, vælges andre.
- **Flytning af logik.** Den eksisterende opførsel må ikke ændre sig ved flytningen. Testene skrives før flytningen, så de dækker den.

---

## Ændring 18. december 2026: pusterum

Status: **godkendt** 18. december 2026. Dækker AK 35–37 i `spec.md`.

### 8. Pusterum i `levelConfig`

`levelConfig(prøve)` får et tredje felt, `easy`, som er sandt for hver 5. prøve. For et pusterum bliver antallet af farver `max(3, ceil(normalt antal / 2))`, mens `mystery` beregnes som før (AK 35, 36). Så står alle regler for sværhedsgrad stadig ét sted.

`newState` gemmer `easy` i tilstanden, og mærket på skærmen læser derfra.

- *Fravalgt:* at udlede mærket af prøvenummeret på skærmen. En prøve, der er blandet før opdateringen, fx en almindelig prøve 10 med 7 farver, ville så fejlagtigt blive vist som pusterum.

`migrate` sætter `easy` til falsk, hvis feltet mangler, så allerede blandede prøver ikke får mærket.

### 9. Mærket "Pusterum"

En lille mærkat under prøvenummeret i mærkatfeltet øverst til højre, i samme stil som resten og med farver fra temaet, så den virker i lyst og mørkt tema (AK 37). Den er skjult, når prøven ikke er et pusterum.

### Filer

| Fil | Ændring |
|---|---|
| `logic.js` | `easy` i `levelConfig`, `newState` og `migrate` |
| `index.html` | Mærkaten og visning af den |
| `tests/logic.test.js` | Tabellen for sværhedsgrad udvides, nye tests for pusterum |
| `sw.js` | Cacheversionen tælles op |

### Test

| AK | Test eller tjek |
|---|---|
| 35 | Tabeltest af `levelConfig` for prøve 1–40 med pusterum. Blandingstest for prøve 5, 10 … 40: rigtigt antal farver, 4 af hver, løsbar |
| 36 | Samme tabeltest: skjulte lag som efter AK 13–14, og 2 tomme glas |
| 37 | Browser: mærkaten vises på et pusterum og ikke på en almindelig prøve, i lyst og mørkt tema og på iPhone SE |
| 29 | Test: gammel gemt tilstand uden `easy` får ikke mærket |

### Risici

Lav. Pusterum med 3–6 farver er små blandinger, som allerede er dækket af de eksisterende tests for løsbarhed.
