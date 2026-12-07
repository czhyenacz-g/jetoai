# Finalizační revize — 7. 12. 2026

Produkce: `https://jetoai.cz`. Výchozí commit před revizí `9b0cfdf`,
výsledný commit `32f6c7c` (Vercel deployment Ready).

Stav po revizi: veřejné nahrávání je bezpečnostně zavřené do dodání
Turnstile klíčů; čtení katalogu, témata, notifikace a evidence publikací
jsou funkční.

## 1. Produkční verze a témata

Ověřeno headless Chromiem přímo na produkci:

- 37 URL ze sitemapy × 2 viewporty (1600×1000 a 390×844).
- 0 chyb: všechny HTTP 200, právě jedno H1, žádný horizontální overflow,
  žádné rozbité obrázky, žádné chyby v konzoli.
- Neon Purple, Cyber Green i Neon Fire přepínají `data-theme`, aktivní hero
  vrstvu, akcenty, tlačítka i logo. Žádná chyba v konzoli.
- Mobilní menu se otevře, obsahuje 7 odkazů, zavře se Escapem.
- Screenshoty: `docs/screenshots/`, nové důkazy v
  `/tmp/opencode/jetoai-final-audit/` (mimo repo).

## 2. Vizuální kontrola

- Desktop: homepage, katalog, kategorie, detail, návody, App Standard,
  AI detektivka, profil, formulář, poptávka.
- Mobil: homepage, katalog, menu, formulář.
- Opraveno: mobilní menu je nyní fixed panel s vlastním scrollem (dřív
  vytlačovalo obsah a na krátkém displeji mohlo být nedostupné).
- Opraveno dříve: H1 na `/ano` a `/ne`.

## 3. Google OAuth

- Klientská implementace Google OAuth je hotová a vypnutá; na stroji **není** žádný Google OAuth klient.
- Neon Auth v ostatních projektech je ve stavu „provisioning“, není použitelný.
- Sdílení cizího OAuth klienta nedoporučujeme: jiný consent screen, redirect
  URI a secret; vyšší dopad úniku.
- Přesný postup: [GOOGLE_OAUTH.md](GOOGLE_OAUTH.md).
- Redirect URI: `https://jetoai.cz/api/auth/google/callback`.
- Scopes: `openid`, `email`, `profile`.
- Účty zůstávají vypnuté (`NEXT_PUBLIC_ACCOUNTS_ENABLED=false`).

## 4. Turnstile

- Klientský widget i serverová verifikace jsou hotové.
- Veřejné nahrávání je **zavřené**, dokud nejsou oba Turnstile klíče.
  `app/lib/submission-gate.ts` to vynucuje; v produkci `SUBMISSIONS_OPEN=true`
  bez klíčů nic neotevře.
- Po nastavení klíčů se nahrávání otevře automaticky.
- Chybí pouze Cloudflare účet/widget a dvě env proměnné.

## 5. Rate limiting a ochrana UCA

- Per-IP in-memory limit zůstává (3 příspěvky/h, 5 poptávek/h); není globální.
- Přidán globální strop fronty: 40 pending příspěvků, 30 pending poptávek.
- Přidán denní limit 1 publikace na tvůrce a evidence publikací.
- Maximální celkový upload 4 MB (limit Vercel requestu).
- UCA má vlastní throttle: records-create 30/min, media-upload 10/min na token.
- Skutečné globální IP limity vyžadují Cloudflare rate limiting / WAF nebo
  Upstash; postup je v [SECURITY.md](SECURITY.md). Není zavedená nová placená
  služba.

## 6. Bezpečnost UCA

- Projekt `jetoai`:
  - `apps` — public, ruční schválení.
  - `interests` — private.
  - `publication_ledger` — private, auto-approve.
- Token `jetoai-web-identity` má `records:read/create/update/delete`,
  `media:upload/read/sign`, `identities:manage`, `profiles:read/manage`,
  `users:act`. Starší tokeny jsou revokované.
