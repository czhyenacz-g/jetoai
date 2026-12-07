# SEO

SEO je priorita od prvního nasazení, ale bez falešných signálů. Žádná
vymyšlená hodnocení, recenze ani počty uživatelů.

## Cílové oblasti

- AI aplikace, aplikace vytvořené v ChatGPT.
- Hry vytvořené pomocí AI, online hry zdarma.
- Webové aplikace zdarma, praktické kalkulačky a nástroje.
- Jak vytvořit aplikaci nebo hru bez programování.
- Jak publikovat a prodat aplikaci.
- Rozpoznávání AI obsahu (zachovaná AI detektivka).

Detail aplikace cílí primárně na **problém, který řeší**, ne na „AI“ jako
slovo. Příklad: „pavouk turnaje pro 8–32 hráčů“ místo „AI turnajový nástroj“.

## URL mapa

| URL | Účel | Index |
|---|---|---|
| `/` | homepage, katalog a vstup | ano |
| `/aplikace` | celý katalog | ano, `?q=` noindex |
| `/aplikace/[slug]` | detail aplikace | ano (jen schválené) |
| `/kategorie/[slug]` | 4 kategorie | ano, pokud nejsou prázdné |
| `/tvurci/[slug]` | veřejný profil | ano při ≥ 2 výtvorech |
| `/navody`, `/navody/[slug]` | 12 návodů | ano |
| `/chatgpt` | SEO landing page pro tvůrce z ChatGPT | ano |
| `/jak-to-funguje`, `/app-standard` | důvěra a specifikace | ano |
| `/ai-detektivka` + legacy stránky | kritické myšlení | ano |
| `/pridat` | formulář pro tvůrce | ano (obsahový, ne thin) |
| `/zajem?app=` | obchodní poptávka | **ne** |
| `/api/*`, `/apps/*` | technické | **ne** |

## Kanonické URL a metadata

- Každá stránka má vlastní `title`, `description` a `alternates.canonical`.
- Layout používá `title.template: "%s | JeToAI.cz"`. Homepage a výjimky
  používají `title.absolute`, aby nevznikl dvojitý suffix.
- Open Graph a Twitter karty používají cover aplikace nebo `/api/og`.
- `metadataBase` je `https://jetoai.cz` (lze přepsat `NEXT_PUBLIC_SITE_URL`).

## Indexační pravidla

Jedno pravidlo platí pro sitemap i robots meta:

- Indexujeme jen schválené a kvalitní aplikace, kategorie s obsahem,
  profily s ≥ 2 výtvory, návody a hodnotný původní obsah.
- Neindexujeme koncepty, čekající a zamítnuté záznamy, prázdné profily a
  kategorie, filtrované výsledky, `/zajem`, `/api/*` a `/apps/*`.
- Technické hostingové URL HTML aplikací mají `X-Robots-Tag: noindex`.
- Sitemap se generuje z živého katalogu a je deduplikovaná.

## Strukturovaná data

- `WebSite` + `SearchAction` na homepage.
- `ItemList` v katalogu a kategoriích.
- `BreadcrumbList` na detailech, kategoriích, návodech a profilech.
- `SoftwareApplication` na detailu: název, popis, kategorie, OS „Web“,
  autor, datum publikace a změny, `offers` s cenou 0, `isAccessibleForFree`.
- `VideoObject` jen když je reálné YouTube video.
- `TechArticle` u návodů a App Standardu.
- `ProfilePage`/`Person` u profilů.
- **Nikdy** `AggregateRating` ani `Review` bez skutečných dat.

## Obsah a interní prolinkování

- Homepage propojuje kategorie, doporučené a nejnovější výtvory, návody a
  AI detektivku.
- Detail propojuje kategorii, autora, související výtvory a obchodní poptávku.
- Návody odkazují na formulář a App Standard; formulář odkazuje na návody.
- Breadcrumbs jsou na všech obsahových stránkách.

## Výkon a Core Web Vitals

- Hero: WebP 1920/960, první varianta prioritní, další lazy.
- Kategorie: WebP 1280/640.
- Karty: `next/image` s `sizes`, aspect ratio proti CLS.
- iframe se načítá až po kliknutí; YouTube jen po kliknutí a bez cookies.
- Žádné externí fonty z CDN — `next/font` je self-hosted.

## Automatický dohled

`npm run seo:audit https://jetoai.cz` (read-only):

- stáhne `sitemap.xml` a `robots.txt`,
- zkontroluje HTTP statusy, title, description, canonical, H1, robots meta,
- odhalí duplicitní title, URL mimo doménu, technické URL v sitemap a
  noindex stránky v sitemap,
- zapíše JSON report s `--json`.

Workflow `.github/workflows/seo-audit.yml` běží každé pondělí v 05:17 UTC
a report ukládá jako artefakt. Nic nemění a neposílá do Search Console.

## Ruční kroky

- Ověřit vlastnictví v Google Search Console a Seznam Webmaster Tools
  (Seznam meta tag už je v layoutu).
- Po nasazení zkontrolovat `https://jetoai.cz/sitemap.xml` a
  `https://jetoai.cz/robots.txt`.
- Sledovat reálné dotazy a podle nich doplňovat obsah, ne generovat
  nekvalitní stránky.
- Při změně URL vždy nastavit trvalý redirect (301/308).

## Co jsme záměrně neudělali

- Žádné automatické generování stovek článků.
- Žádné fiktivní recenze, hodnocení ani počty stažení.
- Žádné indexování prázdných profilů a kategorií.
