# ESSENS Blazor

Version 0.1.6 visar ESSENS grundstil med paletten Blågrått & mandarin, 64 ikoner, knappar, validerade formulärfält, checkboxar, radiogrupper, switchar, reglage, förloppsindikatorer, bokflikar och en native-dialog för bekräftelse. [Specifikationen](specs/pilot.md) beskriver vad piloten verifierar. Den bredare komponentinventeringen finns i [implementationsplanen](specs/implementationsplan.md).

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

- [Inställningspiloten](https://simlindahl.github.io/essens-blazor/)
- [Komponentgalleriet](https://simlindahl.github.io/essens-blazor/galleri/)

GitHub Actions bygger de statiska filerna när en ändring landar på `main`. Bygg samma publiceringsyta lokalt med `bash scripts/build-pages.sh /` och servera `artifacts/pages` med en statisk filserver. Standardbasvägen för GitHub Pages är `/essens-blazor/`.

## Kör webbläsartesterna

Bygg publiceringsytan med standardbasvägen, installera testverktygen och kör testerna:

```sh
bash scripts/build-pages.sh
npm ci --prefix tests
npm exec --prefix tests -- playwright install chromium
bash scripts/test-pages.sh
```

GitHub Actions kör samma tester mot den byggda sajten.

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
| `EssensIcon` | Typad, lokal SVG. Använd `Label` för betydelsebärande fristående ikoner. Sätt ikonknappens namn på knappen. |
| `EssensTextField` | Bind `Value` i ett `EditForm`. Fältet kopplar samman etikett, hjälptext och valideringsmeddelanden. |
| `EssensSelect<TValue>` | Bind `Value` till ett typat värde och ange `EssensSelectOption<TValue>` som alternativ. För en platshållare, använd ett tomt startvärde. |
| `EssensTextArea` | Bind text med flera rader. Ange `Rows` för starthöjden. Texten uppdateras medan användaren skriver. |
| `EssensCheckbox` | Bind ett booleskt `Value`. `Label` är klickbar och `Hint` kopplas till kontrollen. |
| `EssensSwitch` | Samma booleska bindning, med växlingens semantik och en indikator som följer rörelseprofilen. |
| `EssensRadioGroup<TValue>` | Bind ett gemensamt `Value` och ange typade `EssensRadioOption<TValue>` som alternativ. Hela gruppen eller enskilda alternativ kan inaktiveras. |
| `EssensRange` | Bind ett `double` inom `Min` och `Max` och ange ett positivt `Step`. Värdet uppdateras medan användaren drar reglaget eller använder tangentbordet. |
| `EssensProgress` | Ge indikatorn en synlig `Label` och ange `Value` mellan 0 och ett positivt `Max`. Utelämna `Value` för ett förlopp med okänd omfattning. |
| `EssensBookTabs` | Ge fliklisten en etikett och en stabilt ordnad lista av `EssensTab`. Vänster/höger, Home och End flyttar fokus och väljer flik. |
| `EssensConfirmDialog` | Öppna med `ShowAsync()` från en interaktiv händelse. Ange rubrik, meddelande och etiketter. `OnConfirmed` körs efter bekräftelse. |

ESSENS `120ms` färgrespons gäller vardagsinteraktioner. Fokus, validering och det funktionella tillståndet uppdateras direkt. Reducerad rörelse ger omedelbara övergångar. De allmänna ikonformerna kommer från Lucide 0.468.0. Space Grotesk används i hela biblioteket. Licenser för Lucide och typsnittet följer med.
