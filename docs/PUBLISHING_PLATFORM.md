# Publikační platforma — hosting na `*.jetoai.cz`

Stav 24. 12. 2026, fáze 1. Hosting **běží v produkci** (Worker, R2, modul
v UCA) a drží dvě testovací aplikace: <https://rozdel-ucet.jetoai.cz/> a
<https://trefa.jetoai.cz/>. DNS celé domény spravuje Cloudflare, viz
[průběh přechodu](HOSTING_OWNER_STEPS.md). Od 25. 12. 2026 dostávají
subdoménu i schválené výtvory uživatelů, viz
[NEW_CREATOR_WORKFLOW.md](NEW_CREATOR_WORKFLOW.md); přímo publikovat smí dál jen majitel.

## Co kde je

| Část | Kde | Úloha |
|---|---|---|
| Publikační služba a API | `universal-content-api`, modul Hosting | vlastníci, subdomény, verze, kontrola souborů, audit, monitoring |
| Worker | `hosting/worker/` | podle subdomény posílá soubory z R2; přes `publish.jetoai.cz` přijímá zápisy z UCA |
| CLI | `hosting/cli.mjs` | publikování z příkazové řádky |
| Nasazení | `hosting/deploy.mjs` | jeden opakovatelný příkaz |
| Testovací aplikace | `hosting/examples/` | kalkulačka „Rozděl účet“ a minihra „Trefa“ |

Podrobnosti API, datového modelu a provozu:
`universal-content-api/docs/HOSTING_MODULE.md`.

```
CLI / budoucí MCP / budoucí web
        │ Bearer token (hosting:manage)
        ▼
UCA: kontrola ZIPu → verze v MySQL ──zápis──▶ publish.jetoai.cz (Worker) ──▶ R2
                                                                             │
návštěvník ──▶ hra.jetoai.cz (tentýž Worker) ◀── ukazatel a soubory ─────────┘
```

Publikování: soubory se nahrají jako nová neměnná verze
(`apps/<app>/<verze>/…`) a teprve pak se jedním zápisem přepne ukazatel
`sites/<subdoména>.json`. Neúplná verze se proto nikdy neukáže. Návrat zpět
je jen další přepnutí ukazatele. R2 je silně konzistentní a ukazatel se čte
při každém požadavku, takže vypnutí platí hned.

## Audit výchozího stavu

- Web: Next.js 15 na Vercelu Pro, bez vlastní databáze. Účty (Google OAuth),
  záznamy, média, moderace i kvóty jsou v UCA (Laravel, MySQL, vlastní VPS).
- Katalog: formulář `/pridat` → UCA záznam `pending` → ruční schválení →
  jeden HTML soubor do 1 MB na `sandbox.jetoai.cz/<slug>/` (nginx, cron po
  minutě). **Tento tok se nezměnil** a na nové platformě nezávisí.
- DNS bylo před nasazením u Wedosu se zapnutým DNSSEC. Od 24. 12. 2026 je
  v Cloudflare (DNSSEC vypnutý); apex, `www` a `sandbox` musí zůstat
  **DNS only**. Změny přes `vedos-dns` se u této domény už neprojeví.
- Cloudflare: před nasazením existoval jen Turnstile.
- MCP server jsme v projektu nenašli. Použitelné hotové části: UCA tokeny se
  scopy, `X-UCA-Identity`, `audit_logs`, `human_requests` (upozornění
  e-mailem) a plánovač.

## Rozhodnutí

1. **Řídicí vrstva je v UCA, ne ve Workeru ani na Vercelu.** Jsou tam
   identity, tokeny, audit i monitoring. Vercel navíc omezuje tělo požadavku
   na 4,5 MB. Nové tabulky vznikly proto, že `records` je obecný JSON bez
   unikátního indexu; souběžnou rezervaci stejné subdomény by neuhlídal.
