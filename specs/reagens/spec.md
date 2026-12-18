# Spec: Reagens

Status: **godkendt** 15. december 2026. Beskriver hele spillet. Det meste findes allerede. Det nye er markeret **(nyt)**.

Ændring 18. december 2026: pusterum (AK 35–37 og en tilføjelse i AK 10 og 11), **godkendt** samme dag.

## Formål

Et roligt farvesorteringsspil til telefonen for mig og min familie. Det skal føles levende og poleret som de store spil i App Store, men uden reklamer, køb, konti eller sporing. Det spilles som en app fra hjemmeskærmen og virker også uden net.

## Brugerhistorier

1. Som spiller vil jeg hælde væske mellem glas, så jeg kan samle hver farve i sit eget glas.
2. Som spiller vil jeg se tydeligt, hvad der sker, når jeg vælger og hælder, så spillet føles som at håndtere rigtige glas.
3. Som spiller vil jeg have nye prøver, der bliver ved med at blive sværere, så spillet ikke bliver ensformigt.
4. Som spiller vil jeg have lidt hjælp, når jeg sidder fast, uden at spillet bliver for let.
5. Som spiller vil jeg få besked, når der ikke er en vej videre, så jeg ikke bliver ved med at prøve forgæves.
6. Som spiller vil jeg kunne lukke appen og fortsætte, hvor jeg slap.
7. Som familiemedlem vil jeg installere spillet på hjemmeskærmen og få nye versioner uden at geninstallere.

## Acceptkriterier

### Regler

1. Hvert glas rummer 4 lag. Hver farve findes præcis 4 gange i en prøve.
2. **Givet** et valgt glas, **når** jeg trykker på et andet glas, der er tomt eller har samme farve øverst og plads, **så** hældes alle sammenhængende lag af den øverste farve over, så langt der er plads.
3. **Givet** et valgt glas, **når** jeg trykker på et glas, man ikke kan hælde i, **så** sker der intet træk. Kan det andet glas selv vælges, bliver det valgt i stedet. Ellers ryster det.
4. Et tomt eller færdigt glas kan ikke vælges. Det ryster, når man trykker på det.
5. Et glas er færdigt, når det har 4 lag i samme farve. Det får en prop.
6. Prøven er løst, når alle glas er tomme eller færdige. Så vises antal træk og en knap til næste prøve.
7. Hver ny prøve er blandet tilfældigt, kan altid løses, og intet glas er færdigt fra start.

### Skjulte lag

8. På prøver med skjulte lag er alle lag undtagen det øverste i hvert glas skjult og vist med "?".
9. **Når** et skjult lag kommer til at ligge øverst, **så** fader dets farve frem.

### Sværhedsgrad

10. Prøve 1 har 3 farver. Der kommer én farve mere for hver 2 prøver, til prøve 13 har 9 farver (som nu). Gælder ikke pusterum (AK 35).
11. **(nyt)** Efter prøve 13 kommer der én farve mere for hver 3 prøver: 10 farver fra prøve 16, 11 fra prøve 19 og 12 fra prøve 22. Højere bliver det ikke. Gælder ikke pusterum (AK 35).
12. Der er altid 2 tomme glas ud over farvernes glas, før ekstra glas.
13. Prøve 5, 7, 9, 11 og 13 har skjulte lag (som nu).
14. **(nyt)** Fra prøve 14 til 21 har 2 ud af 3 prøver skjulte lag. Fra prøve 22 har alle prøver skjulte lag.
15. **(nyt)** Alle glas kan ses på en iPhone i portræt uden at scrolle, også med 12 farver og ekstra glas.

### Pusterum **(nyt 18. december)**

35. Hver 5. prøve (5, 10, 15, 20 …) er et pusterum. Den har halvt så mange farver som en almindelig prøve med samme nummer ville have efter AK 10–11, rundet op, dog mindst 3. Eksempler: prøve 10 har 4 farver i stedet for 7, prøve 20 har 6 i stedet for 11.
36. Et pusterum har skjulte lag efter de almindelige regler (AK 13–14) og 2 tomme glas som alle andre prøver.
37. Et pusterum er mærket "Pusterum" ved prøvenummeret, så længe prøven spilles.

### Hjælp

16. **(nyt)** Man har 5 fortryd pr. prøve. Knappen viser, hvor mange der er tilbage, og kan ikke bruges, når de er brugt op.
17. **(nyt)** "Forfra" sætter prøven tilbage til start og giver 5 fortryd igen. Antal træk nulstilles.
18. Man kan tilføje ét tomt ekstra glas pr. prøve. At fortryde det ekstra glas bruger ét fortryd.

### Låst stilling

19. **Når** intet træk eller ingen række af træk kan afsløre et skjult lag eller løse prøven, **så** stopper spillet. Glassene kan ikke vælges, og en boks siger "Ingen flere træk".
20. Boksen tilbyder: ekstra glas (hvis det ikke er brugt), fortryd sidste træk (hvis der er fortryd tilbage og et træk at fortryde) og start forfra.

### Animation

21. Et valgt glas løfter sig blødt med et lille overskud. Fravalg sætter det ned igen.
22. Ved et træk flyver glasset hen over målet, vipper og hælder i en stråle. Flyvning, vip, hældning og hjemtur glider over i hinanden uden stop.
23. Væskens overflade forbliver vandret, når glasset vipper, og skvulper, når glasset sætter i gang eller lander.
24. Lysrefleksen på glasset følger et fast lys, når glasset vipper.
25. **Givet** at væsken er hældt over, **når** glasset er på vej hjem, **så** kan jeg vælge og hælde med andre glas.
26. Proppen falder i, når et glas bliver færdigt, og animerer kun den ene gang.
27. Med "reducer bevægelse" slået til sker alle ændringer uden animation.

### App og data

28. Fremgang (prøve, glas, træk, fortryd tilbage og ekstra glas) gemmes efter hvert træk og er der igen, når appen åbnes.
29. **(nyt)** Gemt fremgang fra den nuværende version kan indlæses af den nye. Mangler oplysningen om fortryd, starter man med 5.
30. Spillet kan føjes til hjemmeskærmen fra Safari og åbner i fuld skærm uden adresselinje.
31. Efter første åbning med net virker spillet helt uden net.
32. En ny version vises senest ved anden åbning efter udgivelsen, uden geninstallation.
33. Lyst og mørkt tema følger telefonens indstilling, og al tekst og alle glas er tydelige i begge.
34. Hvert glas kan læses af en skærmlæser med nummer og farver fra top til bund, og skjulte lag læses som "skjult".

## Uden for scope

- Mønter, køb, reklamer, belønninger og daglige udfordringer
- Konti, sync mellem enheder og ranglister
- Lyd og vibration
- Låste eller tildækkede glas som i Magic Sort
- Tips eller automatisk løsning
- Andre sprog end dansk
- Tablet- og desktoplayout ud over at det virker

## Åbne spørgsmål

Ingen.
