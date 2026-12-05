# Layout och innehåll

I komponentgalleriet, öppna **Mönster** och därefter **Layout och innehåll**. En utvecklare kan sätta samman en innehållsyta med bibliotekets layout, kort, personbilder, filter och manuell karusell.

| Situation | Förväntat beteende |
|---|---|
| Bredden minskar till 320 px | Behållaren ryms inom föräldern, korten går ned till en kolumn och den horisontella stapeln kan radbryta. |
| En person saknar foto eller bilden kan inte laddas | Avataren visar initialer och förmedlar personens namn till hjälpmedel. |
| En användare aktiverar filterchipet med mellanslag | Filtrets värde, synliga markering och aria-pressed ändras tillsammans. Ett inaktiverat chip behåller sitt värde. |
| Användaren bläddrar i karusellen med tangentbord | Bara aktuell post visas och positionen annonseras. Föregående från första posten visar sista posten. Innehållet står stilla tills användaren bläddrar. |
| Listan blir kortare eller tom | Karusellen visar en giltig post om någon finns. Vid en post behövs inga navigationsknappar. För en tom lista kan värden ange tomläget. |

## API

`EssensContainer` centrerar och begränsar radbredden. `EssensStack` staplar innehåll vertikalt eller horisontellt med `Horizontal`. `EssensGrid` fördelar utrymmet med responsiva kolumner. `EssensCard` ger eget innehåll en panelyta. Alla fyra tar ChildContent och stöder HTML-attribut för egna klasser, CSS-variabler och identifierare. Anpassa exempelvis `--essens-container-max-width`, `--essens-layout-gap` eller `--essens-grid-min-width` nära användningsplatsen.

Ange `Name` och eventuellt `ImageUrl` för `EssensAvatar`. Bind `Selected` till `EssensChip` och ge chipet en etikett. Ge `EssensCarousel<TItem>` en lista, ett innehållsfragment, översatta etiketter och en funktion för positionsbeskrivningen. Karusellen sköter positionen själv. Bind `Index` om värden behöver kunna välja eller läsa aktuell post med nollbaserat index. Karusellens kontroller och chipet kräver interaktiv Blazor.
