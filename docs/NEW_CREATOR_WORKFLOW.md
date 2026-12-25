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
                                subdoména do 1 min,     ◄───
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

Kontrolou projde, ale nebude fungovat: `localStorage` (uložené skóre) a v rámu
katalogu také `alert()` a tisk.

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
5. Nastavte `approved`, nebo `rejected`.

## 6. Po rozhodnutí

| | Schváleno | Zamítnuto |
|---|---|---|
| HTML soubor | do 1–2 minut na `<adresa>.jetoai.cz` | zůstává neveřejný |
| Katalog | zhruba do minuty na `/aplikace/<název>` | nic |
| E-mail tvůrci | automaticky, do 10 minut | automaticky „potřebuje úpravu“, bez důvodu |
| Další krok tvůrce | sdílí odkaz | upraví v `/moje` a odešle znovu |

Konkrétní důvod zamítnutí musí majitel napsat sám, systém ho neposílá.

## 7. Název a adresa

Název se nikdy nemění, ani když ho už někdo použil. Jedinečná je jen adresa
(`app/lib/app-slug.ts`):

| Výtvor | Název v katalogu | Adresa |
|---|---|---|
| první | Piškvorky | `/aplikace/piskvorky` |
| další se stejným názvem | Piškvorky | `/aplikace/piskvorky-57` (číslo záznamu) |

- Adresu drží výtvory čekající na kontrolu a schválené. Koncepty a zamítnuté ne,
  u nich se obsazenost ověří znovu při odeslání.
- Nová verze i přejmenovaný schválený výtvor si adresu ponechají.
- Nové adresy mají nejvýš 40 znaků a vynechávají vyhrazená slova, protože
  slouží i jako subdoména: `piskvorky-57.jetoai.cz`. Hra „2048“ dostane adresu
  `aplikace-2048`, subdoména nesmí být jen z číslic.

## 8. Nová verze

Tvůrce otevře `/moje` → **Upravit**, nahraje nový soubor a odešle. U schválené
aplikace zůstává stará verze veřejná, dokud majitel neschválí novou. Do limitu
publikací se nová verze nepočítá.

## 9. Vlastní adresa `název.jetoai.cz`

Od 25. 12. 2026 dostane každá schválená HTML aplikace vlastní subdoménu. Tvůrce
pro to nic nedělá.

1. Po schválení UCA do minuty publikuje soubor na `https://<adresa>.jetoai.cz/`
   (`artisan hosting sync`) a zapíše adresu k výtvoru.
2. Katalog ji pak spouští odtud. Do té doby, nebo když se publikování
   nepovede, použije `sandbox.jetoai.cz/<adresa>/`.
3. Po zamítnutí nebo smazání se subdoména do minuty vypne.

Aplikace běží izolovaně: nemá přístup k přihlášení, cookies ani datům webu
a nic neposílá na cizí servery.

**Vědomé riziko (rozhodnutí majitele z 25. 12. 2026):** cizí aplikace běží pod
hlavní doménou. Kdyby se mezi ně dostala podvodná stránka, mohou prohlížeče
varovat před celou `jetoai.cz`. Chrání před tím ruční schvalování. Později se
počítá s přesunem na samostatnou doménu.

**Podezřelá aplikace:** výtvor v UCA hned zamítněte. Pro okamžité vypnutí
a trvalé zablokování adresy spusťte na serveru
`php8.4 artisan hosting suspend <adresa> --reason="phishing"` a výtvor také zamítněte.

## Známá omezení

1. **Obecná chyba při odmítnutí souboru.** Tvůrce se nedozví, co přesně vadí.
2. **Nahrává se jen jeden soubor,** ne ZIP ani odkaz k automatickému převodu.
3. **Důvod zamítnutí** se tvůrci neposílá.

## Doporučené pořadí vylepšení

1. Konkrétní hláška „řádek 12: Google Fonts“ a hned u ní prompt na opravu.
2. Pole pro důvod zamítnutí, které se pošle v e-mailu.
3. ZIP s více soubory.
4. Samostatná doména pro cizí aplikace.
