# Opgaver: Reagens

Status: **godkendt** 15. december 2026. Bygger på den godkendte `plan.md`. AK = acceptkriterium i `spec.md`.

Opgaver mærket **[uafhængig]** kan laves i vilkårlig rækkefølge efter de opgaver, de bygger på. Hver opgave afsluttes med, at alle tests består. Testene køres med `node --test` i repositoriets rod (Node 22 finder selv `tests/*.test.js`; `node --test tests/` fra planen virker ikke i Node 22).

## Fundament

- [x] **1. Testopsætning og skelet til `logic.js`**
  Opret `logic.js` med tomme funktioner fra planen og eksport til både browser og Node. Opret `tests/logic.test.js` med én test, der indlæser filen.
  *Filer:* `logic.js`, `tests/logic.test.js`
  *AK:* ingen direkte (grundlag)
  *Verificering:* `node --test` kører og består.

- [x] **2. Tests af den nuværende opførsel**
  Skriv tests af det, der allerede virker, før logikken flyttes: regler for hældning og valg, færdigt og løst, blanding, skjulte lag, låst stilling og prøve 1–13's sværhedsgrad. Testene fejler, fordi funktionerne er tomme.
  *Filer:* `tests/logic.test.js`
  *AK:* 1–10, 12, 13, 19
  *Verificering:* testene kører og fejler af den forventede grund.

- [x] **3. Flyt logikken til `logic.js`**
  Flyt blanding, løsbarhed, hældning, låst stilling og sværhedsgrad fra `index.html` til `logic.js`, og tilføj `decideTap`. Ingen ny opførsel.
  *Filer:* `logic.js`
  *AK:* 1–10, 12, 13, 19
  *Verificering:* testene fra opgave 2 består.

- [x] **4. `index.html` bruger `logic.js`**
  Fjern den flyttede kode fra siden, indlæs `logic.js`, og lad trykket udføre svaret fra `decideTap`. Tilføj `logic.js` til offline-listen i `sw.js`.
  *Filer:* `index.html`, `sw.js`
  *AK:* 21–27, 31 (må ikke gå i stykker)
  *Verificering:* billedstribe af valg, hæld i begge retninger, prop og låst stilling i testbrowser ser ud som før. Offline genstart virker.

## Nye funktioner

- [x] **5. Pladsberegning og tre rækker** [uafhængig efter 4]
  Beregn glassenes bredde ud fra ledig bredde og højde, og brug tre rækker ved 13 glas eller flere. Lægges før de nye farver, fordi det er planens største risiko.
  *Filer:* `index.html`
  *AK:* 15
  *Verificering:* stillbilleder med 15 glas på 375×667 og 390×844 i begge temaer. Er glassene for små at ramme på iPhone SE, stopper jeg og foreslår en ændring af spec'en. *Udført 16. december: gav 30 px glas, planen blev ændret (se plan.md punkt 5). Resultat: 37 px glas og 76 px trykflade på iPhone SE, 42 px glas på iPhone 15.*

- [x] **6. Sværhedsgrad efter prøve 13** [uafhængig efter 3]
  Test først, så `levelConfig` for 10–12 farver og skjulte lag fra prøve 14.
  *Filer:* `tests/logic.test.js`, `logic.js`
  *AK:* 11, 14, og 1 og 7 for prøve 14–30
  *Verificering:* tabeltest for prøve 1–40 og blandingstest for prøve 1–30 består.

- [x] **7. Tre nye farver** (efter 5 og 6)
  Tilføj lime, hvid og vinrød med navne til skærmlæser.
  *Filer:* `index.html`
  *AK:* 11, 33, 34
  *Verificering:* stillbillede af prøve 22 i lyst og mørkt tema. Farverne kan skelnes fra hinanden og fra skjulte lag. Labels læst fra siden.

- [x] **8. Fortryd begrænset til 5** [uafhængig efter 3]
  Test først, så `undosLeft`, `undo`, `addExtra` og `reset` i `logic.js`.
  *Filer:* `tests/logic.test.js`, `logic.js`
  *AK:* 16–18
  *Verificering:* tests af 5 fortryd, afvist sjette, Forfra og fortryd af ekstra glas består.

- [x] **9. Fortryd i brugerfladen** (efter 4 og 8)
  Knappen viser "Fortryd 3" og er slået fra ved 0. Boksen ved låst stilling viser kun fortryd, når det er muligt.
  *Filer:* `index.html`
  *AK:* 16, 20
  *Verificering:* stillbilleder af knappen ved 5, 1 og 0 fortryd og af boksen ved låst stilling med og uden fortryd tilbage.

