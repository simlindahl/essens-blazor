# ESSENS Blazor · Implementationsplan

## Mål och första leverans

Bygg ett återanvändbart Blazor-bibliotek för vanliga webbapplikationer under ESSENS. Första stabila leveransen omfattar design tokens, grundkontroller, sammansatta interaktioner, dokumenterade sidmallar, en egen ikonuppsättning och ett körbart komponentgalleri. En pilotapp ska använda biblioteket i riktiga flöden före 1.0.

**Första vertikala leverans** — en pilotsida med navigering, bokflikar, ett formulär med validering och en bekräftelsedialog. Samma sida visar ikonhantering, funktionell återkoppling och reducerad rörelse. Den prövar helheten tidigt och blir ett referensexempel för nästa komponentfamilj.

## 1. Identitet och rörelse

Använd **ESSENS visuell identitet v2.2, Frimodig klarhet**, som grund för typografi, rytm och komponentform. Blazor-biblioteket använder **Jet Black, Pärlgrå, White, Coral Glow och Blue Slate**. Jet Black bär primära handlingar och länkar i ljust tema. White fyller samma roll i mörkt tema. Coral Glow används som accent i båda teman och som fokusfärg i mörkt tema. Pärlgrå används på sekundära ytor i ljust tema. Använd Space Grotesk genomgående för rubriker, brödtext, kontroller och ordmärke. Bevara avståndsskalan, de två radierna på 3 och 6 px, synligt fokus och kontrollernas träffytor. Ljust läge är standard. Använd färgprofilens mörka motsvarigheter när en värdapp erbjuder mörkt läge. Leverera Space Grotesk lokalt som WOFF2 med licens och generisk sans-serif-fallback.

- **Design tokens.** Separera palettvärden från betydelsebärande roller som `--essens-action`, `--essens-focus` och `--essens-control-border`. Låt komponenter använda rollerna. Exponera godkända temaöverlagringar via CSS custom properties.
- **Rörelseprofil.** Börja med identitetens cirka 120 ms `ease-out` för kontrollernas färgbyten. Fokus, text, tillstånd, layout och sidinnehåll kan uppdateras direkt. Behåll stilla text och stabila träffytor. Vid reducerad rörelse är övergångar omedelbara. Bokflikarnas form och fasta ram hämtas från ESSENS Launcher-exemplet. Färgen mappas till ESSENS aktuella roller. Ett inkommande innehållsreveal eller en animerad dialog kan prövas som en uttryckligen vald produktvariant. Standardprofilen håller innehållet stilla.
- **Skillen `ui-motion`.** Ordna varje komponent kring händelse → tillstånd → respons. Välj relevanta animationsprinciper och dokumentera teknik, avbrott och reducerad rörelse i galleriet. Även statiska komponenter får ett beskrivet beteende. För en rubrik kan staging uppnås med placering och hierarki. För en input kan timing innebära att fokus visas omedelbart.
- **Teknik.** Använd native HTML och CSS-transitions för kontroller. Använd inline-SVG för ikonens form och separata delar där det behövs. Använd fokuserade JavaScript-moduler för webbläsarens livscykel eller avbrott. En produktvariant med scroll-reveal kan använda `animation-timeline: view()`, synlig grundstil och reducerad rörelse. Canvas hör hemma i ritintensiva scener när en pilot behöver det.

| Komponent | Händelse och tillstånd | ESSENS-respons | Principer |
|---|---|---|---|
| Knapp | Tryck eller tangentaktivering → nedtryckt/utförd | Färgen svarar. Träffytan står still och handlingen börjar direkt. | Timing, staging |
| Bokflikar | Val med pekare eller tangentbord → annan flik | Markör, innehåll och semantik uppdateras. Upprepat val följer det senaste tillståndet. | Staging, solid drawing |
| Formulärfält | Valideringsfel → ogiltigt | Feltext och koppling till fältet visas direkt. | Timing, staging |
| Dialog | Öppna, avbryt eller bekräfta | Native-dialogens modalitet och fokus styr flödet. Fokus återgår till utlösaren när det är tillämpligt. | Staging, pose to pose |
| Pil i expanderbar kontroll | Växla → öppet/stängt | Tydlig ändring av pilens slutpose och `aria-expanded`. Panelens tillstånd går att uppfatta via semantik och innehåll. | Pose to pose, solid drawing |

## 2. Struktur enligt Atomic Design

Använd nivåerna samtidigt. Börja från riktiga sidor för att upptäcka atomer och molekyler som faktiskt återkommer. Tokens ligger under nivåerna som gemensam grund.

