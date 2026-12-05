# Rörelse i ESSENS Blazor

| Händelse och läge | Respons | Upprepning och reducerad rörelse |
|---|---|---|
| Inställningar bekräftas | Status visas direkt. Galleriet jämför Markör, där en bock ritas i en stilla ring, och Panel, där bekräftelsen flyttas kort till sin slutposition. Inställningssidan använder Markör. | Samma knapp kan spela om jämförelsen. Det senaste valet styr, och slutposen visas direkt vid reducerad rörelse. |
| Användaren byter bokflik | Val, semantik och fokus uppdateras direkt. En valfri 160 ms entré flyttar inkommande innehåll 6 px in till en stilla ram. | Dold panel slutar röra sig. Nytt val visar rätt panel direkt, även vid snabb växling. |
| En text passerar in i läsvyn | En CSS-vytidslinje förflyttar valda stycken 6 px under en begränsad del av inträdet. Textens kontrast bevaras. | Effekten pausas vid stillastående scroll och backar när scrollen går tillbaka. Utan stöd och vid reducerad rörelse visas texten i slutläget. |
| Användaren trycker, validerar eller ändrar sortering | Fokus, feltext, sorteringsstatus och tabellrader uppdateras direkt. Kontroller använder den etablerade färgresponsen och accordionens pil byter pose. | Ingen rörelse behöver bli klar för att ett nytt val ska fungera. |
| Resurser laddas eller en hämtning misslyckas | Status, platshållare och återförsök visas där uppgiften sker. | Funktionellt läge tar över direkt från föregående läge. |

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

## Frimodighet och humor på hela sajten

Rörelselabbet är en plats för att jämföra idéer. Galleriet, piloten och referenssidorna använder nu en gemensam profil i sina riktiga flöden. Sidrubriken landar med en liten bugning och en korallgnista svarar i nästa takt. Ingressen följer. Vid täta interaktioner får rörelsen mindre plats. Bekräftelsen får en stämpel och ett kort jubel, medan den nyfikna kikaren hör hemma i tomma sökresultat. Fel och tangentbordsfokus visas direkt.

| Princip | Tillämpning på sajten |
|---|---|
| Squash and stretch | Knappinnehållet ger efter och kryssrutans visuella form pressas samman. Träffytan står still. |
| Anticipation | Pressresponsen börjar vid tryck. Stämpeln börjar liten inför nedslaget. |
| Staging | Rubrik, gnista och ingress har varsin roll. Resultat, fokus och fel förblir läsbara genom alla övergångar. |
| Straight ahead och pose to pose | Bockens bana ritas successivt. Dialog och rubrik har tydliga poser i början, vid landning och i vila. |
| Follow through och overlapping action | Gnistan svarar efter rubriken, stämpelns streck dröjer kvar en kort stund och tabellraderna landar med en begränsad förskjutning. |
| Slow in och slow out | Sidans entré, dialogen och tabellraderna bromsar in på slutet. Reglaget följer användarens tempo. |
| Arcs | Accordionpilen roterar runt sitt centrum. Stämpeln landar med en liten vridning. |
| Secondary action | Gnistan och stämpelns jubelstreck förstärker rubriken och bekräftelsen. |
| Timing | Knapprespons 120 ms, växlingskontroller 220 ms, flikentré 300 ms och dialog, stämpel och radsortering 420 ms. |
| Exaggeration | Entrén, stämpeln och tomlägets blick är de mest uttrycksfulla gesterna. |
| Solid drawing | Bock, ring, kikare och gnista har tydliga former. Tabellrader behåller innehåll och storlek när de byter plats. |
| Appeal | Korallgnistan, den studsande stämpeln och kikaren återkommer sparsamt för att ge upplevelsen en egen karaktär. |

Tabellen läser radernas synliga position före ett sorteringsklick. När Blazor har lagt dem i ny ordning återanvänds samma DOM-rader via `RowKey` och förflyttas med `transform`. Snabba omval avbryter föregående förlopp. Synlig status är direkt och tangentbordsfokus stannar på sorteringsknappen. Reducerad rörelse ger en stilla presentation och avbryter pågående radrörelse. Dialogen använder webbläsarens modalitet och fokusåtergång.

## Ikonernas interaktionsrörelse

Alla 64 ikoner har en egen rörelse för silhuetten och minst en SVG-del som rör sig självständigt. I galleriet går varje ikon att prova som en riktig knapp. Ikoner i knappar, länkar och andra namngivna kontroller följer kontrollens interaktion. Fristående ikoner behåller sin vanliga semantik. En värd kan välja en stilla ikon med `Motion="false"`.

