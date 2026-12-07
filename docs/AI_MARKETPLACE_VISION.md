# Vize AI tržiště

## Proč

Lidé dnes vytvářejí aplikace a hry s AI za hodiny, ne měsíce. Chybí místo,
kam je přirozeně přinesou: jednoduché publikování, rychlé vyzkoušení,
důvěryhodná moderace a postupně i možnost prodeje.

JeToAI.cz chce být tím místem. Ne další velký portál, ale praktický katalog
s lidským schválením a bezpečným spouštěním.

## Inspirace

- **YouTube** — objevování, vizuální karty, okamžité použití.
- **itch.io** — nízká bariéra publikování a hraní v prohlížeči.
- **App Store** — katalog, kategorie, budoucí obchodní model.
- **StreamerSetup.cz** — grafická kvalita, katalogové komponenty, SEO.

## Uživatelské cesty

### Tvůrce

1. Vytvoří aplikaci v ChatGPT/Claude.
2. Přijde na JeToAI.cz, přečte App Standard.
3. Odešle formulář s videem a obrázkem.
4. Po schválení dostane veřejnou stránku a profil.
5. Sleduje zájem, případně dostane obchodní poptávku.
6. Později může výtvor prodat nebo licencovat.

### Návštěvník

1. Přijde z vyhledávání na konkrétní problém („turnajový pavouk“).
2. Otevře detail, přečte si data a bezpečnost.
3. Spustí aplikaci v sandboxu nebo v nové kartě.
4. Objeví související výtvory.

### Zájemce o obchod

1. Na detailu klikne „Mám zájem“.
2. Pošle typ zájmu, orientační nabídku a kontakt.
3. JeToAI.cz předá poptávku autorovi.
4. Strany se domluví, provize 10 % se sjedná předem.

## Produktové zásady

- **Tvůrce nesmí být potrestán za koncept.** Rozpracovaný nebo zamítnutý
  návrh nesmí spotřebovat bezplatnou publikaci.
- **Aktualizace je zdarma.** Lidé mají opravovat chyby bez strachu.
- **Bezpečnost je výchozí.** Neznámý kód nikdy neběží v kontextu účtu.
- **Moderace je lidská.** Automatika pomáhá, ale nerozhoduje o lidech.
- **Žádná falešná čísla.** Skutečná spuštění, skutečné poptávky.
- **Kontakty jsou soukromé.** E-mail tvůrce není veřejný.

## Monetizace

Krátkodobě: affiliate příjmy, které už web má, a zaváděcí publikování zdarma.
Střednědobě: platba za další publikace (1 EUR nebo balíček), provize
z obchodů. Dlouhodobě: licencování, zdrojový kód, hosting, cloudová paměť.

Každý krok musí mít ověřenou ekonomiku a právní základ. Mikroplatba 1 EUR
nemusí být ekonomická; balíček je přijatelnější.

## Technický směr

- Next.js + UCA jako obsahová vrstva.
- Uživatelské HTML na oddělené doméně, R2/Workers, CSP sandbox.
- Účty přes Google OAuth, session HMAC, žádná vlastní hesla.
- Platební provider až po účtech a právní kontrole.
- Memory API až po stabilním katalogu.

## Měření úspěchu

- Kolik tvůrců dokončí formulář.
- Kolik aplikací se skutečně spustí.
- Kolik návštěvníků se vrací.
- Kolik poptávek je vážných.
- Kolik příjmů pokryje náklady.
- Jak rychlá je moderace.

## Co teď neděláme

Plnohodnotné tržiště, automatické výplaty, úschovu peněz, vlastní peněženku,
sociální síť, komentáře, chat, video hosting a doporučovací algoritmy.
Prioritou je kvalitní katalog a první skutečný tvůrce.