2. **UCA zapisuje do R2 přes Worker, ne přes S3 klíče.** Majitel vytváří jen
   jeden token, nepřibývá AWS SDK a celý řetězec jde vyzkoušet lokálně.
   Gateway má oprávnění jen na cesty aplikací a R2 ověřuje SHA-256.
3. **Jeden Worker, jeden bucket, jedna trasa `*.jetoai.cz/*`.** Limity tras
   (1 000) a Custom Domains (100) se nás netýkají.
4. **Zóna musí do Cloudflare.** Wildcard Worker potřebuje záznam s proxy.
   Částečný (CNAME) režim je od tarifu Business, samostatná subzóna jen
   Enterprise. Cloudflare for SaaS by šel bez přesunu (100 hostnames zdarma,
   pak 0,10 USD), ale vyžaduje jinou doménu v Cloudflare a DNS záznam pro
   každou aplikaci. Přesun pěti záznamů je jednodušší.
5. **Subdoména se po vypnutí neuvolňuje.** Nikdo tak nepřevezme cizí adresu.
6. **Vynechali jsme:** rozhraní pro `claude_artifact` a `chatgpt_site`
   (sloupec `hosting_type` stačí), vazbu na katalog (přidá se, až bude
   potřeba), dashboard, tarify a SPA přesměrování.

## Bezpečnost

### Závěr k doméně

- **Vlastní aplikace majitele:** `*.jetoai.cz` je s níže popsanou izolací
  v pořádku.
- **Cizí aplikace:** před otevřením veřejného uploadu doporučujeme
  **samostatnou registrovatelnou doménu** (a při větším provozu zápis do
  Public Suffix Listu, který malé a pokusné projekty obvykle odmítá).
  Izolace chrání účty, ale ne pověst domény: jeden phishing může dostat na
  blocklist celé `jetoai.cz` včetně hlavního webu. Do té doby platí
  `HOSTING_ALLOW_USER_IDENTITIES=false`.
- Samostatná doména by navíc umožnila povolit `allow-same-origin`, a tím
  i `localStorage`. Dnes hry ukládající skóre ztrácejí data, nebo bez
  ošetření chyby spadnou. CLI a API na to při publikování upozorní.

### Izolace kódu

Každá odpověď aplikace nese `Content-Security-Policy: sandbox allow-scripts
allow-forms allow-modals allow-pointer-lock` **bez `allow-same-origin`**.
Dokument má neprůhledný origin.

Ověřeno v Chromiu záměrně útočnou aplikací, když měl hlavní web v prohlížeči
platnou session:

| Pokus | Výsledek |
|---|---|
| čtení a zápis `document.cookie` (i pro nadřazenou doménu) | `SecurityError` |
| `localStorage`, registrace service workeru | `SecurityError` |
| `fetch` s cookies, obrázek a odeslání formuláře na hlavní web | zablokováno, nedorazil ani jeden požadavek |
| vlastní moduly, JSON a styly aplikace | fungují |

### Přehled rizik

