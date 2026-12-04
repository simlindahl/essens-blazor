# Reglage och framsteg

- `EssensRange` visar ett inbyggt skjutreglage med etikett, valfri hjälptext och validering i `EditForm`. Anroparen binder ett tal och anger min, max och steg. Tangentbord och pekare uppdaterar värdet direkt, även under dragning.
- `EssensProgress` visar uppmätt framsteg med ett tillgängligt namn. Noll är ett känt värde och ett utelämnat värde betyder att omfattningen är okänd.
- Reglaget följer systemets tangentbordsbeteende. Framstegens slutläge visas direkt. Det okända läget har ett randigt mönster och en korallmarkör som passerar tre gånger. Mönstret ligger kvar efteråt och vid reducerad rörelse. Båda använder temats färger och fungerar med reducerad rörelse.
- I galleriet går det vid 360 px att ändra textstorlek med tangentbordet, se den nya storleken direkt och uppdatera en checklistas indikator i båda riktningarna. En separat indikator visar okända framsteg.
