# Återkoppling

| Byggsten | Observerbart exempel |
|---|---|
| EssensDialog | Användaren öppnar en namngiven modal med eget innehåll. Fokus stannar i dialogen. Stäng och Escape återgår till öppnaren. |
| EssensTooltip | En kontroll visar kort hjälptext vid fokus eller hovring. Texten är kopplad med aria-describedby, tål att pekaren flyttas över tipset och kan stängas med Escape. |
| EssensPopover | En namngiven knapp visar en panel med valfritt innehåll. Ett andra tryck, Escape eller ett tryck utanför panelen stänger den. |
| EssensToastQueue | Tre meddelanden som läggs till direkt efter varandra visas i samma ordning. Avfärda visar nästa. När kön töms återgår fokus till angivet element eller till regionen. |

Anropa dialogens `ShowAsync()` och toastköns `EnqueueAsync(message)` från interaktiv Blazor. Ange `ReturnFocusTo` om en särskild kontroll ska få fokus när sista meddelandet avfärdas. Ange text till tooltip och använd dess kontext som `aria-describedby` på den kontroll som tipset beskriver. Tooltipen förutsätter paketets JavaScript-initiering. Lägg länkar eller handlingar i en popover. Den använder webbläsarens popover-API och fungerar vid statisk rendering.

Komponenterna låter värdappen ange alla synliga etiketter. Notiser ligger kvar tills användaren avfärdar dem.
