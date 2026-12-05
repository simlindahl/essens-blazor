# Datavyer

När en användare väljer resurser, redigerar en cell och filtrerar om listan ska markeringen följa resursens stabila nyckel. Värdappen tillhandahåller raderna i visningsordning och äger valda nycklar och redigerade värden. Den väljer redigerare per kolumn, till exempel ett textfält eller ett typat val. En gruppetikett delar upp raderna efter en funktion som appen tillhandahåller. Vid virtualisering ska nästa uppsättning rader bli tillgänglig genom att rulla i den namngivna tabellregionen. Använd jämnhöga rader och ange deras höjd för virtualisering.

En hierarkisk lista ska kunna öppnas med tangentbordet i flera nivåer. Värdappen anger noder, barn och innehåll. Förändrad ordning inom en gren ska bevara expanderade noder med stabil nyckel.

Ett stapeldiagram jämför namngivna, ändliga och icke-negativa värden. Skalan börjar vid noll. Det största värdet fyller bredden och en serie med enbart nollor får tomma staplar. Etiketter och exakta värden är läsbara utan färg eller grafik. Galleriet visar alla tre komponenterna tillsammans i en resursöversikt.

## Använd komponenterna

Importera `Essens.Blazor.Organisms`. `EssensDataGrid<TRow,TKey>` tar `Rows`, `RowKey`, `Columns`, en synlig `Caption`, `SelectionLabel` för markeringskolumnen och `SelectRowLabel` för varje kryssruta. Bind `SelectedKeys` till ett `IReadOnlySet<TKey>`. Använd unika, beständiga nycklar med typens vanliga likhetsjämförelse. För en redigerbar cell tar `EssensGridColumn<TRow>.Cell` ett `RenderFragment<TRow>`. Värdappen hanterar validering och lagring via sin redigerare. Använd `GroupBy` för grupperingsetiketten och `VirtualizeRows` för att rendera ett fönster av en lokal radlista. Högsta synliga höjd kan sättas med CSS-variabeln `--essens-grid-height`.

`EssensTreeView<TNode>` tar `Nodes`, `NodeKey`, `NodeLabel` och `Children`. Ge varje syskon en stabil unik nyckel. Grenarna använder HTML-elementen `details` och `summary` med webbläsarens Tab-, Enter- och mellanslagsbeteende.

`EssensBarChart` tar en `Caption` och en ordnad serie `EssensChartValue(Label, Value)`. Diagrammet använder värdappens aktuella kultur för talformat.

[Körbart exempel i galleriet](../examples/Essens.Blazor.Showcase/Components/Pages/GalleryData.razor).
