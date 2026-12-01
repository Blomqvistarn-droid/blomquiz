# Driftsätt en gratis Blomquiz-demo på Render

Render kan köra hela den här Next.js-appen som en Node.js-**webbtjänst** med en publik HTTPS-URL. Gratisplanen kräver inget betalkort och inkluderar 750 gratis instanstimmar per arbetsyta och månad. Tjänsten går i vila efter 15 minuter utan inkommande trafik; den begränsningen är viktig eftersom appen lagrar live-rum i serverminnet. [Renders gränser för gratistjänster](https://render.com/docs/free) · [Översikt över Renders gratisnivå](https://render.com/articles/platforms-with-a-real-free-tier-for-developers-in-2026)


## 1. Förbered repositoriet

1. Använd Node.js 22 lokalt. Projektets `package.json` begär även Node 22 för Render. [Val av Node-version på Render](https://render.com/docs/node-version)
2. Kör `npm ci`, `npm run typecheck` och `npm run build` från projektets rot.
3. Granska `git status --short`. Quiz-JSON-filer i `data/` måste committas eftersom Render driftsätter från Git.
4. Bekräfta att `.env.local`, `.env` och `.quiz-settings.json` inte finns bland de köade ändringarna. Repositoriet ignorerar dem. Håll ditt adminlösenord borta från GitHub.
5. Committa de granskade filerna och pusha grenen du vill driftsätta:

   ```sh
   git add -A
   git diff --cached --stat
   git commit -m "Prepare Blomquiz cloud demo"
   git push origin HEAD
   ```

Om ditt GitHub-repository är publikt är quiz-JSON-filerna också publika. Använd ett privat repository om frågorna ska vara dolda före demon.

## 2. Skapa Render-tjänsten

1. Logga in på [Render-instrumentpanelen](https://dashboard.render.com/) och välj **New** → **Web Service**. Välj inte **Static Site**; den här appen behöver sina API-rutter och en live-server. [Renders guide för Next.js-driftsättning](https://render.com/docs/deploy-nextjs-app)
2. Anslut ditt GitHub-konto, välj det här repositoriet och välj den pushade grenen.
3. Ange ett tjänstnamn som `quizlet-demo`. Välj **Node** som språk, en närliggande tillgänglig region och instanstypen **Free**.
4. Sätt **Build Command** till `npm ci && npm run build`.
5. Sätt **Start Command** till `npm run start -- -H 0.0.0.0 -p 10000`. Renders standardport är 10000 och webbtjänster måste lyssna på `0.0.0.0`. [Renders portregler för webbtjänster](https://render.com/docs/web-services)
6. Lägg till `QUIZ_ADMIN_PASSWORD` med ett långt, unikt värde under **Environment**. Behåll det på serversidan; lägg inte till `NEXT_PUBLIC_` i variabelnamnet. Lämna `QUIZ_JOIN_HOST` och `QUIZ_PUBLIC_ORIGIN` osatta vid första driftsättningen. [Renders miljövariabler](https://render.com/docs/configure-environment-variables)
7. Välj **Create Web Service**. Vänta tills bygget och driftsättningen är klara och öppna sedan den genererade URL:en `https://<service-name>.onrender.com`.

Appen använder den publika adressen i din webbläsare när du skapar ett rum. Den kan också läsa proxyhuvuden och Renders `RENDER_EXTERNAL_URL` som reserv, så QR-koder för quiz och omröstningar bör använda din publika HTTPS-adress utan en hårdkodad domän. [Renders standardmiljövariabler](https://render.com/docs/environment-variables)

## 3. Testa den publika demon

1. Logga in med lösenordet du angav i Render.
2. Bekräfta att quizen **Networks Demo** och **CVPR Demo** visas på Hem.
3. Hosta ett **nytt** quiz och kontrollera att spelarlänken börjar med samma publika ursprung som visas i din webbläsare, följt av `/game/`.
4. Öppna länken från en telefon på **mobildata**. Gå med och skicka ett svar; kontrollera att värdskärmen uppdateras.
5. Skapa en omröstning, kontrollera att dess länk använder samma publika ursprung och `/poll/`, skicka in från telefonen och kontrollera att diagrammet uppdateras.

Om QR-koden har fel domän, sätt `QUIZ_PUBLIC_ORIGIN=https://<service-name>.onrender.com` i Renders avsnitt **Environment** och driftsätt igen. Använd din faktiska domän, inklusive `https://`, utan sökväg. Om inloggningen misslyckas, kontrollera miljövariabeln `QUIZ_ADMIN_PASSWORD` på den körande tjänsten.

## 4. Uppdatera quiz och inställningar

- Redigera JSON-filer under `data/`, committa och pusha till den driftsatta grenen. Render bygger om och driftsätter tjänsten vid pushar från ett anslutet repository. Gör detta mellan livesessioner eftersom en ny driftsättning avslutar rum som lagras i minnet. [Renders driftsättningar av webbtjänster](https://render.com/docs/web-services)
- Quiztidsinställningar som sparas på instrumentpanelen använder den lokala filen `.quiz-settings.json`. Renders gratisfilsystem är temporärt, så de här inställningarna återställs efter omstart, vila eller ny driftsättning. Ställ in dem igen före en demo vid behov. [Renders gränser för gratisfilsystem](https://render.com/docs/free)
- Quiz- och omröstningsrum stängs automatiskt en timme efter skapandet **så länge tjänsten fortsätter köra**.

## Gränser för gratisnivån och andra alternativ

- Render försätter en gratis webbtjänst i vila efter **15 minuter utan inkommande HTTP-förfrågningar eller WebSocket-meddelanden**. Den här appen använder server-sent events, vars heartbeats går **från servern till webbläsaren**. Slutsats för den här appen: de heartbeats ger ingen inkommande trafik, så ett tyst rum kan försvinna före appens gräns på en timme. Nästa nya förfrågan väcker tjänsten, men dess rum i minnet är borta. Render kan också starta om en gratistjänst vid andra tillfällen. [Renders beteende för gratistjänster](https://render.com/docs/free)
- För en demo som måste vara tillgänglig under en hel timmes väntan annonserar [Northflanks Developer Sandbox](https://northflank.com/pricing) två alltid aktiva gratistjänster. [Northflank uppger att ett betalningsmedel krävs](https://northflank.com/docs/v1/application/billing/pricing-on-northflank), även på gratisplanen. Det passar bättre för oavbrutna rum i minnet om det kravet är acceptabelt.
- Vercel kan vara värd för Next.js-frontenden, men den här versionens rumskartor i minnet och långlivade händelseströmmar passar inte dess automatiskt skalade funktioner utan ett delat datalager och en omarbetad realtidsdesign. [Begränsningar för Vercel Functions](https://vercel.com/docs/functions/limitations)

---