# ESSENS Blazor

Version 0.1.17 visar ESSENS grundstil med paletten Jet Black, Pärlgrå, White, Coral Glow och Blue Slate, 64 ikoner, knappar, validerade formulärfält, checkboxar, radiogrupper, switchar, reglage, förloppsindikatorer, bokflikar, en bekräftelsedialog och exempel på sökning, navigering, återkoppling och expanderbart innehåll. [Specifikationen](specs/pilot.md) beskriver vad piloten verifierar. Den bredare komponentinventeringen finns i [implementationsplanen](specs/implementationsplan.md).

## Kör galleriet

Kräver .NET 10 SDK enligt `global.json`.

```sh
dotnet run --project examples/Essens.Blazor.Showcase
```

## Bygg paket och kör piloten som konsument

```sh
dotnet pack src/Essens.Blazor -c Release -o artifacts/packages
dotnet restore examples/Essens.Blazor.Pilot --configfile NuGet.pilot.config
dotnet run --project examples/Essens.Blazor.Pilot --no-restore
```

Piloten refererar till `Essens.Blazor` som NuGet-paket. Båda exemplen kör fristående Blazor WebAssembly. Formulär, flikar och dialog körs i webbläsaren.

## Publicerad förhandsvisning

- [Paketets startsida](https://simlindahl.github.io/essens-blazor/)
- [Inställningspiloten](https://simlindahl.github.io/essens-blazor/demo/)
- [Komponentgalleriet](https://simlindahl.github.io/essens-blazor/galleri/)
- [Referenssidorna](https://simlindahl.github.io/essens-blazor/galleri/referenser/lasvy/) med läsvy, inställningar och en sökbar resurslista

GitHub Actions bygger de statiska filerna en gång när en ändring landar på `main`. Publiceringen använder samma filer som webbläsartesterna kör mot. Bygg samma publiceringsyta lokalt med `bash scripts/build-pages.sh /` och servera `artifacts/pages` med en statisk filserver. Standardbasvägen för GitHub Pages är `/essens-blazor/`.

## Kör webbläsartesterna

Bygg publiceringsytan med standardbasvägen, installera testverktygen och kör testerna:

```sh
bash scripts/build-pages.sh
npm ci --prefix tests
npm exec --prefix tests -- playwright install chromium
bash scripts/test-pages.sh
```

En pull request kompilerar galleriet och biblioteket och kontrollerar JavaScript-syntax. På `main` installeras Chromium och GitHub Actions kör samma webbläsartester mot det färdiga bygget. GitHub Pages publicerar bygget när testerna har passerat.

## Prova rörelse

Rörelse i ESSENS återkommer i sidans entré, navigation, kontroller, dialoger, tabeller och återkoppling. Lägg `essens-hero-enter` på en sidrubrik och `essens-hero-follow` på en ingress. Använd `AnimateIncoming` för flikar och ge sorterbara tabeller en stabil `RowKey` så att raderna kan följa med vid sortering. **Rörelse** i galleriet länkar till jämförelser och prototyper. [Rörelseprofilen](specs/rorelse.md) beskriver hur effekterna används på sajten och hur reducerad rörelse fungerar.

## Använd komponenterna

Länka till `_content/Essens.Blazor/essens.css` och appens genererade `.styles.css` i dokumentets huvud. Lägg klassen `essens` på en rot kring bibliotekets innehåll. Välj mörkt tema med `data-theme="dark"`.

```razor
@using Essens.Blazor.Atoms

<EssensButton Primary OnClick="Save">
    <EssensIcon Name="EssensIconName.Save" />
    Spara
</EssensButton>
```

| Komponent | Kontrakt |
|---|---|
| `EssensButton` | Native-knapp med standardtypen `button`. `Primary`, `Disabled` och `OnClick` för synliga tillstånd och handlingar. |
| `EssensIcon` | Typad, lokal SVG. Använd `Label` för betydelsebärande fristående ikoner. Sätt ikonknappens namn på knappen. I interaktiva kontroller följer ikonen kontrollens tillstånd. Ange `Motion="false"` där du vill ha en stilla ikon. |
| `EssensTextField` | Bind `Value` i ett `EditForm`. Fältet kopplar samman etikett, hjälptext och valideringsmeddelanden. |
| `EssensSelect<TValue>` | Bind `Value` till ett typat värde och ange `EssensSelectOption<TValue>` som alternativ. För en platshållare, använd ett tomt startvärde. |
| `EssensTextArea` | Bind text med flera rader. Ange `Rows` för starthöjden. Texten uppdateras medan användaren skriver. |
| `EssensCheckbox` | Bind ett booleskt `Value`. `Label` är klickbar och `Hint` kopplas till kontrollen. |
| `EssensSwitch` | Samma booleska bindning, med växlingens semantik och en indikator som följer rörelseprofilen. |
| `EssensRadioGroup<TValue>` | Bind ett gemensamt `Value` och ange typade `EssensRadioOption<TValue>` som alternativ. Hela gruppen eller enskilda alternativ kan inaktiveras. |
| `EssensRange` | Bind ett `double` inom `Min` och `Max` och ange ett positivt `Step`. Värdet uppdateras medan användaren drar reglaget eller använder tangentbordet. |
| `EssensProgress` | Ge indikatorn en synlig `Label` och ange `Value` mellan 0 och ett positivt `Max`. Utelämna `Value` för ett förlopp med okänd omfattning. |
| `EssensLink`, `EssensDivider`, `EssensBadge` | Länk med `Href`, tematisk avdelare och kompakt textmärke. Använd semantiska rubriker och klasserna `essens-lead` och `essens-caption` för ingress och mindre stödtext. |
| `EssensIconButton` | Ange `Icon`, ett tillgängligt `Label` och `OnClick`. |
| `EssensFieldGroup` | Gruppera relaterade kontroller med `Legend`. `Disabled` inaktiverar hela gruppen. |
| `EssensMorphIcon` | Ange ett `EssensMorphIconState` för sökning, rensning eller sparande. Formen följer tillståndet. Ge tillhörande kontroll en etikett. |
| `EssensSearchField` | Ange `Label` och `SubmitLabel`, bind `Query` och ta emot frågan i `OnSearch`. Rensa tömmer `Query` och kör `OnSearch` med en tom fråga. Placera komponenten utanför andra formulär. |
| `EssensBreadcrumbs` | Ange en etikett och en ordnad lista `EssensBreadcrumbItem`. Det sista objektet är den aktuella sidan. |
| `EssensPagination` | Bind `Page`, ange `PageCount` och ge nav, knappar och sidindikator egna etiketter. |
| `EssensStatusMessage` | Uppdatera `Message` i en befintlig instans för artig status. Sätt `Urgent` när meddelandet kräver omedelbar uppmärksamhet. |
| `EssensEmptyState`, `EssensSkeleton` | Ge tomt läge en titel och valfri stödtext. Använd den dekorativa platshållaren tillsammans med en synlig laddningsstatus där innehåll hämtas. |
| `EssensDisclosure` | Ange sammanfattningen i `Label` och ge panelen innehåll. Fungerar med webbläsarens växling, även vid statisk rendering. |
| `EssensBookTabs` | Ge fliklisten en etikett och en stabilt ordnad lista av `EssensTab`. Vänster/höger, Home och End flyttar fokus och väljer flik. |
| `EssensConfirmDialog` | Öppna med `ShowAsync()` från en interaktiv händelse. Ange rubrik, meddelande och etiketter. `OnConfirmed` körs efter bekräftelse. |
| `EssensSiteHeader`, `EssensSideNav`, `EssensSiteFooter` | Ange varumärke och hemlänk, sidlänkar och aktuell adress samt innehåll för sidfoten. Kan renderas statiskt. |
| `EssensAccordion` | Ange en lista `EssensAccordionItem` med etiketter och innehåll. Webbläsaren öppnar en sektion åt gången utan interaktiv Blazor. |
| `EssensToastRegion` | Uppdatera `Message` i en befintlig instans och hantera `OnDismiss` för att avfärda och vid behov återställa fokus. |
| `EssensCardGrid<TItem>` | Ange `Items` och ett `Card`-fragment för kortinnehållet. |
| `EssensDataTable<TRow>` | Ge tabellen en `Caption`, `Columns` och `Rows`. Hantera `SortChanged` eller bind `Sort` för att visa aktuell sortering. Värden förser tabellen med sorterade och filtrerade rader. Sorteringsknapparna kräver interaktiv Blazor. |
| `EssensReadingLayout`, `EssensOverviewLayout`, `EssensToolLayout` | Ange rubrik och innehåll. Verktygsvyn har även en plats för filter. |

ESSENS `120ms` färgrespons gäller vardagsinteraktioner. Fokus, validering och det funktionella tillståndet uppdateras direkt. Reducerad rörelse ger omedelbara övergångar. De allmänna ikonformerna kommer från Lucide 0.468.0. Space Grotesk används i hela biblioteket. Licenser för Lucide och typsnittet följer med.
