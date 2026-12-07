# Aktivace prvního externího tvůrce

Vše ostatní je hotové. Veřejné publikování drží zavřené pouze chybějící
Google OAuth a Cloudflare Turnstile credentials. Agent k nim nemá přístup:
na stroji není Google Cloud session, Cloudflare API token ani přihlášený
prohlížeč.

## 1. Google OAuth

**Proč to nejde automaticky:** vytvoření OAuth klienta vyžaduje přihlášení
do Google Cloud Console a potvrzení consent screenu; na stroji není žádná
aktivní session ani service account.

**Odkaz:** https://console.cloud.google.com/apis/credentials

**Postup:**

1. Vytvoř/vyber Google Cloud projekt.
2. APIs & Services → OAuth consent screen:
   - External, název `JeToAI.cz`, support e-mail `info@jetoai.cz`.
   - Scopes: `openid`, `email`, `profile`.
3. Credentials → Create credentials → OAuth client ID → Web application.
4. Authorized JavaScript origins: `https://jetoai.cz`
5. Authorized redirect URI:
   `https://jetoai.cz/api/auth/google/callback`
6. Zkopíruj Client ID a Client Secret.

**Potřebné údaje:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

**Bezpečné nastavení:** spusť z kořene repa:

```bash
GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... \
TURNSTILE_SITE_KEY=... TURNSTILE_SECRET_KEY=... \
./scripts/activate-production.sh
```

Skript vygeneruje `SESSION_SECRET`, nastaví Vercel env jako sensitive a
nasadí produkci. Hodnoty se nikam nelogují.

**Co udělám potom automaticky:** ověřím login, `/moje`, koncept, odeslání,
schválení a zobrazení v katalogu; případné chyby opravím.

## 2. Cloudflare Turnstile

**Proč to nejde automaticky:** není dostupný Cloudflare účet/API token ani
přihlášená session.

**Odkaz:** https://dash.cloudflare.com/?to=/:account/turnstile

**Postup:**

1. Add widget → název `JeToAI.cz`.
2. Hostnames: `jetoai.cz`, `www.jetoai.cz`.
3. Widget mode: Managed.
4. Zkopíruj Site Key a Secret Key.

**Potřebné údaje:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY`,
`TURNSTILE_SECRET_KEY`.

**Bezpečné nastavení:** stejný `activate-production.sh` výše.

**Co udělám potom automaticky:** ověřím, že bez tokenu server odmítne
(400), s tokenem projde, a že se veřejné nahrávání otevřelo.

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
- Šestikrokový průvodce a `/chatgpt` jsou hotové.

## 5. Po aktivaci

Až owner dodá čtyři hodnoty výše, agent dokončí:

1. nastavení env a deployment,
2. reálný Google login test,
3. Turnstile negativní i pozitivní test,
4. E2E test s testovací HTML hrou,
5. kontrolu, že se hra po schválení objeví v sandboxu,
6. úklid testovacích dat,
7. finální produkční report.
