# Nový tvůrce: od aplikace z Claude nebo ChatGPT po katalog

Stav 25. 12. 2026, popsáno podle skutečného kódu. Technické detaily:
[PUBLISHING_WIZARD.md](PUBLISHING_WIZARD.md), [PUBLISHING.md](PUBLISHING.md),
[HTML_HOSTING.md](HTML_HOSTING.md), [NOTIFICATIONS.md](NOTIFICATIONS.md).

## Ve zkratce

```
Tvůrce                          JeToAI.cz                     Majitel
1. připraví index.html
2. vyplní průvodce /pridat
3. přihlásí se přes Google
4. nahraje soubor a obrázek
5. odešle ───────────────────►  kontrola, uložení neveřejně
                                e-mail majiteli ───────────►  6. vyzkouší v UCA
                                                              7. schválí / zamítne
                                sandbox do 1 min,       ◄───
                                katalog zhruba do 1 min
8. dostane e-mail  ◄──────────  do 10 min
```

Bez schválení majitelem se nic nezveřejní.

## 1. Co má tvůrce v ruce

| Odkud | Co má | Co s tím |
|---|---|---|
| Claude, HTML artifact | HTML kód | Stáhnout jako `index.html`, nahrát soubor |
| Claude, React artifact | Kód komponenty, ne stránku | Nejdřív převést exportním promptem |
| Claude, zveřejněný odkaz | Adresu na claude.ai | Vložit jako externí adresu, pokud se otevře bez přihlášení |
| ChatGPT, canvas nebo kód v chatu | HTML, nebo React kód | HTML uložit jako `index.html`, React převést promptem |
| ChatGPT, jiný sdílený odkaz | Adresu | Jako externí adresa, pokud se otevře bez přihlášení |
| Jiný hosting | Adresu `https://` | Vložit jako externí adresu |

**Exportní prompt** má tlačítko „Kopírovat exportní prompt“ v kroku 3 průvodce
a na `/chatgpt`. Tvůrce ho vloží do stejného chatu, kde aplikace vznikla. AI
z ní udělá jeden samostatný soubor a připraví i název, popisy a návod.

**Doporučená cesta je soubor.** Aplikace pak běží přímo na stránce katalogu.
Externí odkaz se otevírá v nové kartě a může kdykoli přestat fungovat.

## 2. Co musí soubor splnit

- jeden HTML soubor, nejvýš 1 MB, UTF-8,
- veškeré CSS a JavaScript uvnitř,
- obrázky vložené přímo v souboru (`data:`) nebo jako SVG.

Server odmítne soubor, který obsahuje:

- adresu `http://` nebo `https://` kdekoli v kódu, i v komentáři nebo odkazu
  (výjimka: jmenné prostory SVG a MathML z `www.w3.org`),
- `<script src>`, `<link href>`, `@import`, tedy i Google Fonts, Tailwind
  a React z CDN,
