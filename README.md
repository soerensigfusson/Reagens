# Reagens

Et dansk farvesorteringsspil til telefonen: hæld væsker mellem reagensglas, til hvert glas kun har én farve. Niveauerne bliver sværere, og nogle har skjulte lag.

Appen er én statisk side (`index.html`) med spillogikken i `logic.js` samt manifest og service worker, så den kan føjes til hjemmeskærmen og bruges offline. Animationerne kører på GSAP, som hentes fra cdnjs første gang og derefter gemmes til offline brug. Fremgang gemmes kun lokalt i browseren.

Hostes med GitHub Pages fra `main` (rodmappen).

## Tests

Spillogikken i `logic.js` testes med Nodes indbyggede testmodul, uden pakker:

```
node --test
```

Kør kommandoen i repositoriets rod (Node 22 eller nyere). Testene ligger i `tests/` og henviser til acceptkriterierne i `specs/reagens/spec.md`.

## Specs

Krav, plan og opgaver ligger i `specs/`. Ved hver udgivelse tælles `VERSION` i `sw.js` op, så telefoner henter den nye version.
