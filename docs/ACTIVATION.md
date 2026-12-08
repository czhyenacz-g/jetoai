# Aktivace prvního externího tvůrce

Google OAuth i Cloudflare Turnstile jsou **nakonfigurované v produkci**
(Client ID, Client Secret, SESSION_SECRET, Site Key a Secret Key jsou ve
Vercelu). Veřejné publikování je aktivní. Automatizovaný headless test
nemůže vyřešit Cloudflare managed challenge; finální pozitivní test proveď
v běžném prohlížeči.

## 1. Google OAuth — hotovo

Client ID, Client Secret a SESSION_SECRET jsou nastavené ve Vercel
Production. Redirect URI v Google console je
`https://jetoai.cz/api/auth/google/callback`. Ověřeno, že konfigurační JSON
má přesně tuto redirect URI.

Branding stránky pro Google:

- Zásady ochrany osobních údajů:
  `https://jetoai.cz/zasady-ochrany-osobnich-udaju`
- Podmínky používání:
  `https://jetoai.cz/podminky-pouziti`

## 2. Cloudflare Turnstile — hotovo

- Widget je vytvořený, oba klíče jsou ve Vercelu Production.
- Server odmítá chybějící i neplatný token (400).
- Testovací klíče prošly celým E2E tokem; produkční widget v headless
  prohlížeči challenge nevyřeší, což je očekávané.
- Finální pozitivní test: otevři `/pridat` v běžném prohlížeči, přihlas se,
  projdi průvodce a zkontroluj, že se Turnstile widget zobrazí a odešle.

## 3. Search Console a Seznam

**Proč to nejde automaticky:** vyžaduje přihlášení do účtu Google Search
Console / Seznamu. Doména už má v DNS Google TXT záznam
`google-site-verification=osIR…`, takže ověření je připravené.

**Google:** https://search.google.com/search-console
1. Add property → Domain `jetoai.cz` (TXT už existuje) nebo URL prefix.
2. Odeslat sitemapu `https://jetoai.cz/sitemap.xml`.
3. Zkontrolovat pokrytí a případné chyby.

**Seznam:** https://search.seznam.cz/
1. Přidat web `https://jetoai.cz`.
2. Ověřit meta tag `seznam-wmt` (už je v HTML).
3. Odeslat sitemapu.

**Co udělám potom automaticky:** spustím `npm run seo:audit` a zkontroluji
produkční sitemapu, robots a indexační meta.

## 4. Co už není potřeba dělat

- HTML sandbox je hotový na `https://sandbox.jetoai.cz`.
- DNS, TLS, nginx, cron a UCA export jsou nastavené.
- E-mailové notifikace jsou napojené a testované.
- UCA identity, ACL, karanténa a retence jsou hotové.
- Vercel Pro je ověřený.
- Šestikrokový průvodce, `/chatgpt` a HTML sandbox jsou hotové.
- Google OAuth credentials jsou nastavené v produkci.

## 5. Po aktivaci

Až owner dodá čtyři hodnoty výše, agent dokončí:

1. nastavení env a deployment,
2. reálný Google login test,
3. Turnstile negativní i pozitivní test,
4. E2E test s testovací HTML hrou,
5. kontrolu, že se hra po schválení objeví v sandboxu,
6. úklid testovacích dat,
7. finální produkční report.
