# Prezentační média a hlavní obrázek

## Pravidla pro publikaci

- **Hlavní obrázek je povinný při odeslání ke schválení.** Doporučený poměr
  stran je 16:9, ideálně 1600 × 900 px, formát JPG, PNG nebo WebP, max. 2 MB.
- **Screenshoty jsou nepovinné** (max. 3 soubory po 2 MB).
- **GIF je nepovinný** (max. 5 MB).
- **YouTube video je doporučené, ale nepovinné.** U budoucího placeného
  prodejního režimu bude video podmínkou; dnes ho u běžné publikace
  nevyžadujeme.
- Koncept lze uložit i bez hlavního obrázku a videa. Povinná pole se
  kontrolují až při odeslání ke schválení.

## Odkud se bere karta v katalogu

Katalogová karta používá veřejný derivát média z UCA. Server hledá:

1. médium uložené v `data.coverMediaUuid`,
2. nejnovější veřejné médium s `public_metadata.role = "cover"`,
3. u starších záznamů první veřejné médium (zpětná kompatibilita).

Nový upload se ukládá jako privátní zdrojové médium `cover`; veřejný derivát
vznikne až po schválení záznamu. Staré veřejné deriváty se při výměně
nepoužívají, protože katalog preferuje novější cover nebo přesné UUID.

## Náhled z YouTube

Uživatel může v průvodci nebo v úpravách výtvoru zvolit náhled z YouTube.

- Náhled se stáhne až po výslovném kliknutí uživatele, nikdy automaticky.
- Stahuje se pouze z pevně dané domény `i.ytimg.com` a pouze pro ID
  získané z ověřeného YouTube odkazu. Nejprve zkusíme `maxresdefault.jpg`
  (1280 × 720), poté `sddefault.jpg` a `hqdefault.jpg`.
- Stažený soubor projde stejnou kontrolou jako běžný upload (velikost,
  magické bajty, UCA re-encode) a uloží se jako soukromé médium; do
  katalogu se dostane až po schválení.
- UI uživatele upozorní, že má mít práva k použití náhledu, a doporučí
  vlastní screenshot. Nejde o automatické kopírování cizích obrázků.
- YouTube může náhled změnit nebo zablokovat; proto je vlastní obrázek
  spolehlivější a doporučený.

## Kde je pole v UI

- Nový výtvor: `/pridat`, krok 4 „Jak bude tvůj výtvor vypadat v katalogu?“.
- Existující výtvor: `/moje/{id}/upravit`, hned nahoře po volbě spuštění.
- Koncept: `/moje/koncept` vytvoří textový draft; média se doplní v úpravách
  nebo v šestimístném průvodci.
