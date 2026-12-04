# Rörelse i ESSENS Blazor

| Händelse och läge | Respons | Upprepning och reducerad rörelse |
|---|---|---|
| Inställningar bekräftas | Status visas direkt. Galleriet jämför Markör, där en bock ritas i en stilla ring, och Panel, där bekräftelsen flyttas kort till sin slutposition. Inställningssidan använder Markör. | Samma knapp kan spela om jämförelsen. Det senaste valet styr, och slutposen visas direkt vid reducerad rörelse. |
| Användaren byter bokflik | Val, semantik och fokus uppdateras direkt. En valfri 160 ms entré flyttar inkommande innehåll 6 px in till en stilla ram. | Dold panel slutar röra sig. Nytt val visar rätt panel direkt, även vid snabb växling. |
| En text passerar in i läsvyn | En CSS-vytidslinje förflyttar valda stycken 6 px under en begränsad del av inträdet. Textens kontrast bevaras. | Effekten pausas vid stillastående scroll och backar när scrollen går tillbaka. Utan stöd och vid reducerad rörelse visas texten i slutläget. |
| Användaren trycker, validerar eller ändrar sortering | Fokus, feltext, sorteringsstatus och tabellrader uppdateras direkt. Kontroller använder den etablerade färgresponsen och accordionens pil byter pose. | Ingen rörelse behöver bli klar för att ett nytt val ska fungera. |
| Resurser laddas eller en hämtning misslyckas | Status, stilla platshållare och återförsök visas där uppgiften sker. | Funktionellt läge tar över direkt från föregående läge. |

## De tolv principerna

| Princip | Val i ESSENS |
|---|---|
| Squash and stretch | Kontrollernas storlek och träffytor hålls stabila vid täta tryck. |
| Anticipation | Tryckfärgen svarar före resultatet när arbete pågår. |
| Staging | Bekräftelsen förstärker sparflödet, och en läsrubrik kommer före de stycken som får scrollrespons. |
| Straight ahead och pose to pose | Fasta start- och slutposer används för panel, bock och accordionpil. |
| Follow through och overlapping action | Den visuella bekräftelsen får avsluta rörelsen efter att funktionell status redan är satt. |
| Slow in och slow out | Korta ease-out-förlopp landar mjukt. Scrollprogressen följer användarens tempo. |
| Arcs | Accordionpilen roterar runt sitt centrum. Tabellens pilar visar riktning direkt. |
| Secondary action | Bocken stöder statusmeddelandet. Ringen ligger still. |
| Timing | Färgrespons 120 ms, opt-in-entré och bock 160 ms, funktionell status omedelbart. |
| Exaggeration | Panelvarianten gör förflyttningen tydligare. Informationsrika tabeller behåller direkt växling. |
| Solid drawing | Inline-SVG behåller ringens geometri och bockens slutpose. Layoutens baslinjer ligger kvar. |
| Appeal | Återkommande former, korta förlopp och Coral Glow ger en konsekvent visuell ton. |

## Teknik och verifiering

Återanvänd bibliotekets rörelsetokens. CSS sköter förflyttning och scroll. Bara bockens SVG-bana ritas om, i en 24 px ikon. Text och status har full synlighet. Blazor styr interaktioner och funktionellt tillstånd. Effekterna saknar JS-loopar och eftersläpande callbacks.

Webbläsartester provar jämförelsen, fokus, snabb växling, sista synliga flik, scroll framåt och tillbaka samt att effekterna upphör när rörelsepreferensen ändras.

Ett stickprov i Chromium med 360 × 800 px och fyrfaldig CPU-strypning använde åtta snabba omspelningar per variant. Markörens 95:e percentil för bildintervall var 33,3 ms och panelens 16,7 ms. Ingen variant flyttade sparknappen eller hade bildintervall över 50 ms i stickprovet. Mätningen gjordes i emulator.

- [MDN – CSS-tidslinjer och intervall](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timeline_range_names)
- [MDN – SVG pathLength](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pathLength)

## Rörelselabb

Rörelselabbet visar tre uttrycksfullare behandlingar. Ett SVG-märkt lock viks upp i perspektiv. En pappersplansikon förbereder sin färd, följer en båge och lämnar över till en bock. Samma kort förflyttas mellan lista och rutnät. Effekterna drivs av Web Animations API med funktionsläget satt direkt. Vid snabb växling läser locket och korten den aktuella visuella positionen före omstart. Reducerad rörelse ger direkt respons även om preferensen ändras mitt i en effekt.
