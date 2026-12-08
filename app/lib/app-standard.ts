export const APP_STANDARD_VERSION = "1.1";

export const EXPORT_PROMPT = `Připrav moji aplikaci jako jediný samostatný HTML soubor index.html kompatibilní s JeToAI.cz. Veškeré HTML, CSS a JavaScript musí být obsaženy v jediném souboru. Aplikace musí fungovat bez vlastního backendu, externích knihoven, externích API, tajných klíčů a externích síťových požadavků. Maximální velikost souboru je 1 MB. Přizpůsob aplikaci mobilním telefonům a počítačům. Aplikace bude spuštěna v izolovaném iframe s omezenými oprávněními. Připrav také název, krátký popis, podrobný popis, návod k použití a doporučenou kategorii. Nepředpokládej dostupnost trvalého úložiště.`;

export const APP_STANDARD_RULES = [
  {
    title: "Formát",
    items: [
      "Preferovaný formát je jediný soubor index.html.",
      "HTML, CSS i JavaScript jsou v jednom souboru.",
      "Kódování UTF-8, bez závislosti na konkrétním serveru.",
      "Alternativně lze publikovat externí aplikaci na veřejné https:// adrese.",
    ],
  },
  {
    title: "Závislosti a síť",
    items: [
      "Žádné externí knihovny z CDN.",
      "Žádná volání externích API z uživatelského kódu.",
      "Žádné tajné klíče, tokeny ani přihlašovací údaje.",
      "U hostovaných HTML aplikací žádné síťové požadavky.",
    ],
  },
  {
    title: "Velikost a výkon",
    items: [
      "Maximální velikost HTML souboru je 1 MB.",
      "Hlavní obrázek do 2 MB, screenshot do 2 MB, GIF do 5 MB.",
      "Aplikace se musí načíst a reagovat na běžném mobilu.",
      "První vykreslení bez zbytečných velkých souborů.",
    ],
  },
  {
    title: "Chování",
    items: [
      "Responzivní rozvržení pro mobil i počítač.",
      "Ovládání klávesnicí i dotykem, kde to dává smysl.",
      "Žádné automatické stahování souborů ani vyskakovací okna.",
      "Žádné přesměrování hlavní stránky.",
      "Žádné temné vzory, falešná tlačítka ani skryté poplatky.",
    ],
  },
  {
    title: "Data a soukromí",
    items: [
      "Aplikace musí jasně říct, jestli ukládá data.",
      "Výchozí režim je bez trvalého úložiště.",
      "LocalStorage není zaručený a nesmí být podmínkou funkce.",
      "Žádný přístup ke kameře, mikrofonu ani poloze bez výslovné potřeby a souhlasu.",
    ],
  },
  {
    title: "Prezentace",
    items: [
      "Hlavní obrázek 16:9, ideálně 1600×900 — povinný při publikaci.",
      "Až tři screenshoty nebo jeden GIF — nepovinné.",
      "YouTube video je doporučené, ne povinné. U budoucího placeného prodeje bude podmínkou.",
      "Popis bez přehánění, s jasným uvedením limitů.",
    ],
  },
] as const;