| Riziko | Opatření | Co zbývá |
|---|---|---|
| Krádež session | host-only `HttpOnly` cookie, neprůhledný origin | – |
| Podvržení cookie nadřazené domény | sandbox zápis zakáže, Worker `Set-Cookie` neposílá | časem přejmenovat na `__Host-jetoai_session` (odhlásí uživatele, proto zatím ne) |
| CSRF | `SameSite=Lax`, požadavky ze sandboxu jsou cross-site, odhlášení jen POST | – |
| CORS `*` u aplikací | jde o veřejné soubory bez cookies; sandbox ho potřebuje pro vlastní moduly | – |
| XSS v aplikaci | zůstane uvnitř aplikace | – |
| Odeslání dat ven | `connect-src 'self'`, `form-action 'none'` | aplikace může přesměrovat sama sebe na cizí adresu |
| Phishing | blokované názvy, `noindex`, okamžité vypnutí | obsah se neposuzuje automaticky → moderace před otevřením |
| ZIP bomba | limit platí pro skutečně přečtená data, počet souborů je omezený | – |
| Path traversal, symlinky, skryté soubory | odmítne je UCA; gateway kontroluje klíč znovu; Worker čte jen cesty z manifestu | – |
| Nebezpečné soubory | seznam povolených přípon, kontrola obsahu, `nosniff` | – |
| Přepsání cizí aplikace | projekt z tokenu, vlastník z identity, cizí aplikace = 404 | – |
| Převzetí subdomény | unikátní index, název se neuvolňuje, wildcard míří na `100::` | – |
| Zneužití DNS | aplikace žádné DNS záznamy nezakládají, API k DNS přístup nemá | – |
| Zahlcení | 600 požadavků/min na IP a aplikaci; tarif Free končí na 100 000 požadavcích denně | vyčerpání limitu vypne do půlnoci UTC všechny aplikace |
| Únik tajných údajů | secret je jen v UCA a ve Workeru, chyby ho neobsahují | – |

## Lokální vývoj

```bash
npm install --prefix hosting/worker
npm run test:hosting          # Worker proti emulaci R2 (workerd) + nástroje
npm run dev --prefix hosting/worker   # http://<subdoména>.jetoai.localhost:8787
```

Pro celý řetězec spusťte UCA s `HOSTING_ENABLED=true`,
`HOSTING_GATEWAY_URL=http://publish.jetoai.localhost:8787`,
`HOSTING_JETOAI_DOMAIN=jetoai.localhost` a stejným `HOSTING_GATEWAY_TOKEN`
(min. 32 znaků) jako `wrangler dev --var GATEWAY_TOKEN:…`. CLI nasměrujete
přes `JETOAI_PUBLISH_API`.

## Publikování

```bash
npm run publish:app -- check moje-hra
npm run publish:app -- publish ./dist moje-hra --name "Moje hra"
npm run publish:app -- status moje-hra
npm run publish:app -- rollback moje-hra
npm run publish:app -- deactivate moje-hra
```

Vstupem je HTML soubor, složka s `index.html`, nebo ZIP. Limit je 5 MB po
rozbalení a 100 souborů. Skripty z CDN a volání cizích serverů nefungují.

## Nasazení a proměnné

`node hosting/deploy.mjs` zkontroluje DNS, založí bucket, nasadí Worker,
nastaví UCA, publikuje testovací aplikace a ověří, že hlavní web, sandbox
i MX zůstaly beze změny.

| Hodnota | Kde |
|---|---|
| `CLOUDFLARE_API_TOKEN` | `~/.config/jetoai/cloudflare.env` |
| secret gateway (vygeneruje skript) | `~/.config/jetoai/hosting-gateway-token`, Worker secret, `.env` UCA |
| publikační token (vytvoří skript) | `~/.config/jetoai/publish-token` |

Skript proti skutečnému Cloudflare účtu ještě neběžel. Ověřená je jen jeho
logika DNS a chování bez tokenu.

**Rollback:** `HOSTING_ENABLED=false` v UCA zastaví publikování. Smazání
wildcard záznamu v Cloudflare vypne všechny aplikace; hlavní web se nedotkne.

## Náklady

Ceník ověřen 24. 12. 2026. R2 Standard: 10 GB, 1 mil. zápisů a 10 mil. čtení
měsíčně zdarma, pak 0,0185 USD/GB (cena od 1. 1. 2027), 4,50 a 0,36 USD za
milion. Přenos dat je zdarma. Workers Free: 100 000 požadavků denně. Workers
Paid: 5 USD měsíčně, v ceně 10 mil. požadavků a 30 mil. ms CPU, pak 0,30
a 0,02 USD za milion.

**Úložiště** (5 MB na verzi, USD měsíčně):

