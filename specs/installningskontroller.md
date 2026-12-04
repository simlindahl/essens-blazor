# Inställningskontroller

Galleriet visar checkbox, radio och switch i ett gemensamt inställningsformulär. Alla tre använder ESSENS färgroller och behåller sin placering och träffyta vid tillståndsbyte.

| Händelse | Utfall |
|---|---|
| Användaren trycker på checkboxen eller dess etikett | Valet växlar och det nya tillståndet visas direkt. |
| Användaren trycker på switchen med mellanslag eller touch | Tillståndet växlar direkt och indikatorn förflyttas inuti en stilla träffyta. Ett snabbt omval följer det senaste värdet. |
| Användaren går mellan alternativen med piltangenter | Enbart ett alternativ är valt. Det nya alternativet får fokus i den inbyggda radiogruppen. |
| En kontroll är inaktiverad | Mus, touch och tangentbord lämnar värdet som det är. |
| Användaren föredrar reducerad rörelse | Samma tillstånd visas direkt och indikatorn byter läge utan övergång. |
| Användaren skickar inställningsformuläret | Återkopplingen visar de aktuella värdena från checkbox, radio och switch. |
| Användaren rättar det tomma visningsnamnet i mobilpiloten | Feltexten försvinner utan att spara-knappen flyttas. Nästa tryck öppnar dialogen. |

Använd staging för att göra tillstånd och fokus tydliga, timing för omedelbar funktionell respons och slow out för switchindikatorns rörelse. Använd CSS-token `--essens-motion-duration` med ESSENS ordinarie 120 ms och 0 ms vid reducerad rörelse. Native-fältet äger värdet.