| Händelse | Visuell respons och avbrott |
|---|---|
| Pekaren går in eller tangentbordsfokus kommer in | Ikonen gör en kort gest som hör till motivet. Fokusmarkeringen visas direkt. |
| Pekaren går ut eller fokus lämnar | Ikonen återgår från den pågående posen med en kort rekyl. |
| Tryck med pekare eller tangent | Silhuetten komprimeras lätt. Den inbyggda träffytan står still. |
| Långtryck efter 480 ms | Ikonens större gest spelas en gång. Att släppa, flytta pekaren eller avbryta avslutar trycket. Långtrycket lägger inte till någon handling i värdapplikationen. |
| Klick eller inbyggd tangentaktivering | Ikonens delar gör sin mest uttrycksfulla gest, till exempel en blinkning, en kläpp som slår eller blad som säras. Vid upprepad aktivering startar rörelsen från det visuella läget. |
| Reducerad rörelse eller inaktiverad kontroll | Ikonen ger ingen onödig rörelse. Kontrollens semantik och funktion är webbplattformens egna. |

Squash och anticipation syns i trycket. Staging gör att kontrollens etikett och fokus bär uppgiften. Pose to pose används för silhuetten medan valda banor ritas längs sin längd. Follow through och överlapp kommer från delarnas korta förskjutning. Ease-out, vridningar och diagonala banor ger slow in/out och arcs. Kläppen, ögat och prickarna får secondary action. Timing skiljer snabb tryckrespons från längre aktivering. Långtryck ger plats för exaggeration. Solid drawing bevarar grundgeometrin och appeal kommer från igenkännbara gester, exempelvis Humors blinkning och Menys tre streck som skuttar åt olika håll.

## Formulärens rytm

| Händelse | Rörelse och funktion |
|---|---|
| Fokus når ett fält | Fokus visas direkt. En korallinje vecklar ut sig under etiketten när användaren skriver eller väljer. Sökrutan och reglaget följer samma rytm. |
| Ett fält blir ogiltigt | Felmarkering och feltext visas direkt. En liten punkt landar bredvid feltexten. Varken texten eller nästa träffyta flyttas av animationen. |
| Ett ändrat fält blir giltigt | En dekorativ bock ritas i en ring. Valideringssemantiken ligger kvar på den inbyggda kontrollen. |
| Användaren väljer eller växlar | Rullistans pil följer öppet läge där det stöds. Radiovalet får ett streck och kryssrutan en kort landning. Reglagets tumme följer pekare eller tangent utan fördröjning. |
| Arbete pågår eller slutförs | Formuläret meddelar pågående arbete. En mätbar process fyller stapeln från tidigare nivå. Okänd omfattning visas med ett mönster och en kort, upprepad korallmarkör. Vid reducerad rörelse visas mönstret direkt. En bekräftelsestämpel tar över när kontrollen lyckas. |
| Inmatningen fortsätter under en kontroll | Ett svar visas bara för den inmatning som kontrollerades. Snabb inmatning och omval kan fortsätta. |
| Reducerad rörelse | Samma fokus, fel, val, värde och bekräftelse visas direkt. |

Rörelserna fördelar de tolv principerna där de hjälper. Fokuslinjen förbereder nästa handling och riktar blicken. Kryss och bock använder kompression, tydliga poser, mjuk inbromsning och kort eftersläpning. Pilen använder en båge. Felpunkten och bockens ritade bana är sekundära handlingar. Stapeln använder timing utan att påstå att något går snabbare än det gör. Reglaget behåller geometri och träffyta. Frimodighet och humor får mest utrymme efter lyckad handling, där stämpeln kan fira utan att störa läsning eller inmatning.

## Laddning och okänd omfattning

Laddningsplatshållaren har en reflex över den fasta ytan. I galleriets exempel följer den kortare raden efter den första. Indikatorn för okänd omfattning har en korallmarkör som passerar genom ett randigt spår. Markören har ingen koppling till en viss procentandel. Båda använder `transform` i tre pass som upphör inom fyra sekunder. Statusen eller det okända förloppet finns kvar efteråt. Galleriet har en knapp per exempel för att spela upp det igen. Reducerad rörelse ger stilla ytor även vid omspelning.

## Tre formskiften i riktiga flöden

| Flöde | Från händelse till form | Vid omval och reducerad rörelse |
|---|---|---|
| Sökning | När sökfältet får text vecklar linsen ut sig till en diagonal och handtaget korsar den. Rensa-knappen tömmer även det tillämpade sökordet och fokus går tillbaka till fältet. | Från den senaste ritade formen till den aktuella. Vid reducerad rörelse byter symbolen form direkt. |
| Sparande | Disketten viker ihop sig till en båge. När sparandet lyckas rätar den ut sig till en bock, som landar med en liten stämpelgest. Den korta bågposen ryms även när en synkron lagring blir klar i samma uppdatering. | Sparresultat, etiketterna och fokus är oberoende av förloppet. Vid reducerad rörelse visas bocken omedelbart. |
| Expandering | Plusets lodräta streck sjunker in i det vågräta. Den inbyggda expanderbara sektionen visar innehållet direkt. | CSS tar den pågående posen som utgångspunkt vid omval. Plus och minus visas utan övergång vid reducerad rörelse. |

Sökning och sparande använder handritade banor med lika många kubiska segment. En gemensam bildruteloop interpolerar de synliga koordinaterna när en symbol byter tillstånd. Den stannar när ingen symbol morphar.
