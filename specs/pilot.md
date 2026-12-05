# Komponentgrund och pilot

Första leveransen prövar att en separat Blazor-app kan installera ett versionerat ESSENS-paket och använda dess komponenter och statiska assets. Galleriet visar samma bibliotek via en projektreferens så att komponenter kan utvecklas och granskas lokalt.

## Färgprofil

Paletten utgår från Jet Black, Pärlgrå, White, Coral Glow och Blue Slate. Silver används som stödfärg för dämpad text och hovring i mörkt tema. Coral Glow ger samma accent i båda teman och markerar även tangentbordsfokus i mörkt tema. Statusfärger för fel och bekräftelse kompletteras med text.

| Roll | Ljust | Mörkt |
|---|---|---|
| Bakgrund | White `#FFFFFF` | Jet Black `#2D3142` |
| Yta | `#F5F6F8` | `#363C50` |
| Sekundär yta | Pärlgrå `#E4E2DF` | `#40485E` |
| Text och primär handling | Jet Black `#2D3142` | White `#FFFFFF` |
| Kant på kontroller | Blue Slate `#4F5D75` | `#A4AEC1` |
| Accent | Coral Glow `#EF8354` | Coral Glow `#EF8354` |
| Tangentbordsfokus | Jet Black `#2D3142` | Coral Glow `#EF8354` |

## Publik förhandsvisning

GitHub Pages serverar två fristående Blazor WebAssembly-appar. Projektets startsida presenterar paketet utan att ladda Blazor. Paketpiloten finns under `demo/` och komponentgalleriet under `galleri/`. De kan köras från det publicerade statiska innehållet med klientinteraktioner. Inmatade exempelvärden stannar i webbläsaren.

## Acceptansexempel

| När | Då |
|---|---|
| En mobil besökare öppnar både `demo/` och `galleri/` direkt | Båda laddar CSS, typsnitt, SVG och Blazor från projektets basväg. Flikar, dialog och formulär går att använda mot en statisk filserver. |
| Piloten återställs från en lokal NuGet-källa | Den bygger utan projektreferens till biblioteket. Space Grotesk är den enda definierade fontfamiljen och kan hämtas lokalt tillsammans med komponentstilarna. |
| Användaren flyttar sig med högerpil från första bokfliken | Nästa flik får fokus och markeras. Endast dess panel är synlig. Home, End och upprepade riktningsbyten följer samma kontrakt. |
| Användaren lämnar ett obligatoriskt fält tomt och sparar | Fältet får ogiltigt tillstånd och ett felmeddelande som är kopplat till fältet. |
| Användaren rättar fältet och trycker på spara en gång | Feltexten kan försvinna utan att knappen flyttas. En native-dialog öppnas på första trycket och får fokus. Escape stänger den och fokus återgår till knappen. Bekräftelse visar status i sidan. |
| Användaren växlar tema i galleriet | Bakgrund, text, primärfärg och accent använder rätt värden. Webbläsartesterna granskar kontrasten för text, knappar och kontrollgränser i båda lägen. |
| Användaren föredrar reducerad rörelse | Kontrollernas färger byts omedelbart. Funktionella tillstånd visas på samma sätt. |
| Två ikoner visas sida vid sida utan och med en egen etikett | Den första döljs för hjälpmedel och den andra får ett tillgängligt namn. |

Rörelseprofilen hämtar ESSENS v2.2:s korta färgrespons och stabila layout. Varje komponent använder samma tillstånd oavsett rörelsepreferens. Ikoner och passivt innehåll är stilla. Bokflikarna bygger på ESSENS Launcher-exemplet och använder aktuella färgroller.
