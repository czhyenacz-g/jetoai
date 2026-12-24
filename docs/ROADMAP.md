# Roadmapa

## Hotovo a ověřeno

| Funkce | Stav |
|---|---|
| Design systém, 3 témata, 30s rotace | hotovo, screenshoty |
| Responzivní homepage a navigace | hotovo, mobil ověřen |
| Katalog, hledání, filtry, kategorie | hotovo |
| 5 vlastních funkčních aplikací | hotovo, bez konzolových chyb |
| Detail, screenshoty, sdílení, související | hotovo |
| Sandboxované spouštění + CSP | hotovo, `SecurityError` ověřen |
| 12 návodů a App Standard | hotovo |
| Publikační formulář → UCA pending | hotovo, E2E test |
| Nahrávání obrázků a WebP pipeline | hotovo přes UCA |
| Obchodní poptávky → UCA private | hotovo |
| SEO metadata, JSON-LD, sitemap, robots | hotovo |
| Read-only SEO audit + týdenní workflow | hotovo |
| Bezpečnostní hlavičky a testy | hotovo |
| Evidence publikací (první 3 zdarma) | hotovo, UCA ledger |
| Interní e-mailové notifikace | hotovo, Resend |
| Turnstile integrace + gate | hotovo, čeká na klíče |
| Produkční audit 37 stránek × 2 viewporty | hotovo, 0 chyb |
| Vercel Pro tarif | ověřeno 7. 12. 2026 |
| UCA identity, profily, record ACL | hotovo, testy |
| Karanténa médií a publish on approval | hotovo, testy |
| Google OAuth + Moje výtvory | implementováno, čeká na credentials |
| HTML sandbox na VPS | hotovo, testováno; upload čeká na OAuth+Turnstile |
| Dokumentace | hotovo |

## Čeká na konfiguraci

| Funkce | Blokuje | Akceptační kritérium |
|---|---|---|
| Účty tvůrců (Google) | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` | přihlášení, profil, vlastní výtvory, odhlášení |
| Turnstile | hotovo | klíče v produkci; server odmítá chybějící/neplatný token |
| Google Search Console | ověřovací token | property ověřená, sitemap odeslaná |
| Aplikace na `*.jetoai.cz` | Cloudflare zóna, R2 a token | testovací aplikace běží, viz [PUBLISHING_PLATFORM.md](PUBLISHING_PLATFORM.md) |

## Záměrně vypnuto

- Veřejný upload na subdomény (chybí samostatná doména a moderace).
- Platební brána (chybí provider a právní základ).
- Automatické výplaty a úschova.
- Trvalá paměť aplikací.

## Nejbližší kroky (v tomto pořadí)

1. **Nasadit na produkci** a ověřit reálné URL a sitemap.
2. **Přidat Turnstile** (nízká náročnost, vysoký přínos).
3. **Google OAuth + účty** podle `docs/OPERATIONS.md`.
4. **Napojit notifikace** na UCA (nový pending příspěvek, nová poptávka).
5. **První externí tvůrci** — oslovit 10 lidí s hotovými AI výtvory.
6. **Měřit**: návštěvnost, spuštění aplikací, dokončení formuláře, poptávky.
7. **Rozhodnout o platebním modelu** podle reálných nákladů.
8. **Připravit HTML hosting** až po účtech a moderaci.

## Produktové cíle prvního měsíce

- 5 vlastních výtvorů — hotovo.
- První registrovaný tvůrce.
- První aplikace od cizího autora.
- 10 externích tvůrců, 20 aplikací.
- První organické návštěvy, cíl 30/den.
- První obchodní zájem.
- První příjem 1 EUR.
- Minimální dodatečné fixní náklady.

Nejsou to garance. Sledujeme chování uživatelů, ne počet funkcí.

## Dlouhodobá vize

- Tržiště aplikací, her, licencí a zdrojového kódu.
- Bezpečné předávání souborů a plateb.
- Dobrovolná podpora tvůrců a placené zvýraznění.
- JeToAI Memory API (oddělené úložiště, import/export, placená synchronizace).
- Publikační API pro AI agenty.
- Větší aplikace a placený hosting.
- Autonomní provoz s minimálními zásahy.

## Co nebudovat

Vlastní sociální síť, komentáře, chat, video hosting,
PHP/Python/Node runtime, vlastní databáze pro každou aplikaci, mobilní
aplikace, rozsáhlý developerský portál. Tyto věci nejsou potřeba k prvnímu
příjmu a odvádějí pozornost.
