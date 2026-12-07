# Fáze 0 — audit prostředí

Datum: 7. prosince 2026.

## JeToAI.cz před transformací

- Next.js 15 (App Router), React 19, TypeScript, Tailwind, Vercel Analytics.
- Žádná databáze, žádná autentizace, žádné uživatelské nahrávání.
- Statické stránky o rozpoznávání AI (`/ai-detektory`, `/jak-overit-fotografii`,
  `/jak-poznat-ai-obrazek`, `/ano`, `/ne`, `/odhaleno`).
- Obsah `/odhaleno` se čte z redakce (`redakce.sokujiciodhaleni.cz`).
- Affiliate reklama Ronsoft a Dyson, vlastní testy pro konfiguraci bannerů.
- Doména a Vercel projekt `jetoai` existují, produkční env byly prázdné.

## StreamerSetup.cz — co jsme převzali

- Vizuální jazyk: tmavý podklad, výrazný akcent, `border-white/10`,
  `bg-surface`, radial gradienty, backdrop blur, hover lift karet.
- Katalogové vzory: klientské filtrování nad přednačtenými daty, karty s
  obrázkem 16:9, badge, breadcrumbs, lazy YouTube embed, `buildBreadcrumbJsonLd`.
- SEO vzory: kanonické URL, `title.absolute` proti dvojitému suffixu,
  indexační pravidla, testy sitemap/robots, post-deploy page checky.
- **Nepřevzali jsme** hotový SEO audit — StreamerSetup nemá samostatný
  týdenní audit. Náš `scripts/seo-audit.mjs` je nový, read-only nástroj.

Produkční StreamerSetup jsme nezměnili.

## HowToFish.cz — co jsme prověřili

- Vlastní Steam OpenID 2.0 + HMAC session cookie (`lib/auth/session.ts`).
- Vercel Postgres (`users`, `game_suggestions`, `game_videos`), bez migrací.
- UCA klient s timeouty, upload přes UCA, AI Gateway moderace, rate limiting.
- Bezpečnostní mezery: žádná CSP, žádný sandbox u iframe, žádný Turnstile.

Převzali jsme **principy**, ne kód: identita vždy ze serveru, validace na
serveru, UCA jako důvěryhodná media pipeline, oddělení veřejných a privátních
dat. Steam auth jsme nenasadili, protože projekt má preferovat Google a ten
dnes nemá credentials. Vlastní databázi jsme nezavedli — uživatelské účty jsou
zablokované do dodání OAuth; obsah jde do UCA.

Produkční HowToFish jsme nezměnili.

## Universal Content API — stav

- Produkce: `https://content-api.darbujan.com`, Laravel + MySQL na VPS.
- Projekt `jetoai` byl založen aditivně 7. 12. 2026.
- Kolekce:
  - `apps` — veřejná, `auto_approve = false`, příspěvky čekají na ruční schválení.
  - `interests` — privátní, obchodní poptávky.
  - `publication_ledger` — privátní, evidence publikací (auto-approve).
- Token `jetoai-web-identity` se scopes `records:read/create/update/delete`,
  `media:upload/read/sign`, `identities:manage`, `profiles:read/manage`,
  `users:act` (plain hodnota je pouze v `.env.local` a ve Vercel env).
  Starší tokeny byly revokovány.
- Ověřené chování: `POST record` vždy `pending`, upload média vrací
  `public_url`, média se re-encodují do WebP a zbavují metadat, limity
  requestu 10 MB, obrázek 8 MB / max. 2560 px.
- Ověřený end-to-end test: formulář → pending record + médium → schválení →
  zobrazení v katalogu (testovací záznam byl poté zamítnut).

## Grafické podklady

V `tmp/` bylo 7 PNG (ChatGPT, 7. 12. 2026):

| Soubor | Obsah | Použití |
|---|---|---|
| `…18_13_03-1.png` | táta + dcera, kresba jednorožce, fialová | hero Neon Purple |
| `…18_13_05-2.png` | táta + dcera, kočičí superhrdina, zelená | hero Cyber Green |
| `…18_13_06-3.png` | kluk + táta, raketa, oranžová | hero Neon Fire |
| `…18_13_07-4.png` | hráčka s ovladačem | kategorie Hry |
| `…18_13_08-5.png` | notebook, tabulky, diáře | kategorie Praxe |
| `…18_13_09-6.png` | studentka, atom, planety | kategorie Vzdělávání |
| `…18_13_10-7.png` | truhla s nápady | kategorie Ostatní |

- Originály zůstaly v `tmp/` beze změny.
- Hero: WebP 1920 px a 960 px, kvalita 84/80, 227–291 kB / 77–96 kB.
- Kategorie: WebP 1280 px a 640 px, kvalita 82/78, 137–192 kB / 46–61 kB.
- Screenshoty aplikací: WebP 1600 px, 18–59 kB.
- První hero se načítá prioritně, další varianty lazy s nízkou prioritou.

## Náklady

- Vercel: stávající **Pro** tarif týmu `czhyenacz-gs-projects`, bez nového
  fixního nákladu. Projekt `jetoai` je k němu přiřazený.
- Doména: stávající.
- Universal Content API: stávající VPS a MySQL, nový projekt nepřidává
  fixní náklad; roste jen disk a počet řádků.
- Cloudflare Turnstile / R2 / Workers: bezplatné tarify s limity, ověřit
  aktuální ceník před zapnutím.
- Google OAuth: bez poplatku, vyžaduje konfiguraci.
- Platby: nejsou zavedené; ekonomiku mikroplatby je potřeba ověřit.

## Chybějící vstupy a blokující závislosti

1. **Google OAuth** (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) — bez nich
   nelze zapnout účty tvůrců.
2. **Cloudflare účet a R2/Workers** — bez nich nelze bezpečně hostovat
   uživatelské HTML soubory.
3. **Turnstile klíče** — formuláře fungují i bez nich, ale veřejné publikování
   by mělo mít bot ochranu.
4. **Platební provider** — žádná platba se dnes nestrhává a nic nepředstíráme.
5. **Právní kontrola** podmínek a zpracování údajů před zapnutím plateb a účtů.
6. **Notifikace** — UCA je zdroj pravdy; e-mailová notifikace o nové poptávce
   není nastavená.