| Nivå | Ansvar | Inventering för första stabila leveransen |
|---|---|---|
| **Atomer** | Grundform och enkel semantik | Knapp, länk, ikon, typografi, avdelare, badge, checkbox, radio, switch, textinmatning, textarea, select, range, progress. |
| **Molekyler** | Sammansättning för en tydlig interaktion | Ikonknapp, formulärfält med etikett/hjälp/fel, fältgrupp, sökfält, breadcrumb, paginering, statusmeddelande, tomt läge, skeleton, expanderbar sektion. |
| **Organismer** | Självständigt område eller samordnad widget | Site header, sidonavigering, footer, bokflikar, accordiongrupp, dialog, toastregion, kortgrid, datatabell med sorteringskontroller och externa filter. |
| **Mallar** | Sidstruktur och innehållsplatser | Läsvy, översikt och verktygsvy med formulär eller lista/detalj. |
| **Sidor** | Realistiskt innehåll, data och interaktioner i mallarna | En redaktionell ESSENS-sida, ett inställningsflöde och en sökbar listvy. Körs i galleriet och används vid integration och visuella kontroller. |

Atomer känner varken till användningsfallet eller appens datalager. Organismer tar data och callbacks från värdappen. För datatabellen är tabellsemantik, sorteringsstatus och validerade tangentbordsflöden centrala. Bedöm virtualisering, avancerad grid, anpassad combobox, datumväljare och diagramsamling i pilotens faktiska behov.

## 3. Ikonbibliotek

Föreslagen första uppsättning är **60 vanliga UI-ikoner plus ESSENS fyra principsymboler**. Använd ett granskat, versionslåst urval från Lucide för de allmänna formerna. Bevara licensnotiser enligt den valda versionen. Rita Minimalism, Pareto, Frimodighet och Humor enligt ESSENS identitet. Använd identitetens navigationspil där den specifikt föreskrivs.

| Grupp | Ikoner |
|---|---|
| Navigering (12) | Home, Menu, X, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ExternalLink |
| Åtgärder (12) | Plus, Minus, Pencil, Trash2, Copy, Clipboard, Save, Download, Upload, Undo2, Redo2, RefreshCw |
| Status (10) | Check, CircleCheck, Info, TriangleAlert, CircleX, CircleHelp, LoaderCircle, Clock, Eye, EyeOff |
| Sökning och data (10) | Search, ListFilter, ArrowUpDown, List, LayoutGrid, Table2, ChartBar, File, FileText, Folder |
| Konto och säkerhet (8) | User, Users, Settings, LogIn, LogOut, Lock, LockOpen, ShieldCheck |
| Innehåll (8) | Calendar, Mail, MessageSquare, Bell, Link, Image, Paperclip, Ellipsis |

Använd `viewBox="0 0 24 24"`, `currentColor`, ESSENS linjemått och jämför optisk vikt i faktiska storlekar. Erbjud ett typat API som `<EssensIcon Name="EssensIconName.Search" />`. Dekorativ ikon är standard i kontroller som redan har en etikett. Ge ikonknappen sitt tillgängliga namn på själva knappen. En fristående betydelsebärande ikon får ett eget namn. Rendera den efterfrågade SVG:n lokalt. Behåll separata SVG-delar för ett fåtal tillståndsikoner som pil, meny och bock. Kontrollera alla ikoner i normal och kompakt storlek samt i båda profilerade temana.

## 4. Blazor-arkitektur

- **Ett Razor Class Library**, preliminärt `Essens.Blazor`, med `Atoms/`, `Molecules/`, `Organisms/`, `Templates/` och gemensamma design tokens. `Essens.Blazor.Showcase` innehåller galleriet och referenssidorna. Paketera typer och statiska assets tillsammans för den första versionen.
- **Föreslaget mål `net10.0` LTS.** Bekräfta det mot pilotprojektets faktiska SDK och render mode före start. Håll render mode i värdappen. Dokumentera vilka komponenter som fungerar vid statisk SSR och vilka som kräver interaktiv rendering. Verifiera den valda interaktiva värden först och utöka den annonserade kompatibiliteten med verifierade värdar.
- **Liten publik yta.** Bygg på Razor-parametrar, `RenderFragment` och `EventCallback`. Återanvänd `EditForm`, `EditContext` och Blazors inputkontrakt. Sätt säkra standardvärden för exempelvis knapptyp och dekorativa ikoner. Låt bibliotekets komponenter fungera med värdappens språk och valideringsmeddelanden.
- **Stil och livscykel.** Lägg tokens, teman och typsnitt i statiska webbresurser, komponentstilar i `.razor.css` och vid behov browserberoende kod i `.razor.js`. Städa per instans. Dokumentera eventuella initieringskrav. Leverera en installationssida som visar hur paket, assets och render mode kopplas in.

## 5. Leveransordning

