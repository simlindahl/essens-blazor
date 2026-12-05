# Menyer, sidopanel och stegindikator

| När | Då |
|---|---|
| Användaren öppnar en åtgärdsmeny med knappen | Den första tillgängliga åtgärden får fokus. Pilar, Home och End flyttar fokus och Enter utför vald åtgärd en gång. |
| Användaren högerklickar på menykomponentens innehåll eller använder Shift+F10 | Samma meny öppnas vid pekaren eller det fokuserade innehållet. En synlig knapp ger samma åtkomst på pekskärm. |
| Användaren trycker Escape i menyn eller sidopanelen | Ytan stängs och fokus återgår till utlösaren. |
| Användaren öppnar sidopanelen | Panelen är en namngiven modal dialog. Bakgrunden är inaktiv och en synlig stängknapp finns. |
| Värden ändrar aktuellt steg | Den ordnade listan visar aktuell position visuellt och med aria-current="step". Steg med angiven adress kan följas som vanliga länkar. |

## Användning

`EssensActionMenu` tar en synlig `Label`, en lista av `EssensMenuAction` och en `OnSelect` som tar emot vald åtgärds id. För en kontextmeny placeras målinnehållet i `ContextContent`. Håll id:n unika och stabila vid uppdateringar.

`EssensDrawer` tar `OpenLabel`, `Title`, `CloseLabel` och valfritt innehåll. Dialogen öppnas från den inbyggda knappen.

`EssensStepper` tar `Label`, `Steps` och ett ettbaserat `CurrentStep`. Utanför listans intervall markeras inget steg. Varje `EssensStep` har en etikett och en valfri adress.

Prova komponenterna i galleriet under **Mönster → Navigering**.
