# Principper for Reagens

Status: **godkendt** 15. december 2026. Skrevet ud fra spillet, som det var bygget på det tidspunkt.

## Sprog og stack

- Én statisk side (`index.html`) med HTML, CSS og JavaScript direkte i filen. Intet build-trin.
- Glas, væske, stråle og bobler tegnes på et `<canvas>`. Knapperne til glassene er usynlige `<button>`-elementer oven på lærredet, så de kan bruges med tastatur og skærmlæser.
- Animation med GSAP 3.12.5 fra cdnjs.
- Hostes med GitHub Pages fra `main` (rodmappen) som en installerbar webapp: manifest, service worker og ikoner.
- GitHub-repositoriet er den eneste rigtige version. Prøveversionen i Claude opdateres ikke længere.
- Al tekst i spillet er på dansk.

## Kodestil

- Spillogik (blanding, hældning, løsbarhed, låst stilling) holdes adskilt fra tegning og animation, og logikken ændrer aldrig noget på skærmen direkte.
- Tilstanden er ét objekt (`S`), som gemmes efter hvert træk. Det billedlige (glassenes position, vip, skvulp) ligger for sig og kan altid genskabes ud fra tilstanden.
- Kommentarer på dansk, kun hvor koden ikke forklarer sig selv.
- Gemte data skal kunne læses af nye versioner. Ændres formatet, skal gamle data konverteres.

## Teststrategi

- Spillogikken flyttes til sin egen fil og testes automatisk med Node uden ekstra pakker.
- Animation og udseende tjekkes på stillbilleder i en testbrowser med et styret ur, i lyst og mørkt tema.
- Den endelige test er altid på en iPhone.

## Afhængigheder

- Tilladt: GSAP og Google Fonts (Bricolage Grotesque og IBM Plex Mono).
- Forbudt: frameworks, build-værktøjer, statistik og sporing samt alt, der sender spillerens data ud af telefonen.

## Ikke-funktionelle krav

- **Ydelse:** animationerne skal køre flydende på en iPhone. Der tegnes kun, når noget bevæger sig.
- **Offline:** spillet virker uden net efter første åbning, også når GSAP og skrifttyper er gemt lokalt.
- **Opdatering:** en ny version slår igennem ved næste åbning uden geninstallation. Cacheversionen i `sw.js` tælles op ved hver udgivelse.
- **Tema:** lyst og mørkt tema følger telefonens indstilling, og alt skal være læsbart i begge.
- **Tilgængelighed:** hvert glas har en beskrivende label for skærmlæsere, fokus er synligt, og indstillingen "reducer bevægelse" slår animationerne fra.
- **Privatliv:** fremgang gemmes kun lokalt i browseren.
- **Skærm:** tilpasset telefon i portræt, med plads til notch og hjemmelinje.
