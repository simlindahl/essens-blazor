# Formulär med förslag, flerval och typade värden

I galleriets flik Formulär ska en användare kunna fylla i en bokning med fritextförslag, välja flera tillval, ange datum, klockslag och antal samt välja lokala bilagor. Bekräftelsen visar modellens värden. Ett tomt obligatoriskt datum visar ett kopplat valideringsfel.

Komponenterna använder EditForm och samma etikett-, hjälp- och felkoppling som övriga fält. Datum och tid binder till DateOnly? respektive TimeOnly?. Antal binder till en numerisk typ. Autocomplete föreslår värden med en native datalist och tillåter fritext. Multiselect binder valda typade värden som en array och respekterar avstängda alternativ. Filfältet ger värden av typen IBrowserFile till värdappen. Ett nytt filval ersätter det tidigare. Värdappen ansvarar för innehållskontroll, storleksgränser när filer läses och eventuell överföring.

## Användning i EditForm

```razor
<EssensAutocomplete Label="Ort" Suggestions="Orter" @bind-Value="modell.Ort" />
<EssensMultiSelect TValue="int" Label="Tillval" Options="Tillval" @bind-Value="modell.Tillval" />
<EssensDatePicker Label="Datum" @bind-Value="modell.Datum" />
<EssensTimePicker Label="Tid" @bind-Value="modell.Tid" />
<EssensNumberField TValue="int?" Label="Antal" min="1" @bind-Value="modell.Antal" />
<EssensFileUpload Label="Bilagor" Multiple accept=".pdf" @bind-Value="modell.Bilagor" />
```

Skicka alternativ som `IReadOnlyList<EssensSelectOption<TValue>>` till flervalet och en lista av strängar till förslagsfältet. Alla sex komponenter tar en synlig `Label`, valfri `Hint` och extra HTML-attribut som `disabled`. Datum och tid använder webbläsarens lokaliserade väljare. För att läsa en vald fil anropar värdappen `IBrowserFile.OpenReadStream(maxAllowedSize)` med sin storleksgräns.