| Aplikací | 1 verze | 3 verze (náš strop) |
|---|---|---|
| 100 | 0 (0,5 GB) | 0 (1,5 GB) |
| 1 000 | 0 (5 GB) | 0,09 (15 GB) |
| 2 000 | 0 (10 GB) | 0,37 (30 GB) |
| 10 000 | 0,74 (50 GB) | 2,59 (150 GB) |

**Provoz** při 5 souborech na návštěvu, 1,3 čtení R2 a 2 ms CPU na požadavek
(předpoklady, ne měření):

| Požadavků měsíčně | Například | Požadavky | Výpočty | Čtení R2 | Celkem |
|---|---|---|---|---|---|
| 150 tis. | 100 aplikací × 300 návštěv | 0 | 0 | 0 | **0** |
| 1,5 mil. | 1 000 × 300, nebo 10 000 × 30 | 0 | 0 | 0 | **0** |
| 3 mil. | 2 000 × 300 | 5 (na hraně Free) | 0 | 0 | **5** |
| 15 mil. | 10 000 × 300, nebo 1 000 × 3 000 | 6,50 | 0 | 3,42 | **9,92** |
| 30 mil. | 2 000 × 3 000 | 11 | 0,60 | 10,44 | **22** |
| 150 mil. | 10 000 × 3 000 | 47 | 5,40 | 66,60 | **119** |

- **Přenos dat:** 0 USD.
- **Monitoring:** nejvýš 7 200 kontrol denně, tedy 7 % limitu Free.
- **Zálohy:** metadata jsou v MySQL, kterou zálohuje VPS. Soubory v R2 druhou
  kopii nemají; pro cizí aplikace ji bude potřeba doplnit.
- **Doména pro cizí obsah:** jednotky až desítky USD ročně, zatím nekoupená.
- Co v tabulce není a u veřejné platformy převáží: moderace, řešení
  zneužití, podpora a případně platební poplatky.

Pojistky: tarif Free se zastaví, místo aby účtoval. R2 je placené podle
spotřeby, proto UCA odmítne nové verze nad 9 GB (`HOSTING_MAX_TOTAL_BYTES`).
To stačí zhruba na 600 aplikací po 5 MB se třemi verzemi. V Cloudflare lze
navíc zapnout e-mailové upozornění na útratu.

## Budoucí MCP server

MCP server bude tenká vrstva nad stejným API, žádný druhý hosting:

| Nástroj | API |
|---|---|
| `check_subdomain` | `GET /subdomains/{name}` |
| `prepare_app` | `POST /apps` |
| `publish_app`, `update_app` | `POST /apps/{subdomain}/publish` |
| `list_my_apps` | `GET /apps` |
| `unpublish_app` | `POST /apps/{subdomain}/deactivate` |

- **Přihlášení:** OAuth 2.1 přes stávající Google účty JeToAI. Server z tokenu
  odvodí identitu a pošle ji UCA v `X-UCA-Identity`. Claude podle dokumentace
  podporuje OAuth i dynamickou registraci klienta.
- **Přenos obsahu:** MCP server nevidí konverzaci ani artefakty. Model musí
  HTML předat jako text v argumentu nástroje; to funguje obecně, ale u větších
  aplikací je to pomalé a může se zkrátit. Proto má `publish_app` přijmout
  i mapu `cesta → text` a u velkých vstupů nabídnout jednorázovou adresu pro
  nahrání. ChatGPT má pro soubory `openai/fileParams`, ale chování popisují
  jen fóra a cizí SDK, takže ho musíme před použitím vyzkoušet.
- **Potvrzení:** publikování vždy ukáže adresu a čeká na souhlas uživatele.

## Claude Artifacts a ChatGPT Sites

Průzkum oficiální dokumentace 24. 12. 2026. **Prakticky jsme nevyzkoušeli nic.**

