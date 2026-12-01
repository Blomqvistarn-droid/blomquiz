# Blomquiz

Håll flerspelarquiz från JSON-filer i `data`, eller skapa en snabb liveomröstning. Deltagare går med via länk eller QR-kod och svarar på sina egna enheter.

Demoförhandsvisning: [https://my-kahoot-quiz-demo.onrender.com/login](https://my-kahoot-quiz-demo.onrender.com/login) \
Lösenord: admin \
Observera: Den här demon är endast till för visning. Använd den inte för att hålla ett quiz inför en riktig publik.

## Installation och körning

Kräver Node.js 20.9+ och npm.

1. Installera beroenden: `npm install`.
2. Skapa en lokal miljöfil: `cp .env.example .env.local`.
3. Sätt `QUIZ_ADMIN_PASSWORD` i `.env.local` till ett långt, privat lösenord. Filen ignoreras av Git.
4. Bygg och starta servern: `npm run build`, sedan `npm run start`.
5. Öppna den utskrivna länken `Visit: http://<ip>:<port>` och logga in.

- Använd `npm run dev` under utveckling. Använd produktionsbygget för värdskap; det använder mindre CPU. Bygg om efter kodändringar.
- Terminalen skriver ut besökslänken och programfel, men döljer vanliga förfrågningsloggar.
- I VS Code kan du Ctrl+klicka på besökslänken för att öppna den i webbläsaren. Den medföljande `.vscode/settings.json` håller även localhost-länkar externa.

## Konfigurera quiz

- Skapa en kategorimapp i `data` och lägg sedan till en `.json`-fil per quiz: `data/<kategori>/<quiz>.json`.
- Varje mapp är en kategori, även tomma mappar. Varje JSON-fil upptäcks automatiskt; ingen sökvägslista eller konfigurationsfil behövs.
- Varje kategori får en återkommande ikon och färggradient baserat på sin position i den sorterade mapplistan.
- Quiz-ID:n följer sökvägen: `<kategori>/<quiz>`.

Varje quizfil behöver:

- `name` (sträng) och en valfri `description` (sträng).
- En icke-tom `questions`-array. Varje fråga har en `body` och 2–4 `choices`.
- Varje svarsalternativ har en `body` och en `is_correct`-boolean. Exakt ett alternativ per fråga måste vara rätt.
- Ordningen på alternativen slumpas en gång för varje värdat rum, så värden och alla spelare ser samma slumpade ordning.

Öppna **Instruktioner** på instrumentpanelen för en kopierbar JSON-mall med två frågor. Uppdatera Hem efter att du lagt till eller ändrat quiz; ingen ombyggnad eller omstart av servern behövs för dataändringar.

## Quizinställningar

- Välj **Inställningar** i adminnavigeringen för att ställa in fördröjningen innan svarsalternativen visas (0–20 sekunder, standard 5) och svarstiden (10–100 sekunder, standard 20).
- Välj **Spara inställningar** för att spara dem i `.quiz-settings.json`. Den här lokala filen ignoreras av Git.
- Ändringar gäller nyligen skapade rum. Ett rum behåller den timing det hade när det skapades.
- Quiz- och omröstningsrum stängs automatiskt en timme efter skapandet. Ett quiz visar ett stängningsmeddelande; en omröstning avslutar röstningen och visar sina resultat.

## Håll ett spel

- Logga in, välj en kategori och ett quiz och välj sedan **Anordna detta quiz**.
- Dela den fyrsiffriga rumskoden, spelarlänken eller QR-koden. Spelare behöver inget adminlösenord.
- **Avbryt quiz** i väntrummet avslutar rummet och ber anslutna spelare skanna en ny QR-kod.
- Visa svar för att se röstfördelningen. **Tillbaka till Hem** efter resultaten stänger rummet och frigör koden.

## Snabbomröstningar

- Välj **Skapa en omröstning** på Hem. Ange en fråga på upp till 500 tecken, välj **Flerval** och lägg till 2–8 alternativ på upp till 200 tecken vardera. Välj **Skapa omröstning** för att öppna en liveomröstning och QR-länk.
- Deltagare väljer ett alternativ och skickar in. Värden ser antalet svar och diagrammet över alternativen uppdateras live.
- **Avsluta omröstningen** stoppar nya röster och visar resultat på deltagarnas skärmar. Därefter kan du välja **Stäng och gå till Hem** eller **Ändra omröstningen** för att använda samma fråga och alternativ som ett nytt utkast.
- En inskickning är tillåten per webbläsare och omröstning. Den anonyma webbläsarcookien fungerar över omröstningar, så att rösta i en omröstning hindrar inte röstning i en annan. Utan deltagarkonton kan rensade cookies eller en annan webbläsare möjliggöra ytterligare en inskickning.
- Omröstningar och svar lagras i serverminnet och går förlorade vid omstart. Resultat från avslutade omröstningar finns kvar i en timme; omröstningar som stängts av värden finns kvar för deltagare i tio minuter.

## Nätverk, säkerhet och sessioner

- Som standard genererar värdskap via localhost spelarlänkar och QR-koder med en IPv4-adress i det lokala nätverket. Spelarna måste vara på samma nätverk och serverporten måste vara nåbar.
- Om den valda adressen är fel kan du redigera spelarlänken i lobbyn eller sätta `QUIZ_JOIN_HOST`, till exempel: `QUIZ_JOIN_HOST=192.168.1.25 npm run start`.
- Vid en publik driftsättning använder quiz- och omröstningslänkar adressen som öppnats i värdens webbläsare, med proxyhuvuden eller leverantörens publika URL som reserv. Sätt `QUIZ_PUBLIC_ORIGIN=https://your-domain.example` endast om du behöver åsidosätta den automatiska identifieringen.
- Använd lokal HTTP endast på ett betrott nätverk. Använd HTTPS om administratören loggar in över ett obetrott nätverk; HTTP krypterar inte lösenordet.
- Adminsessioner varar i sju dagar. Använd **Logga ut** på instrumentpanelen. En omstart efter ett lösenordsbyte gör befintliga sessioner ogiltiga.
- Behåll `QUIZ_ADMIN_PASSWORD` på servern; använd inte prefixet `NEXT_PUBLIC_`.
- Kör en beständig serverinstans. Spel och omröstningar lagras i minnet, så en omstart avslutar dem. Aktiva rum stängs efter en timme även om ingen är ansluten.
- Värdtoken stannar i webbläsaren som skapade rummet; använd den webbläsaren för att vara värd för spelet.

## Molndemo

Demoförhandsvisning: [https://my-kahoot-quiz-demo.onrender.com/login](https://my-kahoot-quiz-demo.onrender.com/login) \
Lösenord: admin \
Observera: Den här demon är endast till för visning. Använd den inte för att hålla ett quiz inför en riktig publik.

## Kontroller

```sh
npm run typecheck
npm run build
npm audit
```

---