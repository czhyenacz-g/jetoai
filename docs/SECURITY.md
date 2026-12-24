# Bezpečnost

Bezpečnost je výchozí podmínka, ne doplněk. Cizí kód nikdy neběží
v důvěryhodném kontextu JeToAI.cz.

## Model hrozeb

| Riziko | Dopad | Opatření |
|---|---|---|
| Uživatelský HTML ukradne session | Převzetí účtu | sandbox bez `allow-same-origin`, vlastní doména (plán) |
| XSS v popisu aplikace | Krádež dat návštěvníka | React escaping, žádné `dangerouslySetInnerHTML` pro uživatelský text |
| Škodlivý soubor vydávaný za obrázek | XSS / malware | magické bajty, UCA finfo + dekódování + re-encode |
| Spam a boti ve formuláři | Zneužití, náklady | honeypot, rate limit, Turnstile (povinné pro upload) |
| SSRF přes ověřování URL | Přístup k interní síti | URL se nikdy nenačítá serverem, jen syntaktická validace |
| Přetížení UCA | Výpadek | limity velikostí, throttle, rate limit, fronta |
| Obcházení moderace | Závadný obsah | `pending` vynucené UCA, ruční schválení |
| Únik tokenu UCA | Čtení celého projektu | token jen server-side, `server-only`, rotace |

## Spouštění HTML

- iframe: `sandbox="allow-scripts"` — **bez** `allow-same-origin`,
  `allow-forms`, `allow-popups`, `allow-top-navigation`.
- HTTP hlavičky pro `/apps/:path*`:
  `Content-Security-Policy: sandbox allow-scripts; default-src 'none';
  script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:;
  connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'`.
- `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`.
- Politika platí i při přímém otevření souboru mimo iframe.
- Aplikace nesmí používat externí knihovny, API ani síťové požadavky.

**Ověřeno headless prohlížečem:** uvnitř iframe vrací `document.cookie`
a `window.parent.document` výjimku `SecurityError`. Žádné externí požadavky
nebyly zaznamenány.

## Hlavní web

