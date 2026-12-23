# Návod: jak dostat PetNova na internet
Potřebuješ počítač, účet na supabase.com, github.com a vercel.com.

## 1. Databáze (Supabase)
1. New project, region v Evropě, ulož si heslo k databázi.
2. SQL Editor: spusť postupně, každý soubor jednou: schema.sql, part3.sql, part4.sql, part6.sql, part7.sql.
3. V nastavení projektu (API / API Keys) zkopíruj Project URL a publishable (anon) klíč. Klíč service_role / secret NIKDY nedávej do webu.

## 2. Test na počítači
1. Nainstaluj Node.js (LTS verzi) z nodejs.org.
2. Rozbal ZIP, zkopíruj .env.example jako .env a vyplň hodnoty.
3. V terminálu ve složce petnova: `npm install`, pak `npm run dev`, otevři http://localhost:5173.
4. `npm run build` musí projít bez chyb. Jinak neprojde ani nasazení.

## 3. GitHub
1. Nainstaluj GitHub Desktop a přihlas se.
2. File > Add local repository > vyber složku petnova > create a repository.
3. Commit, potom Publish repository (může být Private). Soubor .env se díky .gitignore nenahraje.

## 4. Nasazení (Vercel)
1. Přihlas se přes GitHub, Add New > Project > importuj repozitář.
2. Framework: Vite. Do Environment Variables přidej VITE_SUPABASE_URL, VITE_SUPABASE_KEY, VITE_DISCORD_URL, VITE_CONTACT_EMAIL.
3. Deploy. Dostaneš adresu typu https://petnova-xyz.vercel.app.
4. Po změně proměnných udělej Redeploy. Po každém novém commitu a push se web nasadí sám.

## 5. Propojení přihlašování
Supabase > Authentication > URL Configuration:
- Site URL: https://tvoje-adresa.vercel.app
- Redirect URLs: https://tvoje-adresa.vercel.app/profile a http://localhost:5173/profile

## 6. E-maily (důležité!)
Vestavěné odesílání Supabase je jen na testování: posílá pouze na e-maily členů tvého týmu a má nízký limit.
Aby se mohli registrovat cizí lidé, nastav v Authentication vlastní SMTP (např. Resend nebo Brevo; obvykle potřebuješ vlastní doménu).

## 7. První admin
Zaregistruj se na webu a v SQL Editoru spusť:
`update public.profiles set role = 'admin' where username = 'TVOJE_JMENO';`
Obnov stránku, v profilu uvidíš tlačítko do admin panelu.

## 8. Vlastní doména (volitelné)
Vercel > Project > Settings > Domains. Potom uprav adresy v kroku 5.

## Dobré vědět
- Vercel Hobby (zdarma) je jen pro nekomerční osobní použití. S reklamami nebo platbami potřebuješ placený tarif.
- Bezplatný Supabase projekt se při delší neaktivitě pozastaví; obnovíš ho v dashboardu.
- Doporučené zabezpečení: v Authentication zkontroluj rate limits a zapni 2FA na svých účtech.

## Časté chyby
- Bílá stránka nebo „není připojené“: chybí proměnné, doplň je a udělej Redeploy.
- Registrace hlásí chybu: obsazené jméno, nebo nebyl spuštěn schema.sql.
- Potvrzovací odkaz vede na localhost: zkontroluj krok 5.
