# HTML hosting — skutečný stav

Stav 7. 12. 2026: **HTML sandbox je technicky aktivní** na
`https://sandbox.jetoai.cz`. Veřejné nahrávání HTML v průvodci je ale
zavřené, dokud nejsou zapnuté Google OAuth a Turnstile. `apps` kolekce
zůstává u médií private do schválení.

## Architektura

```
UCA (VPS)                          sandbox (stejný VPS)
  ├─ private media role html-app  →  cron sandbox:sync-html (1 min)
  ├─ record approved?                 └─ /srv/jetoai-sandbox/apps/<slug>/index.html
  └─ record pending/rejected?             nginx, bez PHP
       └─ sync soubor odstraní             https://sandbox.jetoai.cz/<slug>/
```

- UCA zůstává zdrojem pravdy. HTML soubor je privátní médium `html-app`.
- Veřejný web se nasadí až po schválení recordu.
- Zamítnutí, návrat do pending nebo smazání soubor z veřejného adresáře
  odstraní (do 1 minuty).
- Do sandboxu se kopíruje jen jediný `index.html`, nikdy celý UCA storage.

## DNS a TLS

- `sandbox.jetoai.cz` má explicitní A `178.104.20.225` u Wedosu.
- Původní divoké `*` A záznamy na Wedos parking byly odstraněny, aby
  subdoména spolehlivě mířila na VPS. Ostatní explicitní záznamy zůstaly.
- TLS certifikát: Let's Encrypt, `certbot --nginx`, automatická renew.
- Doména je subdoména `jetoai.cz`, protože nová registrovatelná doména
  by byla nový nákup. Pro produkci je použitelná; samostatná doména je
  preferovaná do budoucna.

## VPS izolace

- systémový uživatel `jetoai-sandbox` (nologin),
- `/srv/jetoai-sandbox` 750 `jetoai-sandbox:www-data`,
- nginx vhost `/etc/nginx/sites-available/jetoai-sandbox`, root
  `/srv/jetoai-sandbox/apps`, žádný PHP handler, žádný přístup k DB,
- soubory 640, adresáře 750, nginx jen čte,
- cron `jetoai-sandbox-sync` každou minutu jako root volá
  `php8.4 artisan sandbox:sync-html jetoai ...`,
- UCA ani ostatní projekty nesdílejí document root.

## Bezpečnostní politiky

Nginx posílá:

```
Content-Security-Policy: sandbox allow-scripts; default-src 'none';
  script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:;
  font-src data:; media-src 'none'; connect-src 'none';
  form-action 'none'; base-uri 'none';
  frame-ancestors https://jetoai.cz https://www.jetoai.cz http://localhost:3000
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
X-Robots-Tag: noindex, nofollow
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

- `sandbox allow-scripts` bez `allow-same-origin` — kód nemá přístup
  k cookies ani parent dokumentu.
- Žádné síťové požadavky, formuláře, popupy ani externí zdroje.
- Hlavní web má `frame-src https://sandbox.jetoai.cz`, aby iframe fungoval.
- Přímé otevření sandbox URL má stejnou politiku.
- HTML prochází statickou kontrolou (velikost, UTF-8, externí odkazy,
  síťová volání, formuláře, iframe) a sandboxem; nejde jen o blacklist.

## Tok publikování HTML

1. Tvůrce v kroku 3 zvolí „Mám vlastní HTML soubor“.
2. Soubor max. 1 MB projde kontrolou a uloží se jako private médium
   `html-app` v UCA.
3. Record je pending; veřejná adresa ještě neexistuje.
4. Moderátor schválí record v UCA Filamentu.
5. Do minuty cron nasadí `index.html` do sandboxu.
6. Detail aplikace v katalogu otevře sandbox v iframe.
7. Při úpravě, zamítnutí nebo smazání se veřejná verze odstraní.

## Ověřeno

- Nginx vrací 200 a CSP sandbox.
- HTML hra se načetla v iframe na detailu; `window.parent.document` vrátil
  `SecurityError`.
- Po schválení se soubor objevil v sandboxu.
- Po zamítnutí sync soubor odstranil a URL vrátila 404.
- UCA testy: HTML médium je private, signed URL vrací `text/plain` a
  `Content-Disposition: attachment`, approve nevytvoří public derivát.

## Omezení a ruční kroky

- Pro plné otevření je potřeba Google OAuth a Turnstile credentials.
- Samostatná registrovatelná doména by byla lepší; vyžaduje nákup, který
  nebyl proveden.
- Sandbox sdílí kernel VPS. Je to statický soubor bez serverového
  vykonávání; pro vyšší izolaci by byl vhodný samostatný malý VPS nebo
  kontejner. Pro tuto etapu je konfigurace dostatečná a testovaná.
- Doporučená retence: při budoucím větším objemu kontrolovat disk a staré
  verze; sync aktuálně drží jen aktuální schválenou verzi.