V `next.config.ts`:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: SAMEORIGIN`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
- `Cross-Origin-Opener-Policy: same-origin-allow-popups`
- CSP: `default-src 'self'`, povolené jen konkrétní domény pro Turnstile,
  Vercel Analytics, YouTube nocookie a média z UCA. `unsafe-inline` je
  potřeba kvůli Next.js bez nonce; zpevnění nonce je v roadmapě.

## Nahrávání obrázků

1. Klient posílá JPG/PNG/WebP, ale tomu se nevěří.
2. Server přečte prvních 16 bajtů a ověří magické bajty
   (`app/lib/image-sniff.ts`). SVG, HTML ani jiný aktivní obsah neprojde.
3. Server zkontroluje velikost (cover 2 MB, screenshot 2 MB, GIF 5 MB).
4. UCA znovu ověří velikost a skutečný MIME přes `finfo`, obrázek dekóduje,
   zmenší na max. 2560 px, převede do WebP a zahodí metadata (EXIF/GPS).
5. Název a cesta souboru se generují náhodně; klient je nikdy neurčuje.

## SSRF a externí URL

- Server **nikdy** nefetche uživatelem zadanou URL.
- `isSafePublicUrl` vyžaduje `https`, odmítá credentials, `localhost`,
  `.local`, `.internal`, loopback, privátní rozsahy 10/8, 172.16/12,
  192.168/16, 169.254/16 a IPv6 v hranatých závorkách.
- Externí aplikace se otevírají v nové kartě. Ověření dostupnosti a iframe
  je ruční součást moderace, ne automatický serverový fetch.

## Formuláře a zneužití

- Honeypot pole `website`.
- In-memory rate limit: 3 příspěvky za hodinu, 5 poptávek za hodinu na IP.
  Není globální (serverless), ale doplňuje UCA throttle.
- **Veřejné nahrávání je aktivní.** Gate vyžaduje UCA + oba Turnstile
  klíče + přihlášení; bez Turnstile nebo auth se neotevře.
- Po nastavení klíčů je ověření povinné (fail closed) a widget je na klientu.
- Denní limit 1 publikace na tvůrce je vynucený evidencí `publication_ledger`.
- Globální strop fronty: 40 pending příspěvků a 30 pending poptávek; chrání
  UCA a moderaci před zahlcením.
- Maximální celková velikost souborů v jednom requestu je 4 MB (limit
  Vercel serverless). Jednotlivé limity jsou nižší.
- Duplicitní odeslání chrání disabled stav tlačítka a serverový rate limit.

### Co ještě není globální

In-memory limit je per instance. Skutečné globální IP limity a WAF je
potřeba řešit na Cloudflare (Rate limiting rules / WAF) nebo Upstash.
UCA má vlastní throttle: records-create 30/min a media-upload 10/min na
token. Pro první provoz to spolu s Turnstile a stropem fronty stačí; před
větším provozem doporučujeme Cloudflare rate limiting.

## Universal Content API

- Token `jetoai-web-identity` má `records:read/create/update/delete`,
  `media:upload/read/sign`, `identities:manage`, `profiles:read/manage`,
  `users:act`. Starší tokeny byly revokovány.
- Kolekce:
  - `apps` — public, ruční schválení, `user_submissions=true`,
    `media_private_until_approved=true`; média jsou private do schválení.
  - `interests` — private, obsahuje kontakt zájemce.
  - `publication_ledger` — private, jen hash/UCA identita a metadata.
  - ochrana: token projektu A nesmí číst projekt B; ověřeno testem.
- Bez tokenu vrací records endpoint `401`; token jiného projektu `404`.
- UCA limity: records-create 30/min, media-upload 10/min na token.
- Pending média jsou private; veřejný derivát vzniká až při schválení.

## Účty a UCA identity

- Google OAuth s `state` + PKCE, `email_verified`, session HMAC s
  `httpOnly`, `secure`, `SameSite=Lax`.
- Identita vždy ze serverové session, nikdy z `formData`.
- UCA `users:act` + `X-UCA-Identity`; bez scope 403, cizí data 404.
- Uživatel nemůže schválit, zamítnout ani spravovat média přímo.
- Účty a Turnstile jsou v produkci nakonfigurované. Viz
  [ACCOUNTS_AND_UCA.md](ACCOUNTS_AND_UCA.md).

## Hosting uživatelského HTML

HTML sandbox je technicky aktivní na `https://sandbox.jetoai.cz`; veřejné
nahrávání je aktivní a chráněné Google OAuth + Turnstile.

- Samostatná subdoména, nginx bez PHP, samostatný Unix uživatel,
  read-only soubory, žádný document root UCA.
- CSP `sandbox allow-scripts; default-src 'none'; connect-src 'none'...`
  i při přímém otevření.
- HTML soubor je private médium `html-app`; do sandboxu se nasadí až po
  schválení recordu, po zamítnutí/změně se odstraní.
- Limity: 1 MB, jeden soubor, žádný ZIP, žádné síťové požadavky.
- Detail: [HTML_HOSTING.md](HTML_HOSTING.md).

## Aplikace na `*.jetoai.cz`

Model hrozeb, ověření izolace a podmínky pro otevření cizím autorům jsou
v [PUBLISHING_PLATFORM.md](PUBLISHING_PLATFORM.md#bezpečnost).

## Známá omezení

- CSP bez nonce (Next.js inline bootstrap).
- Rate limit je per instance, ne globální.
- UCA má record-level ACL; uživatelský kontext je stále nutné správně
  předávat v serverových voláních.
- Turnstile chrání nahrávání i poptávky; doplňuje honeypot, per-IP limit a strop fronty.
- Média v `apps` jsou private do schválení; jiné projekty mají vlastní
  nastavení viditelnosti.
