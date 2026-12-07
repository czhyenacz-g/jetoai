# Hosting HTML aplikací — prověření

Stav: veřejné nahrávání HTML je **vypnuté**. Tento dokument je návrh
bezpečného řešení, ne hotová implementace. Nic se v produkci nemění.

## Co je potřeba izolovat

Nedůvěryhodný HTML soubor je statický soubor, který spouští JavaScript
v prohlížeči návštěvníka. Na serveru se nevykonává, ale nesmí:

- běžet pod doménou UCA, adminu nebo auth,
- číst cookies jiných projektů,
- přistupovat k interním API nebo databázi,
- načítat externí zdroje a odesílat data,
- přesměrovávat hlavní stránku nebo otevírat okna,
- být indexovaný vyhledávači.

## Varianta A — vlastní VPS, samostatná registrovatelná doména

### Architektura

```
<samostatna-domena>  →  nginx (statické soubory, bez PHP)
                          └── /srv/jetoai-sandbox/current/  (read-only pro nginx)
                                └── verze/<hash>/index.html
```

- **Preferovaně samostatná registrovatelná doména** (např. `jetoai-apps.com`),
  ne subdoména `jetoai.cz`. Získá vlastní cookie jar, vlastní HSTS a menší
  dopad případného úniku. Doménu zatím nekupovat; je to součást rozhodnutí
  před zapnutím.
- Subdoména `sandbox.jetoai.cz` je jen záložní varianta, pokud samostatná
  doména není schválena.
- **Samostatný Unix uživatel** `jetoai-sandbox`, bez shellu, bez přístupu
  k UCA, MySQL, PHP-FPM a domácím adresářům.
- **Žádný PHP handler**, žádný rewrite do Laravelu, žádný přístup k DB.
- **Vlastní nginx server block** s rootem mimo webroot ostatních projektů.
- **Read-only** soubory pro nginx; zápis jen přes schvalovací skript.
- **Verzované adresáře** a atomický přepínač `current` (symlink).
- **Žádné cookies** na sandbox doméně; hlavní web nesmí nastavovat
  `Domain=.jetoai.cz`.
- **TLS** přes certbot, samostatný certifikát.

### Povinné hlavičky

```nginx
add_header Content-Security-Policy "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer" always;
add_header X-Robots-Tag "noindex, nofollow" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

Politika musí platit i při přímém otevření URL, ne jen v iframe.

### Pipeline nahrání a schválení

1. Tvůrce nahraje **jeden** `index.html` do karantény (mimo webroot).
2. Server zkontroluje velikost (max. 1 MB), kódování UTF-8, žádný ZIP.
3. Automatická kontrola: žádné externí `src`/`href`, žádné `fetch`,
   `XMLHttpRequest`, `WebSocket`, formuláře, iframe, top navigace.
4. Ruční moderace: obsah, práva, phishing, zavádějící tvrzení.
5. Po schválení se soubor zkopíruje do nové verze a přepne `current`.
6. Předchozí verze zůstává pro rollback; veřejná je jen aktuální.

### Omezení

- Sdílí kernel, síť a VPS s UCA. Pro statický soubor je to přijatelné,
  ale není to hard multi-tenant izolace.
- Browser-side riziko (exploit prohlížeče, phishing) zůstává; řeší ho
  CSP, sandbox a moderace, ne server.
- Pro vyšší záruku použít samostatný malý VPS, kontejner nebo externí
  izolovaný hosting.

## Varianta B — externí izolovaný hosting

- Cloudflare R2 + Worker nebo jiný statický hosting na samostatné doméně.
- Dobrá izolace od VPS, ale další služba a závislost.
- Vhodné, pokud nechceme na VPS otevírat další útočnou plochu.

## Doporučení

Pro současnou etapu:

1. **Nezapínat HTML upload.** Externí aplikace na vlastní URL stačí.
2. Nejprve dokončit Turnstile a účty.
3. Až bude reálný zájem, zvolit:
   - vlastní VPS + samostatná registrovatelná doména (preferované dle
     strategie, nižší náklad, ale nutná pečlivá konfigurace), nebo
   - externí izolovaný hosting, pokud chceme přísnější oddělení.
4. Před zapnutím provést bezpečnostní testy: cookies, parent document,
   externí requesty, přesměrování, popupy, formuláře, indexace.
5. Do té doby zůstává `NEXT_PUBLIC_HTML_HOSTING_ENABLED=false`.

## Co je potřeba ručně

- DNS záznam samostatné domény u Wedosu (A na VPS).
- Nginx vhost a certifikát.
- Systémový uživatel a adresářová práva.
- Schvalovací skript a rollback.
- Testovací aplikace a bezpečnostní testy.
- Rozhodnutí, zda VPS, nebo externí hosting.

## Co nedělat

- Neservírovat HTML z `content-api.darbujan.com`.
- Nedávat sandbox do stejného document rootu jako UCA.
- Nepovolit PHP, databázi ani přístup k interním API.
- Nespoléhat jen na kontrolu zakázaných řetězců v HTML.
- Nezapínat upload před testy izolace.