- [x] **10. Gammel fremgang konverteres** [uafhængig efter 8]
  Test først, så `migrate`, og brug den ved opstart.
  *Filer:* `tests/logic.test.js`, `logic.js`, `index.html`
  *AK:* 28, 29
  *Verificering:* test af gemt tilstand fra nuværende version giver 5 fortryd, og ødelagte data giver `null`. I testbrowser åbner en gemt tilstand i det gamle format på samme prøve.

## Afslutning

- [x] **11. Samlet tjek og udgivelse**
  Kør alle tests og browsertjek fra planen. Opdatér README med testkommandoen, tæl cacheversionen op i `sw.js`, og push.
  *Filer:* `README.md`, `sw.js`
  *AK:* alle; 30 og 32 testes af dig på iPhone
  *Verificering:* gennemgang af AK 1–34 med den test eller det tjek, der dækker hvert.

## Gennemgang af acceptkriterier (16. december 2026)

Automatiske tests: `node --test`, 22 tests, alle bestået. Browsertjek: testbrowser med styret animationsur, stillbilleder.

| AK | Dækket af |
|---|---|
| 1, 7 | Test: blanding for prøve 1–30 (4 af hver farve, løsbar, intet færdigt glas) |
| 2 | Tests: hældning ved fuld/delvis plads og i tomt glas, `canPour` |
| 3, 4 | Test: `decideTap` (vælg, fravælg, hæld, skift valg, afvis) |
| 5, 6 | Test: `isDone`, `isSolved` |
| 8, 9 | Tests: kun øverste lag synligt, skjult lag afsløres efter hæld |
| 10–14 | Test: `levelConfig` for prøve 1–40 mod tabel fra spec'en |
| 15 | Browser: 15 glas på 375×647 og 393×759, 8 og 11 glas; alle synlige, trykflade 60–100 px |
| 16–18 | Tests: 5 fortryd, sjette afvist, Forfra, fortryd af ekstra glas. Browser: knappen ved 5 og 0 |
| 19 | Tests: stillingen fra skærmbilledet er låst, med ekstra glas ikke, ny prøve ikke |
| 20 | Browser: boksen med og uden fortryd tilbage |
| 21–26 | Browser: billedstribe af hæld fra øverste til nederste række, valg og prop |
| 27 | Browser: med reduceret bevægelse står alt stille lige efter trækket |
| 28, 29 | Tests: `migrate` af ny og gammel gemt tilstand og ødelagte data. Browser: gammelt format åbner på prøve 7 med 5 fortryd |
| 30, 32 | **Manuelt på iPhone** (installation og opdatering) |
| 31 | Browser: genstart uden net efter første åbning |
| 33 | Browser: alle 12 farver og 15 glas i lyst og mørkt tema |
| 34 | Browser: glassenes labels læst fra siden, fx "Glas 3: gul, lime, skjult" |

Afvigelser fra planen: punkt 5 om glassenes størrelse blev ændret 16. december (godkendt). Testkommandoen er `node --test` i stedet for `node --test tests/`.

---

## Ændring 18. december 2026: pusterum

Status: **godkendt** 18. december 2026.

- [x] **12. Tests for pusterum**
  Udvid tabellen for sværhedsgrad med pusterum, og tilføj tests for blanding af pusterum og for gammel gemt tilstand uden `easy`. Testene fejler.
  *Filer:* `tests/logic.test.js`
  *AK:* 29, 35, 36
  *Verificering:* testene kører og fejler af den forventede grund.

- [x] **13. Pusterum i logikken** (efter 12)
  `easy` i `levelConfig`, `newState` og `migrate`.
  *Filer:* `logic.js`
  *AK:* 29, 35, 36
  *Verificering:* alle tests består.

- [x] **14. Mærkaten "Pusterum"** (efter 13)
  *Filer:* `index.html`
  *AK:* 37, 33
  *Verificering:* stillbilleder af prøve 10 og 11 i lyst og mørkt tema og af prøve 20 på iPhone SE.

- [x] **15. Udgivelse**
  Tæl cacheversionen op, kør alle tests, push, og gennemgå AK 35–37.
  *Filer:* `sw.js`, `specs/reagens/tasks.md`
  *AK:* 35–37
  *Verificering:* alle tests består, og gennemgangen står nederst i denne fil.

### Gennemgang af pusterum (18. december 2026)

Automatiske tests: `node --test`, 25 tests, alle bestået.

| AK | Dækket af |
|---|---|
| 35 | Tests: tabellen for prøve 1–40 med pusterum, spec'ens eksempler (prøve 10: 4 farver, prøve 20: 6) og blanding af prøve 5–40 (4 af hver farve, løsbar) |
| 36 | Samme tests: skjulte lag efter AK 13–14 og 2 tomme glas |
| 37 | Browser: mærkaten vises på prøve 10 og 20 og ikke på prøve 11, i lyst og mørkt tema og på iPhone SE |
| 29 | Test: gemt prøve fra før pusterum får ikke mærket |

Ingen afvigelser fra planen.
