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
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | zapne ochranu formulářů **a otevře veřejné nahrávání** |
| `SUBMISSIONS_OPEN` | `false` zavře nahrávání; `true` v produkci bez Turnstile nic neotevře |
| `RESEND_API_KEY` | interní notifikace přes Resend |
| `NOTIFY_EMAIL_FROM` | odesílatel, výchozí `JeToAI.cz <jetoai@gembl.cz>` |
| `NOTIFY_EMAIL_TO` | příjemci notifikací, výchozí `hynek@darbujan.com` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | meta tag pro Google Search Console |
| `MAX_PENDING_SUBMISSIONS` | globální strop fronty příspěvků (výchozí 40) |
| `MAX_PENDING_INTERESTS` | globální strop fronty poptávek (výchozí 30) |
| `NEXT_PUBLIC_FREE_PUBLICATIONS` | počet publikací zdarma |
| `NEXT_PUBLIC_PUBLICATION_PRICE_CENTS` | cena v centech |
| `NEXT_PUBLIC_PUBLISHING_LAUNCH_FREE` | zaváděcí režim |
| `NEXT_PUBLIC_PUBLISH_DAILY_LIMIT` | denní limit publikací |
| `NEXT_PUBLIC_ACCOUNTS_ENABLED` | zapne účty (implementováno, dnes vypnuto) |
| `NEXT_PUBLIC_HTML_HOSTING_ENABLED` | HTML sandbox (aktivní; upload gate podle auth/Turnstile) |
| `JETOAI_SANDBOX_BASE_URL` | `https://sandbox.jetoai.cz` |
| `CRON_SECRET` | ochrana cron endpointu pro notifikace |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` | povinné pro účty |

`.env*` je v `.gitignore`. Token se nikdy neloguje.

## Universal Content API

Projekt a kolekce už existují. Pokud by se znovu zakládaly:

1. Ve Filament adminu vytvoř projekt `jetoai` (name `JeToAI.cz`,
   `default_visibility = public`).
2. Kolekce:
   - `apps`: public, `auto_approve = false`.
   - `interests`: private, `auto_approve = false`.
   - `publication_ledger`: private, `auto_approve = true` (evidence publikací).
3. API token `jetoai-web-identity` se scopes:
   `records:read/create/update/delete`, `media:upload/read/sign`,
   `identities:manage`, `profiles:read/manage`, `users:act`.
   Token neumí moderovat ani publikovat média; to dělá Filament/observer.
4. Token ulož do `.env.local` a do Vercelu. Plain hodnota se zobrazí jen
   jednou.

Rotace tokenu: vytvoř nový token, nasaď env, ověř provoz, starý revokuj.
Starý širší token `jetoai-web` byl 7. 12. 2026 revokován.

### Veřejné nahrávání

Veřejné nahrávání je **zavřené**, dokud nejsou nastavené Turnstile klíče a
účty. `app/lib/submission-gate.ts` vyžaduje UCA + oba Turnstile klíče +
`isAuthConfigured()` v produkci. V produkci `SUBMISSIONS_OPEN=true` bez
Turnstile nebo auth nic neotevře; v developmentu umožní
testování. Formulář jde i při zavřeném nahrávání použít pro koncept.

### Notifikace

`RESEND_API_KEY` + `NOTIFY_EMAIL_TO` zapnou interní e-maily pro nové
příspěvky a poptávky. Odesílatel je na ověřené doméně `gembl.cz` (stejný
Resend účet jako gembl.cz / NO CRY GAMES). Notifikace nikdy nechodí
uživatelům a obsahují jen údaje potřebné k moderaci. E-mail příjemce se
nikdy neloguje.

## Vercel

```bash
cd /srv/projects/jetoai
vercel env add UCA_BASE_URL production
vercel env add UCA_PROJECT_SLUG production
vercel env add UCA_API_TOKEN production
vercel env add RESEND_API_KEY production
vercel env add NOTIFY_EMAIL_FROM production
vercel env add NOTIFY_EMAIL_TO production
vercel env add NEXT_PUBLIC_TURNSTILE_SITE_KEY production
vercel env add TURNSTILE_SECRET_KEY production
```

Po změně env je potřeba nový deployment. Stejné proměnné nastav i pro
Preview a Development, jinak preview buildy nemají notifikace a Turnstile.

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
Přesný postup včetně redirect URI, scopes a bezpečnostních kroků je v
[docs/GOOGLE_OAUTH.md](GOOGLE_OAUTH.md).

Shrnutí:

1. Google Cloud → OAuth consent screen (External, scopes openid/email/profile).
2. OAuth Web Client s redirect URI
   `https://jetoai.cz/api/auth/google/callback`.
3. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`,
   `NEXT_PUBLIC_ACCOUNTS_ENABLED=true`.
4. Implementovat login/callback/logout se `state` + PKCE a HMAC session.
5. Uživatele do privátní UCA kolekce `users`, klíč `google:<sub>`.
6. Napojit `publicationUserKey` na Google `sub` a otestovat limity.
7. Teprve pak vyžadovat přihlášení u formuláře.

## Zapnutí Turnstile

1. Vytvoř Cloudflare Turnstile widget pro `jetoai.cz`.
2. Nastav `NEXT_PUBLIC_TURNSTILE_SITE_KEY` a `TURNSTILE_SECRET_KEY`.
3. Ověř, že bez tokenu server odmítne požadavek (fail closed).

## HTML hosting

Aktivní sandbox: `https://sandbox.jetoai.cz` (subdoména, protože nová
registrovatelná doména by byl nákup). Detail: [HTML_HOSTING.md](HTML_HOSTING.md).

- VPS uživatel `jetoai-sandbox`, `/srv/jetoai-sandbox/apps`, nginx bez PHP.
- DNS `sandbox` A `178.104.20.225`; původní wildcard A odstraněny.
- TLS Let's Encrypt, automatická renew.
- Cron `jetoai-sandbox-sync` každou minutu:
  `php8.4 artisan sandbox:sync-html jetoai --target=/srv/jetoai-sandbox`.
- HTML soubor je private médium role `html-app`; nasadí se až po schválení.
- `NEXT_PUBLIC_HTML_HOSTING_ENABLED=true` je nastaveno.
- Veřejné nahrávání ale zůstává zavřené, dokud nejsou OAuth + Turnstile.

Ověření:

```bash
curl -I https://sandbox.jetoai.cz/
ssh sokujici-vps 'sudo /usr/bin/php8.4 /var/www/universal-content-api/artisan sandbox:sync-html jetoai --dry-run'
```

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

- Vercel Pro: stávající placený tarif týmu, žádný nový výdaj.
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
