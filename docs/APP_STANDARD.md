# JeToAI App Standard 1.0

Veřejná verze: `https://jetoai.cz/app-standard`.

Dokument je psaný tak, aby mu rozuměl člověk i AI agent. Verze 1.0,
aktualizováno 7. 12. 2026.

## Formát

- Preferovaný formát: jediný `index.html`.
- HTML, CSS i JavaScript v jednom souboru.
- UTF-8, bez závislosti na konkrétním serveru.
- Alternativa: externí aplikace na veřejné `https://` adrese.

## Závislosti a síť

- Žádné externí knihovny z CDN.
- Žádná volání externích API z uživatelského kódu.
- Žádné tajné klíče, tokeny ani přihlašovací údaje.
- U hostovaných HTML aplikací žádné síťové požadavky.

## Velikost a výkon

- HTML: max. 1 MB.
- Hlavní obrázek: max. 2 MB.
- Screenshot: max. 2 MB.
- GIF: max. 5 MB.
- Rychlé první vykreslení i na mobilu.

## Chování

- Responzivní rozvržení.
- Ovládání klávesnicí i dotykem, kde to dává smysl.
- Žádná automatická stahování, vyskakovací okna ani přesměrování.
- Žádné temné vzory, falešná tlačítka ani skryté poplatky.

## Data a soukromí

- Aplikace musí jasně říct, jestli ukládá data.
- Výchozí režim je bez trvalého úložiště.
- `localStorage` není zaručený a nesmí být podmínkou funkce.
- Bez výslovné potřeby a souhlasu žádný přístup ke kameře, mikrofonu a poloze.

## Prezentace

- Hlavní obrázek 16:9, ideálně 1600×900 — povinný při publikaci.
- Až 3 screenshoty nebo 1 GIF — nepovinné.
- YouTube video se skutečnou funkčností — doporučené, nepovinné. U budoucího prodeje bude podmínkou.
- Popis bez přehánění, s uvedením limitů.

## Bezpečné iframe

- `sandbox="allow-scripts"` bez `allow-same-origin`.
- CSP `sandbox allow-scripts; default-src 'none'; …`.
- Žádný přístup k účtům, cookies a datům JeToAI.cz.
- Politika platí i při přímém otevření URL.
- Externí aplikace se otevírají v nové kartě, pokud je nelze bezpečně vložit.

## Publikování

1. Otestuj aplikaci na mobilu i počítači.
2. Připrav hlavní obrázek; screenshoty a video jsou volitelné.
3. Vyplň `/pridat` a odešli ke kontrole.
4. Po schválení se výtvor objeví v katalogu.

## Prompt pro AI agenta

```text
Připrav moji aplikaci jako jediný samostatný HTML soubor index.html
kompatibilní s JeToAI.cz. Veškeré HTML, CSS a JavaScript musí být obsaženy
v jediném souboru. Aplikace musí fungovat bez vlastního backendu, externích
knihoven, externích API, tajných klíčů a externích síťových požadavků.
Maximální velikost souboru je 1 MB. Přizpůsob aplikaci mobilním telefonům
a počítačům. Aplikace bude spuštěna v izolovaném iframe s omezenými
oprávněními. Připrav také název, krátký popis, podrobný popis, návod
k použití a doporučenou kategorii. Nepředpokládej dostupnost trvalého
úložiště.
```

## Stav podpory

- Externí aplikace: **přijímáme** (bez automatického iframe, ten je ruční).
- Jediný HTML soubor: aktivní, spouštěný v izolovaném sandboxu po schválení
  odděleného izolovaného hostingu (R2/Workers + vlastní doména).
- ZIP, backend, PHP/Python/Node, externí API: **nepodporujeme**.