| Etapp | Leverans | Verifierbart utfall |
|---|---|---|
| **0 · Spec och pilot** | Fastställ kodägare, målrepo, pilot, distributionsväg och identitetens källrevision. Skriv komponentinventering och acceptansexempel i projektets OKF. | Piloten har överenskomna flöden och varje etapp har ett konkret acceptansexempel. |
| **1 · Grund och vertikal slice** | Skapa RCL, galleri, tema, typografi och de delar som pilotsidan behöver. Leverera första ikonurvalet samt bokflikar, validerat fält och dialog. | En konsumentapp kan installera det packade biblioteket och köra hela flödet med mus, tangentbord och reducerad rörelse. |
| **2 · Kontroller och ikonuppsättning** | Bygg ut atomer, molekyler, tillämpliga tillstånd och samtliga 64 ikoner. Lägg till API- och användningsexempel i galleriet. | Samtliga ikoner kan renderas. Kontroller fungerar i relevanta tillstånd och `EditForm` förmedlar värde, fel och hjälptext på rätt sätt. |
| **3 · Organismer, mallar och sidor** | Bygg resterande navigering, återkoppling, paneler, listflöde och mallar. Visa realistiska tomma, laddande och felande lägen där de hör hemma. | De tre referenssidorna sätter ihop komponenterna utan appspecifikt beroende i biblioteket. |
| **4 · Rörelse** | Granska referensflödena mot de tolv animationsprinciperna. Prova interaktionsrespons, övergångar i layout och text, scroll och separata SVG-delar där de hjälper användaren. Dokumentera händelse, tillstånd, avbrott och teknikval för valda behandlingar. | Jämför rörelseförslag i galleriet. Verifiera reducerad rörelse, tangentbord, snabb upprepad input och prestanda på mobil. |
| **5 · Pilot och 1.0** | Integrera i den valda pilotappen, granska API och dokumentation och packa releasekandidaten. | En oberoende konsument bygger mot paketet. Verifiera statiska assets, tema, fokus och verkliga användarflöden. Publicera till överenskommen kanal efter godkännande. |

Etapp 2 samlar grundkontroller, samtliga 64 ikoner och de återstående molekylerna i version 0.1.7. Galleriet visar [sökning, navigering, återkoppling och expanderbart innehåll](gallerimonster.md) under Mönster.

Etapp 3 levererar organismer och mallar i version 0.1.9. [Referenssidorna](referenssidor.md) prövar navigering, innehåll, inställningar och tabellflöden.

Etapp 4 levererar [rörelseprofil, jämförelse och scrollrespons](rorelse.md). Version 0.1.11 tillämpar profilen i galleriet, piloten och referenssidorna.

Följ **SDD → TDD → PR → CI → CD** per avgränsad förändring. Skriv det observerbara acceptansexemplet först. Låt komponenttester täcka semantik och tillstånd och använd webbläsartester för faktiskt fokus, tangentbord och rendering. Lägg resultat och beslut i projektets befintliga ägare för OKF, PR och CI.

## 6. Acceptans för stabil leverans

- **Beteende.** När användaren byter flik flera gånger i följd matchar panel, fokus och `aria-selected` valt läge. När en dialog stängs med Escape återgår fokus dit den öppnades i tillämpliga fall. Valideringsfel visas direkt och är kopplade till berörda fält.
- **Tillgänglighet.** Använd WCAG 2.2 AA som mål och WAI-ARIA APG för komplexa interaktioner. Kontrollera kontrast i båda levererade teman, 320 CSS-px, textförstoring, forced colors, tangentbord och en skärmläsare i pilotflödet. Prova reducerad rörelse separat och använd automatiska kontroller som stöd för den manuella granskningen.
- **Prestanda.** Inga kontinuerliga animationer eller ritloopar krävs i grundkomponenterna. Mät script- och assetkostnad i den packade pilotintegrationen. Profilera tät interaktion, längre listor och större övergångar på en representativ målplattform. Använd projektets trösklar där de finns.
- **Användbarhet för utvecklare.** Varje publik komponent visar syfte, minimal användning, parametrar, tillstånd, tillgänglighetsbeteende och eventuellt krav på interaktiv rendering. Samtliga komponenter och ikoner i den beslutade 1.0-inventeringen går att hitta i galleriet.

## Beslut vid implementationens start

Fastställ **repo och ägare**, **första konsumerande app och render mode** samt **paketets distributionskanal**. Biblioteket ägs i repot `simlindahl/essens-blazor`. GitHub Pages levererar pilot och galleri. En separat gemensam NuGet-kanal beslutas när fler appar behöver paketet.

## Referenser

- ESSENS – visuell identitet och upplevelse v2.2, med projektets [färgprofil i pilotspecifikationen](pilot.md#färgprofil).
- Dev Workflow med `ui-motion` och `frontend-blazor`.
- [Brad Frost – Atomic Design Methodology](https://atomicdesign.bradfrost.com/chapter-2/)
- [Microsoft Learn – Razor Class Libraries](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/class-libraries?view=aspnetcore-10.0) och [Blazor render modes](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/render-modes?view=aspnetcore-10.0)
- [Microsoft – .NET Support Policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)
- [W3C – WCAG 2.2](https://www.w3.org/TR/WCAG22/) och [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- [Lucide – licens](https://lucide.dev/license)
