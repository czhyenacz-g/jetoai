# Search Console a Seznam Webmaster Tools

## Google Search Console

Stav: **nepřipojeno**, chybí ověřovací token. Kód je připravený.

1. Otevři [search.google.com/search-console](https://search.google.com/search-console).
2. Add property → **Domain** `jetoai.cz` (doporučeno) nebo **URL prefix**
   `https://jetoai.cz`.
3. Ověření:
   - **Domain**: přidej TXT záznam `google-site-verification=...` do DNS.
   - **URL prefix**: zkopíruj obsah meta tagu a nastav
     `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` ve Vercelu, potom redeploy.
     Layout už meta tag vygeneruje.
4. Po ověření odešli `https://jetoai.cz/sitemap.xml`.
5. Zkontroluj:
   - stránky bez chyb indexace,
   - canonical,
   - pokrytí sitemapy,
   - Core Web Vitals,
   - případné soft 404.
6. Nepoužívej „Request indexing“ hromadně; stačí nové kvalitní URL.

## Seznam Webmaster Tools

Stav: **meta tag je nasazený** (`seznam-wmt` v `app/layout.tsx`), účet je
potřeba ověřit ručně.

1. Přihlas se na [search.seznam.cz](https://search.seznam.cz/).
2. Přidej web `https://jetoai.cz`.
3. Ověř meta tag (už je v HTML) nebo soubor.
4. Odešli sitemapu `https://jetoai.cz/sitemap.xml`.
5. Zkontroluj robots.txt a načtení klíčových stránek.
6. Sleduj, které dotazy přivádějí návštěvníky; podle nich doplňuj obsah.

## Co už je hotové

- `sitemap.xml` s 37 URL, deduplikovaná, bez technických URL.
- `robots.txt` s odkazem na sitemap a zákazem `/api/`, `/apps/`, `/zajem`.
- Kanonické URL, unikátní title/description, H1, JSON-LD.
- Read-only audit: `npm run seo:audit https://jetoai.cz` → 0 problémů.
- Týdenní GitHub Actions audit.

## Co kontrolovat po každém nasazení

```bash
npm run seo:audit https://jetoai.cz
curl -s https://jetoai.cz/robots.txt
curl -s https://jetoai.cz/sitemap.xml | head
```

Ručně: nový detail aplikace, nová kategorie, nový návod, 404 stránka.

## Poznámky

- Search Console API není nastavené; report je jen read-only audit.
- Seznam meta tag se nemění při změně domény; pak je potřeba ověření znovu.
- Preview URL nemají být v sitemapě ani indexované.