- `fetch(`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`,
- `<form>`, `<iframe>`, `<object>`, `<embed>`,
- `eval(`, `window.open(`, `document.cookie`, `top.location`, `parent.location`.

Kontrolou projde, ale nebude fungovat: `localStorage` (uložené skóre), zvuky
a videa v souboru, `alert()` a tisk.

## 3. Průvodce `/pridat`

| Krok | Co tvůrce udělá | Povinné |
|---|---|---|
| 1 Nápad | aplikace nebo hra, název, jedna věta | název od 3 znaků, věta 20–160 |
| 2 Přihlášení | účet Google | ano; přihlášeným se přeskočí |
| 3 Aplikace | „Mám vlastní HTML soubor“, nebo externí adresa | jedno z toho |
| 4 Prezentace | hlavní obrázek nebo náhled z YouTube | ano, do 2 MB; screenshoty (3), GIF a video jsou navíc |
| 5 Detaily | kategorie, AI nástroje, popis, návod, zájem o prodej | popis od 80 znaků, návod od 30 |
| 6 Náhled | kontrola karty, tři souhlasy, ochrana proti botům | ano |

- Texty se průběžně ukládají v prohlížeči a přihlášení přežijí. Vybrané soubory
  se po obnovení stránky musí zvolit znovu.
- Všechny soubory dohromady smějí mít 4 MB.
- Limity: 1 výtvor denně na účet, 3 pokusy za hodinu z jedné IP adresy, 40
  výtvorů ve frontě celkem. V zaváděcím režimu je publikování zdarma.

## 4. Co se stane po odeslání

1. Server znovu zkontroluje přihlášení, ochranu proti botům, texty, obrázky a HTML.
2. V UCA vznikne záznam `pending`, soubory jsou neveřejné.
3. Majitel dostane e-mail „Nový výtvor ke kontrole“.
4. Tvůrce v **Moje výtvory** (`/moje`) vidí stav **Čeká na kontrolu**.

## 5. Kontrola majitelem

<https://content-api.darbujan.com/admin> → projekt `jetoai` → `apps` → `pending`

1. HTML soubor stáhněte a projděte jako text. **Neotevírejte ho v prohlížeči,
   kde jste přihlášeni do administrace.** Na vyzkoušení použijte anonymní okno.
2. Dělá aplikace to, co popis slibuje? Funguje na mobilu?
3. Nevydává se za banku, úřad, známou značku ani přihlašovací stránku?
4. Sedí obrázky a má tvůrce zřejmě práva k obsahu?
5. **Nemá stejný název jako jiný schválený výtvor?** Viz známá omezení.
6. Nastavte `approved`, nebo `rejected`.

## 6. Po rozhodnutí

| | Schváleno | Zamítnuto |
|---|---|---|
| HTML soubor | do 1 minuty na `sandbox.jetoai.cz/<název>/` | zůstává neveřejný |
| Katalog | zhruba do minuty na `/aplikace/<název>` | nic |
| E-mail tvůrci | automaticky, do 10 minut | automaticky „potřebuje úpravu“, bez důvodu |
| Další krok tvůrce | sdílí odkaz | upraví v `/moje` a odešle znovu |

Konkrétní důvod zamítnutí musí majitel napsat sám, systém ho neposílá.

## 7. Nová verze

Tvůrce otevře `/moje` → **Upravit**, nahraje nový soubor a odešle. U schválené
aplikace zůstává stará verze veřejná, dokud majitel neschválí novou. Do limitu
publikací se nová verze nepočítá.

## 8. Vlastní adresa `název.jetoai.cz`

Aplikace od uživatelů ji **nedostávají**, běží na `sandbox.jetoai.cz/<název>/`.
Je to záměr: podvodná stránka na subdoméně by mohla poškodit pověst celé
`jetoai.cz`. Předpokladem je samostatná doména pro cizí aplikace, viz
[PUBLISHING_PLATFORM.md](PUBLISHING_PLATFORM.md). Redakční aplikace vlastní
adresu mají a publikují se automaticky po pushi do `main`.

## Známá omezení

1. **Dva výtvory se stejným názvem.** Adresa vzniká jen z názvu a jedinečnost
   nikdo nekontroluje. Po schválení druhého by si oba přepisovaly soubor
   v sandboxu a katalog by ukázal jen jeden. Do opravy to hlídá majitel.
2. **Obecná chyba při odmítnutí souboru.** Tvůrce se nedozví, co přesně vadí.
3. **Nahrává se jen jeden soubor,** ne ZIP ani odkaz k automatickému převodu.
4. **Důvod zamítnutí** se tvůrci neposílá.

## Doporučené pořadí vylepšení

1. Jedinečná adresa výtvoru (oprava omezení 1).
2. Konkrétní hláška „řádek 12: Google Fonts“ a hned u ní prompt na opravu.
3. Pole pro důvod zamítnutí, které se pošle v e-mailu.
4. Samostatná doména, vlastní adresy a ZIP pro cizí aplikace.
