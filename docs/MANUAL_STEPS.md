# Ruční kroky pro majitele

Krátký seznam toho, co nejde bezpečně dokončit bez účtů a credentials.
Pořadí odpovídá riziku a cíli získat první externí tvůrce.

## 0. Hosting aplikací na subdoménách

- [x] Projít [HOSTING_OWNER_STEPS.md](HOSTING_OWNER_STEPS.md).
- [x] Poslat zkušební e-mail na `info@jetoai.cz` po změně nameserverů (dorazil, se zpožděním).

## 1. Cloudflare Turnstile — odemkne publikování

- [ ] Vytvořit Turnstile widget pro `jetoai.cz` (a `www.jetoai.cz`).
- [ ] Zkopírovat Site Key a Secret Key.
- [ ] Ve Vercelu nastavit `NEXT_PUBLIC_TURNSTILE_SITE_KEY` a
      `TURNSTILE_SECRET_KEY` pro Production, Preview i Development.
- [ ] Nasadit a ověřit, že `/api/submissions` už nevrací 503 a formulář
      projde s Turnstile tokenem.
- [ ] Otestovat, že bez tokenu server odmítne (400).
- [ ] Teprve pak pozvat první tvůrce.

Bez tohoto kroku je veřejné nahrávání záměrně zavřené.

## 2. Google OAuth — hotovo

- [x] OAuth consent screen a Web Client.
- [x] Redirect URI `https://jetoai.cz/api/auth/google/callback`.
- [x] `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` ve Vercelu.
- [x] `NEXT_PUBLIC_ACCOUNTS_ENABLED=true`.
- [x] Login/callback/logout a UCA identity/ACL implementované.
- [ ] Ověřit reálný login testovacím Google účtem po nasazení.

## 3. Search Console a Seznam

- [ ] Google Search Console: ověřit doménu (DNS TXT nebo meta tag).
      Pro meta tag nastavit `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- [ ] Odeslat `https://jetoai.cz/sitemap.xml`.
- [ ] Seznam Webmaster Tools: přidat web, ověřit existující meta tag
      `seznam-wmt`, odeslat sitemapu.
- [ ] Zkontrolovat indexaci a případné chyby.

## 4. Vercel a komerční provoz

- [x] Ověřeno: projekt `jetoai` je pod týmem na tarifu **Vercel Pro**.
- [ ] Před prvním příjmem zkontrolovat spending limit a aktuální ceník.
- [ ] Případný přechod na vlastní VPS řešit jako strategické rozhodnutí,
      ne jako nutnost kvůli tarifu.

Detail: [HOSTING.md](HOSTING.md).

## 5. E-mailové notifikace

- [ ] Ověřit, že testovací e-mail dorazil na `hynek@darbujan.com`.
- [ ] Případně změnit `NOTIFY_EMAIL_TO` na redakční adresu.
- [ ] Po prvním příspěvku zkontrolovat doručení a spam.

## 6. První externí tvůrce

- [ ] Oslovit 5–10 lidí s hotovým AI výtvorem.
- [ ] Poslat jim odkaz na `/pridat` a `/navody`.
- [ ] Po odeslání zkontrolovat UCA, schválit nebo vrátit k úpravě.
- [ ] Po schválení ověřit detail v katalogu do 60 s.
- [ ] Sledovat první obchodní poptávky.

## 7. Právní minimum

- [ ] Před platbami nechat zkontrolovat podmínky a zpracování údajů.
- [ ] Doplnit konkrétní lhůty a právní základ podle provozní praxe.
- [ ] Vyřešit, kdo je správce údajů a jak vyřizuje žádosti.

## Co je už hotové a není potřeba dělat

- Notifikace přes Resend (stačí ověřit doručení).
- Minimální UCA token a privátní kolekce.
- Evidence prvních tří publikací.
- Gate proti anonymnímu nahrávání.
- Produkční audit 37 stránek × 2 viewporty, 0 chyb.
- SEO audit 0 problémů, sitemap a robots.
