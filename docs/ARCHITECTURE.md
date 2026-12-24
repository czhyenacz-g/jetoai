# Architektura

## Přehled

```
Návštěvník
   │
   ▼
Vercel / Next.js 15 (App Router)
   ├── statický katalog (app/lib/catalog.ts) + schválené záznamy z UCA
   ├── /api/play → /apps/<slug>/index.html (sandbox, CSP)
   ├── /api/submissions ─┐
   ├── /api/interest ────┤
   └── /api/og           │
                         ▼
              Universal Content API (Laravel, VPS)
                ├── project jetoai
                ├── collection apps (pending → approved)
                ├── collection interests (private)
                └── media (WebP, bez metadat)
```

- **Next.js** drží veřejný web, validaci, Spouštění aplikací a SEO.
- **Universal Content API (UCA)** drží uživatelský obsah, média a moderaci.
- **Vlastní databáze v Next.js není.** Identity a profily jsou v UCA
  (`identities`, `profiles`), session je podepsaná cookie. Records mají
  `owner_identity_id` a record-level ACL.

## Klíčové soubory

| Oblast | Cesta |
|---|---|
| Brand, témata, navigace, limity | `app/config/site.ts` |
| Redakční katalog | `app/lib/catalog.ts` |
| Načtení a mapování UCA | `app/lib/catalog-live.ts`, `app/lib/uca.ts` |
| Validace formulářů | `app/lib/submission.ts` |
| YouTube parser | `app/lib/youtube.ts` |
| Návody | `app/lib/guides.ts` |
| Auth a session | `app/lib/auth.ts`, `app/api/auth/*` |
| Moje výtvory | `app/moje/*` |
| App Standard + prompt | `app/lib/app-standard.ts` |
| Témata (client) | `app/components/ThemeProvider.tsx`, `ThemeSwitcher.tsx` |
| Hlavička a patička | `app/components/SiteHeader.tsx`, `SiteFooter.tsx` |
| Katalog a filtry | `app/components/CatalogBrowser.tsx` |
| Spouštění aplikací | `app/components/PlayFrame.tsx` |
| Formuláře | `SubmissionForm.tsx`, `InterestForm.tsx` |
| API | `app/api/submissions`, `app/api/interest`, `app/api/og` |
| SEO audit | `scripts/seo-audit.mjs` |
| Bezpečnostní hlavičky | `next.config.ts` |

## Renderování a cache

- Homepage, katalog, kategorie a detaily jsou serverové komponenty.
- Redakční obsah je v kódu, takže je vždy dostupný i při výpadku UCA.
- Schválené záznamy z UCA se načítají přes `unstable_cache` s revalidací 60 s
  a tagem `jetoai-catalog`. Výpadek UCA vrací prázdné pole, ne chybu stránky.
- `generateStaticParams` předgeneruje redakční aplikace, kategorie a návody;
  uživatelské aplikace se dogenerují dynamicky (`dynamicParams = true`).
- Detail a kategorie mají `revalidate = 60`.

## Datový tok publikování

1. `SubmissionForm` odešle multipart na `POST /api/submissions`.
2. Server ověří honeypot, rate limit, Turnstile (pokud je zapnutý), pole,
   skutečné magické bajty obrázků a velikosti.
3. `createRecord("apps", data)` vytvoří záznam — UCA vynutí `pending`.
4. `uploadMedia(recordId, file, role)` nahraje cover, screenshoty a GIF.
   UCA znovu zkontroluje typ, dekóduje obrázek, zmenší ho, převede do WebP
   a odstraní metadata.
5. Moderátor schválí záznam v UCA (Filament admin). Tím se objeví v katalogu
   nejpozději do 60 s.
6. `getRemoteApps` namapuje `record.data` a `record.media` na `CatalogApp`.
   Neplatné nebo neúplné záznamy se tiše přeskočí.

## Datový tok obchodní poptávky

1. `InterestForm` odešle `POST /api/interest`.
2. Server ověří vstup, existenci aplikace a rate limit.
3. Vytvoří privátní záznam v kolekci `interests`.
4. Provozovatel ho vidí v UCA; notifikace e-mailem zatím není implementovaná.

## Témata

- Tři palety: `neon-purple`, `cyber-green`, `neon-fire`.
- Aktivní téma je `data-theme` na `<html>`; všechny barvy jsou CSS proměnné
  v `app/globals.css`.
- Klient (`ThemeProvider`) střídá téma každých 30 s, pokud není zapnuté
  `prefers-reduced-motion` a uživatel nevybral ručně.
- Inline skript v `<head>` aplikuje uložené téma před prvním vykreslením,
  takže nedochází k bliknutí.
- Hero má tři vrstvy obrázků; viditelná je ta, která odpovídá `data-theme`.
- Tlačítka, logo, karty, gradienty i focus ring používají stejné proměnné.

## Spouštění aplikací

- Redakční aplikace jsou jediné HTML soubory v `public/apps/<slug>/index.html`.
- iframe má `sandbox="allow-scripts"` bez `allow-same-origin`.
- Hlavičky `/apps/:path*` nastavují `Content-Security-Policy: sandbox
  allow-scripts; default-src 'none'; …` i při přímém otevření URL.
- Aplikace nemají přístup k cookies, rodičovskému dokumentu ani síti.
- Externí aplikace se otevírají v nové kartě; `iframeAllowed` je u
  uživatelských příspěvků vždy `false`, dokud neproběhne bezpečnostní ověření.

## Co záměrně chybí

- Vlastní databáze uživatelů (identity jsou v UCA).
- Veřejný upload aplikací na subdomény. Interní základ je hotový, viz
  [PUBLISHING_PLATFORM.md](PUBLISHING_PLATFORM.md).
- Platby a tržiště.
- E-mailové notifikace.
- Trvalé ukládání dat aplikací (Memory API).

Podrobnosti a postup zapnutí: [OPERATIONS.md](OPERATIONS.md) a
[ROADMAP.md](ROADMAP.md).
