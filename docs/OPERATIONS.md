# Provoz

## Prostředí a proměnné

Povinné pro plný provoz:

| Proměnná | Kde | Význam |
|---|---|---|
| `UCA_BASE_URL` | Vercel + `.env.local` | `https://content-api.darbujan.com` |
| `UCA_PROJECT_SLUG` | Vercel + `.env.local` | `jetoai` |
| `UCA_API_TOKEN` | Vercel + `.env.local` | Bearer token projektu, nikdy do gitu |
| `NEXT_PUBLIC_SITE_URL` | volitelné | přepis domény, výchozí `https://jetoai.cz` |

Volitelné:

| Proměnná | Význam |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | zapne ochranu formulářů |
| `NEXT_PUBLIC_FREE_PUBLICATIONS` | počet publikací zdarma |
| `NEXT_PUBLIC_PUBLICATION_PRICE_CENTS` | cena v centech |
| `NEXT_PUBLIC_PUBLISHING_LAUNCH_FREE` | zaváděcí režim |
| `NEXT_PUBLIC_PUBLISH_DAILY_LIMIT` | denní limit publikací |
| `NEXT_PUBLIC_ACCOUNTS_ENABLED` | budoucí účty (dnes bez implementace) |
| `NEXT_PUBLIC_HTML_HOSTING_ENABLED` | budoucí HTML hosting (dnes vypnuto) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` | až při zapnutí účtů |

`.env*` je v `.gitignore`. Token se nikdy neloguje.

## Universal Content API

Projekt a kolekce už existují. Pokud by se znovu zakládaly:

1. Ve Filament adminu vytvoř projekt `jetoai` (name `JeToAI.cz`,
   `default_visibility = public`).
2. Kolekce:
   - `apps`: public, `auto_approve = false`.
   - `interests`: private, `auto_approve = false`.
3. API token `jetoai-web` se scopes:
   `records:read`, `records:create`, `records:update`,
   `media:upload`, `media:read`, `media:delete`.
4. Token ulož do `.env.local` a do Vercelu. Plain hodnota se zobrazí jen
   jednou.

Rotace tokenu: vytvoř nový token, nasaď env, ověř provoz, starý revokuj.

## Vercel

```bash
cd /srv/projects/jetoai
vercel env add UCA_BASE_URL production
vercel env add UCA_PROJECT_SLUG production
vercel env add UCA_API_TOKEN production
```

Po změně env je potřeba nový deployment.

## Deployment

```bash
npm run lint
npm run typecheck
npm test
npm run build
git status
git add …
git commit -m "…"
git push origin main
```

Vercel nasazuje z `main`. Po nasazení ověř:

```bash
npm run seo:audit https://jetoai.cz
```

a ručně tyto URL: `/`, `/aplikace`, `/aplikace/pavouk-turnaje`,
`/kategorie/hry`, `/navody/exportovat-html`, `/pridat`, `/sitemap.xml`,
`/robots.txt`, `/api/og?title=Test`.

## Moderace

Viz [PUBLISHING.md](PUBLISHING.md). Admin:
`https://content-api.darbujan.com/admin`.

## Zapnutí účtů (Google OAuth)

Dnes **není implementováno** — jsou jen feature flagy a texty. Bez
credentials by to byla nefunkční integrace, což záměrně neděláme.

Postup při zapnutí:

1. V Google Cloud Console vytvoř OAuth 2.0 Web Client.
2. Redirect URI: `https://jetoai.cz/api/auth/google/callback`.
3. Nastav `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`
   (náhodný 32+ bajtů) a `NEXT_PUBLIC_ACCOUNTS_ENABLED=true`.
4. Implementuj routy `login`/`callback`/`logout` s `state` + PKCE,
   HMAC session cookie (`httpOnly`, `secure`, `SameSite=Lax`).
5. Uživatele ukládej do privátní UCA kolekce `users` (nebo vlastní DB).
6. Ověř, že nejde editovat cizí výtvor, a doplň limity publikací.
7. Teprve pak zapni požadavek přihlášení u formuláře.

## Zapnutí Turnstile

1. Vytvoř Cloudflare Turnstile widget pro `jetoai.cz`.
2. Nastav `NEXT_PUBLIC_TURNSTILE_SITE_KEY` a `TURNSTILE_SECRET_KEY`.
3. Ověř, že bez tokenu server odmítne požadavek (fail closed).

## Zapnutí HTML hostingu

Bez těchto kroků zůstává vypnuto:

1. Cloudflare R2 bucket pro verze souborů.
2. Worker/statický hosting na **oddělené doméně** (např. `apps.jetoai.cz`).
3. CSP sandbox a `X-Robots-Tag: noindex` i na této doméně.
4. Karanténa, schvalování verzí, okamžitá deaktivace.
5. Limity 1 MB / jeden soubor / žádná síť.
6. Bezpečnostní testy úniku cookies, parent dokumentu a sítě.
7. Teprve pak `NEXT_PUBLIC_HTML_HOSTING_ENABLED=true` a úprava formuláře.

## SEO dohled

- `npm run seo:audit https://jetoai.cz` — read-only.
- GitHub Actions `.github/workflows/seo-audit.yml` každé pondělí.
- Report se ukládá jako artefakt workflow.
- Search Console a Seznam Webmaster Tools vyžadují ruční ověření.

## Monitoring a incidenty

- Vercel Analytics: návštěvnost, chyby nasazení.
- UCA `/api/health` a admin.
- Při výpadku UCA web funguje s redakčním obsahem; formuláře vrátí chybu.
- Při zneužití: zneplatnit token, vypnout konkrétní záznam v UCA, případně
  nastavit `NEXT_PUBLIC_RONSOFT_ENABLED=false` (reklama) a nasadit.

## Rollback

- Vercel: `vercel rollback` nebo redeploy předchozího commitu.
- Git: `git revert <hash>` (nikdy force push).
- UCA: změna statusu záznamu na `rejected` okamžitě skryje aplikaci
  z katalogu (cache max. 60 s).

## Náklady a limity

- Vercel hobby: 0 EUR, limity podle tarifu.
- UCA: stávající VPS, nový projekt nepřidává fixní náklad.
- Cloudflare Turnstile: bezplatný tarif.
- R2/Workers: bezplatné tarify s limity — před zapnutím ověřit ceník.
- Google OAuth: bez poplatku.
- Platby: nejsou; ekonomiku ověřit před zapnutím.

## Co vyžaduje ruční zásah

- Schvalování příspěvků v UCA.
- Odpovědi na obchodní poptávky.
- Google OAuth credentials.
- Turnstile klíče.
- Cloudflare R2/Workers a DNS pro oddělenou doménu.
- Právní kontrola dokumentů.
- Platební provider a daňové nastavení.
