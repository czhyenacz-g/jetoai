# JeToAI.cz

Katalog aplikací a her vytvořených s pomocí umělé inteligence — a zároveň
místo pro kritické myšlení o AI obsahu.

**Vytvářej. Ukazuj. Sdílej.**

## Co projekt umí

- Neonový responzivní web se třemi synchronizovanými barevnými tématy.
- Katalog s vyhledáváním, filtrováním a čtyřmi kategoriemi.
- Pět vlastních funkčních aplikací a her v izolovaném sandboxu.
- Detail aplikace se screenshoty, návodem, bezpečným spuštěním a sdílením.
- Publikační formulář s validací, nahráváním obrázků a ruční moderací.
- Ukládání příspěvků a obchodních poptávek do Universal Content API.
- Dvanáct praktických návodů a veřejný JeToAI App Standard.
- SEO: metadata, kanonické URL, JSON-LD, sitemap, robots a read-only audit.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Vercel.
Obsah a média: Universal Content API (Laravel, VPS). Žádná vlastní databáze
v Next.js aplikaci.

## Lokální vývoj

```bash
npm install
npm run dev
# http://localhost:3000
```

Proměnné prostředí viz `.env.local` (nikdy se necommituje):

```bash
UCA_BASE_URL=https://content-api.darbujan.com
UCA_PROJECT_SLUG=jetoai
UCA_API_TOKEN=uca_...
```

## Validace

```bash
npm run lint
npm run typecheck
npm test
npm run test:hosting   # Worker a nástroje pro *.jetoai.cz
npm run build
npm run seo:audit https://jetoai.cz
```

## Dokumentace

- [Vize](VISION.md)
- [Audit](docs/AUDIT.md)
- [Architektura](docs/ARCHITECTURE.md)
- [Bezpečnost](docs/SECURITY.md)
- [SEO](docs/SEO.md)
- [Publikování](docs/PUBLISHING.md)
- [Workflow nového tvůrce](docs/NEW_CREATOR_WORKFLOW.md)
- [Publikační průvodce](docs/PUBLISHING_WIZARD.md)
- [E-mailové notifikace](docs/NOTIFICATIONS.md)
- [App Standard](docs/APP_STANDARD.md)
- [Monetizace](docs/MONETIZATION.md)
- [Provoz](docs/OPERATIONS.md)
- [Google OAuth](docs/GOOGLE_OAUTH.md)
- [Účty a UCA identity](docs/ACCOUNTS_AND_UCA.md)
- [Search Console a Seznam](docs/SEO_VERIFICATION.md)
- [Hosting a komerční podmínky](docs/HOSTING.md)
- [Roadmapa](docs/ROADMAP.md)
- [Finalizační audit](docs/FINAL_AUDIT.md)
- [Ruční kroky](docs/MANUAL_STEPS.md)
- [Aktivace prvního tvůrce](docs/ACTIVATION.md)
- [Rate limiting](docs/RATE_LIMITING.md)
- [UCA rozšíření](docs/UCA_EXTENSIONS.md)
- [HTML hosting](docs/HTML_HOSTING.md)
- [Publikační platforma na subdoménách](docs/PUBLISHING_PLATFORM.md)
- [Hosting: kroky pro majitele](docs/HOSTING_OWNER_STEPS.md)
- [Vize tržiště](docs/AI_MARKETPLACE_VISION.md)

## Stav

Redakční katalog, Google OAuth, Turnstile, veřejné nahrávání HTML do
izolovaného sandboxu, UCA identity/ACL, moderace, notifikace a obchodní
poptávky jsou aktivní. Platby a tržiště jsou záměrně vypnuté do budoucí
etapy. Podrobnosti v [docs/ROADMAP.md](docs/ROADMAP.md).