| | Claude Artifacts | ChatGPT Sites |
|---|---|---|
| Veřejný odkaz | ano, bez přihlášení | ano, výchozí je soukromý |
| Tarify | sdílení všude s omezeními, u firem rozhoduje správce | Plus, Pro, Business, Enterprise; ne Free a Go |
| Vlastní doména | není zmíněná | ano, apex i subdoména, ověření TXT; na Enterprise při spuštění ne |
| Vložení do webu | jen starší chatové artefakty, autor vyplní Allowed domains | není zmíněné |
| Aktualizace | Claude Code publikuje na stejnou adresu | nová verze se nasazuje ručně, lze se vrátit |
| Čí účet se používá | funkce s Claude jdou na účet návštěvníka | veřejný web účet nepotřebuje |
| API pro publikování | není zdokumentované | není zdokumentované |
| Cena | součást tarifu | hosting zdarma do 31. 1. 2027, další cena není uvedená |

**Co z toho plyne (předpoklady):**

- `claude_artifact` může být jen odkaz nebo iframe a autor musí `jetoai.cz`
  povolit sám. Zápis domény se zástupným znakem dokumentace neřeší.
- `chatgpt_site` na `hra.jetoai.cz` by znamenal zapsat do naší DNS záznamy,
  které zadá uživatel. Explicitní záznam má přednost před wildcardem, takže to
  jde technicky. Než to nabídneme, musíme řešit převzetí subdomény po zrušení
  webu a omezit povolené cíle.
- Automatizovat se dnes nedá ani jedno. Nejjednodušší cesta je nechat AI
  zdrojový kód exportovat a publikovat ho jako `cloudflare_static`.

Zdroje: [Artifacts](https://support.claude.com/en/articles/9547008-publishing-and-sharing-artifacts),
[Artifacts v Claude Code](https://code.claude.com/docs/en/artifacts),
[ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-managing-chatgpt-sites),
[Workers – limity](https://developers.cloudflare.com/workers/platform/limits/),
[Workers – ceník](https://developers.cloudflare.com/workers/platform/pricing/),
[R2 – ceník](https://developers.cloudflare.com/r2/pricing/),
[wildcard DNS](https://developers.cloudflare.com/dns/manage-dns-records/reference/wildcard-dns-records/),
[CNAME režim](https://developers.cloudflare.com/dns/zone-setups/partial-setup/),
[Public Suffix List](https://github.com/publicsuffix/list/wiki/guidelines).

## Aplikace z katalogu na vlastní subdoméně

V `app/lib/catalog.ts` má taková aplikace `play.kind: "hosted"` a adresu
`https://<subdoména>.jetoai.cz/`. Zdroj zůstává v `public/apps/<slug>/`, ale
sama úprava v repozitáři se na subdoméně **neprojeví**, je nutné ji publikovat:

```bash
npm run publish:app -- publish public/apps/rozpocet-domacnosti/index.html rozpocet-domacnosti
```

Od 25. 12. 2026 takto běží všech pět redakčních aplikací: Rozpočet domácnosti,
Pavouk turnaje, Paletové studio, Snake Neon a kvíz Je to AI.

Změnu souborů v `public/apps/` po pushi do `main` publikuje workflow
`.github/workflows/publish-apps.yml` (skript `hosting/publish-own.mjs`). Potřebuje
secret `JETOAI_PUBLISH_TOKEN` v GitHubu (UCA token `hosting-github-actions`). Publikovat lze i
ručně. Bere jen změněné aplikace, vypnutou nezapne. Ověřeno 25. 12. 2026.

## Další fáze

1. ~~Nasazení na skutečné subdomény.~~ Hotovo 24. 12. 2026.
2. Samostatná doména pro cizí aplikace. Majitel se 25. 12. 2026 rozhodl začít
   na `jetoai.cz` a přesunout je později.
3. Moderace, nahlášení zneužití a záloha R2, potom otevření přihlášeným
   uživatelům.
4. MCP server s OAuth.
5. Externí typy hostování, pokud o ně bude zájem.
6. Zkušební doba a platby.
