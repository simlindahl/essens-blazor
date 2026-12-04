# Formulärfält

- `EssensSelect<TValue>` binder ett typat värde och visar en lista med etiketter. En platshållare kan visa att inget alternativ ännu är valt. Enskilda alternativ och hela fältet kan inaktiveras.
- `EssensTextArea` binder flerradig text när användaren skriver. Anroparen kan ange antal synliga rader och användaren kan ändra höjden där webbläsaren erbjuder det.
- Textfält, listor och flerradiga fält delar etikett, hjälptext och valideringsmeddelanden. Kontrollen får ett synligt tangentbordsfokus. Feltext meddelas i en artig live-region och en plats för den första felraden reserveras.
- Övergången för kantfärg följer ESSENS rörelsetokens. Valideringsläget uppdateras direkt och reducerad rörelse tar bort övergången.
- I galleriet går det vid 360 px att välja kontaktväg, korrigera fel, skriva två rader och skicka formuläret utan sidoscroll.
