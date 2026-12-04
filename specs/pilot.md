# Komponentgrund och pilot

Första leveransen prövar att en separat Blazor-app kan installera ett versionerat ESSENS-paket och använda dess komponenter och statiska assets. Galleriet visar samma bibliotek via en projektreferens så att komponenter kan utvecklas och granskas lokalt.

## Färgprofil

Blågrått & mandarin kombinerar en ton-i-ton-bas med mandarin som accent. Deep Space Blue och Baby Blue bär primära handlingar, länkar och fokus i respektive tema. Ytorna närmast bakgrunden använder en ljusare porslinston och en härledd kolton. Fel och bekräftelser använder egna statusroller tillsammans med text.

| Roll | Ljust | Mörkt |
|---|---|---|
| Bakgrund | `#F4F4EE` | `#1A1A19` |
| Yta | `#FAFAF6` | `#262E31` |
| Sekundär yta | `#BAC5C6` | `#38474E` |
| Text | `#0A374F` | `#F4F4EE` |
| Primär | `#0A374F` | `#91CDED` |
| Accent | `#FF783F` | `#FF8D59` |

## Publik förhandsvisning

GitHub Pages serverar två fristående Blazor WebAssembly-appar. Paketpiloten öppnas på projektets startsida. Komponentgalleriet finns under `galleri/`. De kan köras från det publicerade statiska innehållet med klientinteraktioner. Inmatade exempelvärden stannar i webbläsaren.

## Acceptansexempel

| När | Då |
|---|---|
| En mobil besökare öppnar både startsidan och `galleri/` direkt | Båda laddar CSS, typsnitt, SVG och Blazor från projektets basväg. Flikar, dialog och formulär går att använda mot en statisk filserver. |
| Piloten återställs från en lokal NuGet-källa | Den bygger utan projektreferens till biblioteket. Space Grotesk är den enda definierade fontfamiljen och kan hämtas lokalt tillsammans med komponentstilarna. |
| Användaren flyttar sig med högerpil från första bokfliken | Nästa flik får fokus och markeras. Endast dess panel är synlig. Home, End och upprepade riktningsbyten följer samma kontrakt. |
| Användaren lämnar ett obligatoriskt fält tomt och sparar | Fältet får ogiltigt tillstånd och ett felmeddelande som är kopplat till fältet. |
| Användaren rättar fältet och trycker på spara en gång | Feltexten kan försvinna utan att knappen flyttas. En native-dialog öppnas på första trycket och får fokus. Escape stänger den och fokus återgår till knappen. Bekräftelse visar status i sidan. |
| Användaren växlar tema i galleriet | Bakgrund, text, primärfärg och accent använder rätt värden. Webbläsartesterna granskar kontrasten för text, knappar och kontrollgränser i båda lägen. |
| Användaren föredrar reducerad rörelse | Kontrollernas färger byts omedelbart. Funktionella tillstånd visas på samma sätt. |
| Två ikoner visas sida vid sida utan och med en egen etikett | Den första döljs för hjälpmedel och den andra får ett tillgängligt namn. |

Rörelseprofilen hämtar ESSENS v2.2:s korta färgrespons och stabila layout. Varje komponent använder samma tillstånd oavsett rörelsepreferens. Ikoner och passivt innehåll är stilla. Bokflikarna bygger på ESSENS Launcher-exemplet och använder aktuella färgroller.
