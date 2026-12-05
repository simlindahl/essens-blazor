# Knappgrupper och delade knappar

En namngiven knappgrupp samlar relaterade handlingar. Varje knapp behåller sitt tillgängliga namn, sin naturliga tabbordning och sin egen klickhändelse.

En delad knapp erbjuder en primär handling och en separat knapp för alternativ. Enter på den primära knappen kör handlingen en gång. När användaren öppnar alternativen går det att nå dem med Tab, välja ett alternativ med Enter eller stänga med Escape. Ett val stänger listan. Klick utanför stänger också listan. En inaktiverad delad knapp blockerar båda delarna.

Använd `EssensButtonGroup` med `Label` och barnkomponenter. Använd `EssensSplitButton` med `Label`, `OptionsLabel`, `OnClick`, `Options` och `OnOptionSelected`. Varje `EssensButtonOption` har en stabil nyckel och en synlig etikett. Markera enskilda alternativ med `Disabled`. En tom lista gör alternativknappen inaktiv.