- Ověřeno: bez tokenu `401`, token jiného projektu `404`.
- Pending média jsou private; veřejný derivát vzniká až při schválení. Do formuláře je vloženo upozornění, aby tvůrci neposílali citlivé snímky.
  Privátní karanténa médií by vyžadovala rozšíření UCA (mimo rozsah).

## 7. E-mailové notifikace

- Použit existující Resend účet (ověřené domény `gembl.cz`, `hlasuju.cz`,
  `penisometr.cz`).
- Odesílatel `JeToAI.cz <jetoai@gembl.cz>`, příjemce `hynek@darbujan.com`
  (konfigurovatelné).
- Testovací e-mail byl úspěšně přijat Resendem.
- Notifikace se posílají po úspěšném uložení příspěvku a po poptávce; nikdy
  uživatelům. Obsahují jen moderaci a kontakt.
- Pokud Resend selže, uložení příspěvku to nesníží (notifikace je `after`).

## 8. Evidence publikací

- `publication_ledger` ukládá každou úspěšnou publikaci.
- První 3 jsou `free`; během zaváděcího režimu další `launch`.
- E-mail se nahrazuje SHA-256 hash; po aktivaci účtů se použije Google `sub`.
- Denní limit 1/24 h je vynucený a otestovaný (druhé odeslání vrátilo 429).
- Smazání výtvoru neobchází limit, protože ledger zůstává.

## 9. Vercel tarif a monetizace

- Ověřeno přes Vercel API: tým `czhyenacz-gs-projects` je na tarifu **Pro**
  (`plan: pro`, billing `active`, 1 deploying seat, included 20 USD).
  Projekt `jetoai` je k týmu přiřazený.
- Původní předpoklad o Hobby byl chybný a byl opraven v `docs/HOSTING.md`.
- Žádný upgrade není potřeba. Affiliate bannery ani budoucí platby nejsou
  důvodem k obavě z Hobby omezení; platí běžné podmínky Pro tarifu.
- Před platbami přesto zkontrolovat aktuální ceník a spending limit.

## 10. Search Console a Seznam

- Google: kód podporuje `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`; token chybí.
- Seznam: meta tag `seznam-wmt` je nasazený; účet je potřeba ověřit ručně.
- Sitemap je hotová a čistá. Postup: [SEO_VERIFICATION.md](SEO_VERIFICATION.md).
- Po ověření odeslat `https://jetoai.cz/sitemap.xml` v obou nástrojích.

## 11. Dokumentace a návody

- Ověřeny odkazy a obsah: 12 návodů, App Standard, publikování, bezpečnost,
  SEO, monetizace, provoz, roadmapa.
- Přidáno: Google OAuth, Search Console/Seznam, hosting, finalizační audit.
- Opraveno: odkazy v README, zastaralé informace o tokenech a kolekcích.

## 12. Testy a build

- `npm run lint`: bez chyb.
- `npx tsc --noEmit`: bez chyb.
- `npm test`: 93 testů, 13 souborů, vše prošlo.
- `npm run build`: úspěšný.
- Produkční HTTP smoke test: 200.
- SEO audit: 37 URL, 0 problémů.

## 13. Co zůstává ručně

1. Vytvořit Cloudflare Turnstile widget a nastavit oba klíče.
2. Vytvořit Google OAuth klienta a ověřit hotové účty podle dokumentace.
3. Ověřit Google Search Console a Seznam, odeslat sitemapu.
4. Zkontrolovat spending limit Vercel Pro před prvním příjmem.
6. Ověřit doručení notifikačního e-mailu a nastavit příjemce.
7. Po Turnstile klíčích otevřít nahrávání a pozvat první tvůrce.
8. Právní kontrola podmínek před platbami.

## 14. Známá reziduální rizika

- Bez Turnstile je veřejné nahrávání zavřené (záměrně).
- In-memory per-IP limit není globální; řešit Cloudflare/Upstash při růstu.
- Pending média jsou private; veřejný derivát vzniká až při schválení.
- Účty nejsou implementované; limity jsou zatím vázané na hash e-mailu.
- Administrátorská moderace je ruční v UCA Filamentu.
