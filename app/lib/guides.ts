export type GuideCategory = "tvorba" | "publikovani" | "media" | "monetizace";

export type GuideBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "bullets"; items: string[] }
  | { type: "note"; text: string }
  | { type: "prompt"; text: string };

export type Guide = {
  slug: string;
  title: string;
  description: string;
  category: GuideCategory;
  readingMinutes: number;
  updatedAt: string;
  intro: string;
  blocks: GuideBlock[];
};

export const GUIDE_CATEGORIES: { slug: GuideCategory; name: string; description: string }[] = [
  { slug: "tvorba", name: "Tvorba s AI", description: "Od nápadu k fungující aplikaci nebo hře." },
  { slug: "publikovani", name: "Publikování", description: "Kam aplikaci dát a jak ji dostat k lidem." },
  { slug: "media", name: "Obrázky a video", description: "Screenshoty, GIFy a záznam obrazovky." },
  { slug: "monetizace", name: "Peníze a trh", description: "Jak o aplikaci mluvit a co bude dál." },
];

export const GUIDES: readonly Guide[] = [
  {
    slug: "vytvorit-aplikaci-v-chatgpt",
    title: "Jak vytvořit aplikaci v ChatGPT",
    description:
      "Praktický postup od prvního nápadu po funkční webovou aplikaci. Bez programování, s důrazem na jasné zadání a testování.",
    category: "tvorba",
    readingMinutes: 8,
    updatedAt: "2026-12-07",
    intro:
      "ChatGPT umí psát kód, ale kvalita výsledku stojí na tom, jak přesně mu popíšeš, co chceš. Tenhle návod ukazuje postup, který funguje pro malé aplikace: kalkulačku, plánovač, kvíz nebo jednoduchou hru.",
    blocks: [
      { type: "h", text: "1. Začni problémem, ne technologií" },
      { type: "p", text: "Napiš si jednu větu: kdo aplikaci použije a jaký problém mu vyřeší. „Studenti si potřebují rychle rozdělit role do skupin“ je lepší zadání než „chci aplikaci s databází“." },
      { type: "bullets", items: [
        "Kdo je uživatel a co potřebuje udělat?",
        "Co musí aplikace umět jako první (jedna hlavní funkce)?",
        "Co naopak dělat nemá?",
        "Jak poznáš, že funguje?",
      ] },
      { type: "h", text: "2. Požádej o malou první verzi" },
      { type: "p", text: "Nech si vygenerovat co nejmenší funkční verzi. Čím méně funkcí v prvním kroku, tím snáz odhalíš chyby. Až bude základ fungovat, přidávej další věci po jednom." },
      { type: "prompt", text: "Vytvoř jednostránkovou webovou aplikaci v jediném HTML souboru (HTML + CSS + JavaScript). Aplikace má umět: [hlavní funkce]. Použij české rozhraní, tmavý design a velké ovládací prvky pro mobil. Nepoužívej externí knihovny ani API. Nejprve mi popiš plán, pak vygeneruj celý soubor." },
      { type: "h", text: "3. Testuj jako skutečný uživatel" },
      { type: "p", text: "Otevři výsledek v prohlížeči a zkus ho rozbít: nech prázdné pole, zadej nesmysl, klikni dvakrát, zmenši okno na mobil. Každou chybu popiš konkrétně a pošli zpět do chatu." },
      { type: "bullets", items: [
        "Co se stane, když je vstup prázdný nebo obrovský?",
        "Jsou tlačítka dost velká na dotyk?",
        "Dá se aplikace použít bez myši?",
        "Neztrácí se data při obnovení stránky? (U většiny malých aplikací je to v pořádku.)",
      ] },
      { type: "h", text: "4. Nech si vysvětlit kód" },
      { type: "p", text: "Požádej o krátké vysvětlení, kde se co nastavuje. Když budeš rozumět základům, dokážeš příště zadat lepší úpravu a poznáš, když AI něco zbytečně komplikuje." },
      { type: "h", text: "5. Připrav prezentaci" },
      { type: "p", text: "Vyfoť hlavní obrazovku a napiš tři věty, co aplikace umí. Hlavní obrázek je pro publikování povinný; krátké video je doporučené, ale nepovinné." },
      { type: "note", text: "UI ChatGPT se mění. Postup „popiš problém → nech vygenerovat malou verzi → testuj → upravuj“ ale platí bez ohledu na konkrétní tlačítka." },
    ],
  },
  {
    slug: "vytvorit-hru-pomoci-ai",
    title: "Jak vytvořit hru pomocí AI",
    description:
      "Od jednoduché arkádové hry po logickou hříčku. Jak zadat pravidla, ovládání a obtížnost, aby hra byla skutečně hratelná.",
    category: "tvorba",
    readingMinutes: 9,
    updatedAt: "2026-12-07",
    intro:
      "Hra je náročnější než kalkulačka, protože musí být hlavně zábavná. AI ti pomůže s kódem, ale design a testování zůstávají na tobě. Vyplatí se začít malým a jasně ohraničeným nápadem.",
    blocks: [
      { type: "h", text: "Vyber žánr, který zvládneš popsat" },
      { type: "bullets", items: [
        "Arkádová hra: had, reakční test, sbírání předmětů.",
        "Logická hra: hádanky, pexeso, řazení.",
        "Kvíz nebo vědomostní hra: otázky a vyhodnocení.",
        "Textová hra: volby a jednoduchý příběh.",
      ] },
      { type: "p", text: "Vyhni se na začátek 3D, multiplayeru a velkým světům. Jeden soubor HTML a jedna obrazovka je ideální první projekt." },
      { type: "h", text: "Popiš pravidla jako návod pro dítě" },
      { type: "prompt", text: "Vytvoř hru v jediném HTML souboru. Žánr: [arkáda/logická/kvíz]. Pravidla: [co hráč dělá, jak vyhrává, jak prohrává]. Ovládání: klávesnice i dotyk. Hra musí mít start, pauzu, konec a tlačítko hrát znovu. Všechny obrázky nahraď tvary a barvami, žádné externí soubory. Nepoužívej localStorage." },
      { type: "h", text: "Otestuj obtížnost" },
      { type: "p", text: "Zahraj si ji třikrát. Pokud je příliš snadná nebo příliš rychlá, požádej o úpravu konkrétního čísla: rychlost, počet životů, časový limit. Dobrá hra se učí z chyb hráče, ale nezastraší ho hned v první sekundě." },
      { type: "bullets", items: [
        "Je cíl jasný bez čtení dlouhého návodu?",
        "Dá se hrát na mobilu jednou rukou?",
        "Není ovládání v rozporu se zvyklostmi (šipky, WASD, swipe)?",
        "Je zvuk vypnutelný nebo žádný?",
      ] },
      { type: "h", text: "Neslibuj víc, než hra umí" },
      { type: "p", text: "Do popisu piš jen funkce, které jsi skutečně otestoval. Pokud hra nemá ukládání skóre, napiš to. Důvěra hráčů je důležitější než působivý seznam funkcí." },
    ],
  },
  {
    slug: "exportovat-html",
    title: "Jak exportovat aplikaci do jediného HTML souboru",
    description:
      "Proč je jeden soubor nejbezpečnější a jak ho získat z ChatGPT, Claude nebo z vlastního projektu.",
    category: "tvorba",
    readingMinutes: 6,
    updatedAt: "2026-12-07",
    intro:
      "Jediný soubor index.html obsahuje vše: strukturu, styl i logiku. Snadno se nahrává, kontroluje a spouští v izolovaném rámu. Pro malé aplikace je to nejlepší formát.",
    blocks: [
      { type: "h", text: "Co má soubor obsahovat" },
      { type: "bullets", items: [
        "HTML strukturu stránky.",
        "CSS uvnitř elementu <style>.",
        "JavaScript uvnitř elementu <script>.",
        "Žádné externí knihovny, fonty ani API.",
        "Responzivní rozvržení pro mobil i počítač.",
      ] },
      { type: "h", text: "Postup v ChatGPT nebo Claude" },
      { type: "steps", items: [
        "Otevři existující konverzaci s funkční aplikací.",
        "Napiš: „Spoj vše do jediného souboru index.html. Odstraň externí závislosti a síťové požadavky. Zachovej funkčnost.“",
        "Zkontroluj, že výstup neobsahuje odkazy na CDN, Google Fonts ani externí obrázky.",
        "Zkopíruj celý kód do textového editoru a ulož jako index.html v kódování UTF-8.",
        "Otevři soubor dvojklikem v prohlížeči a znovu otestuj všechny funkce.",
      ] },
      { type: "h", text: "Časté chyby" },
      { type: "bullets", items: [
        "Kód je rozdělený do více souborů — požádej o sloučení.",
        "Aplikace načítá data z internetu — nahraď je lokálními nebo je odstraň.",
        "Používá localStorage — v sandboxu nemusí být dostupné, ošetři chyby.",
        "Soubor je větší než 1 MB — zmenši obrázky nebo zjednoduš kód.",
      ] },
      { type: "note", text: "JeToAI.cz dnes přijímá externí aplikace na veřejné URL. Nahrávání HTML souborů připravujeme až s odděleným izolovaným hostingem." },
    ],
  },
  {
    slug: "publikovat-aplikaci-zdarma",
    title: "Jak zdarma publikovat aplikaci na internet",
    description:
      "Přehled možností, jak dostat HTML aplikaci nebo malý web na veřejnou adresu bez placení. Ověř si aktuální limity u poskytovatele.",
    category: "publikovani",
    readingMinutes: 7,
    updatedAt: "2026-12-07",
    intro:
      "Aby aplikace mohla být v katalogu, musí být dostupná na veřejné https:// adrese. Pro malé projekty existuje několik bezplatných cest. Limity se mění, proto si před registrací zkontroluj aktuální podmínky.",
    blocks: [
      { type: "h", text: "Možnosti pro začátek" },
      { type: "bullets", items: [
        "GitHub Pages — statické soubory z repozitáře, vhodné pro jednoduché HTML aplikace.",
        "Cloudflare Pages — statické weby s vlastní doménou a globální sítí.",
        "Netlify — drag & drop nasazení statických souborů.",
        "Vercel — vhodné pro Next.js i statické soubory, snadné napojení na GitHub.",
        "Vlastní hosting — pokud už máš doménu a webhosting.",
      ] },
      { type: "h", text: "Postup pro jediný HTML soubor" },
      { type: "steps", items: [
        "Připrav soubor index.html a otestuj ho lokálně.",
        "Vytvoř si účet u zvoleného poskytovatele.",
        "Nahraj soubor do nového projektu nebo repozitáře.",
        "Počkej na dokončení nasazení a otevři přidělenou adresu.",
        "Ověř, že aplikace funguje na mobilu i na počítači a že adresa začíná https://.",
      ] },
      { type: "h", text: "Na co si dát pozor" },
      { type: "bullets", items: [
        "Aplikace nesmí vyžadovat přihlášení, které nemůže návštěvník splnit.",
        "Neposkytuj veřejně API klíče ani přístupová hesla.",
        "Nepředpokládej, že hosting dovolí vkládání do iframe. Pokud ne, aplikace se otevře v nové kartě.",
        "Sleduj limity bezplatného tarifu, ať aplikace jednoho dne nezmizí.",
      ] },
      { type: "note", text: "Pokud si nejsi jistý, začni GitHub Pages nebo Cloudflare Pages. Obě služby umí statické soubory a mají bezplatnou vrstvu. Konkrétní limity si ověř v jejich dokumentaci." },
    ],
  },
  {
    slug: "pridat-na-jetoai",
    title: "Jak přidat aplikaci na JeToAI.cz",
    description:
      "Co vyplnit ve formuláři, jaký obrázek a video připravit a co se děje po odeslání.",
    category: "publikovani",
    readingMinutes: 6,
    updatedAt: "2026-12-07",
    intro:
      "Publikování je jeden formulář. Projdeš základní informace, hlavní obrázek a údaje o sobě. Video je volitelné. Výtvor se nejdřív dostane do karantény a po ruční kontrole se objeví v katalogu.",
    blocks: [
      { type: "h", text: "Připrav si pět věcí" },
      { type: "bullets", items: [
        "Funkční veřejnou https:// adresu, nebo jeden HTML soubor.",
        "Hlavní obrázek 16:9, ideálně 1600×900, do 2 MB.",
        "Až tři screenshoty nebo jeden GIF — nepovinné.",
        "YouTube video je doporučené, ne povinné.",
        "Popis, návod a seznam použitých AI nástrojů.",
      ] },
      { type: "h", text: "Vyplň formulář" },
      { type: "steps", items: [
        "Otevři /pridat a vyber, jestli jde o aplikaci, nebo hru.",
        "Napiš název, krátký popis do 160 znaků a podrobný popis.",
        "Přidej návod k použití, kategorii a AI nástroje.",
        "Nahraj hlavní obrázek. Screenshoty a YouTube video jsou nepovinné.",
        "Vlož adresu aplikace nebo HTML a potvrď práva a pravidla.",
        "Odešli ke kontrole. Uložit koncept můžeš kdykoli před odesláním.",
      ] },
      { type: "h", text: "Co se stane po odeslání" },
      { type: "p", text: "Výtvor se uloží do karantény a čeká na ruční kontrolu. Ověříme, že aplikace funguje, že obrázky a video odpovídají skutečnosti a že obsah neporušuje pravidla. Pokud něco chybí, ozveme se na e-mail." },
      { type: "note", text: "Během zaváděcího období je publikování zdarma. Přesné počítadlo bezplatných publikací se objeví spolu s účty tvůrců." },
    ],
  },
  {
    slug: "screenshot",
    title: "Jak pořídit dobrý screenshot aplikace",
    description:
      "Rychlé postupy pro Windows, macOS a mobil. Jak nastavit okno, aby screenshot vypadal profesionálně.",
    category: "media",
    readingMinutes: 4,
    updatedAt: "2026-12-07",
    intro:
      "Screenshot je první věc, kterou lidé v katalogu uvidí. Nemusí být umělecké dílo, ale má být ostrý, bez osobních údajů a bez rušivých prvků.",
    blocks: [
      { type: "h", text: "Windows" },
      { type: "bullets", items: [
        "Win + Shift + S — výběr oblasti do schránky.",
        "Win + PrtScn — uloží celou obrazovku do složky Obrázky.",
        "Alt + PrtScn — aktivní okno do schránky.",
      ] },
      { type: "h", text: "macOS" },
      { type: "bullets", items: [
        "Cmd + Shift + 4 — výběr oblasti.",
        "Cmd + Shift + 4 a mezerník — celé okno.",
        "Cmd + Shift + 5 — nahrávání obrazovky i volby ukládání.",
      ] },
      { type: "h", text: "Tipy pro lepší výsledek" },
      { type: "steps", items: [
        "Nastav okno na šířku alespoň 1200 px.",
        "Skryj záložky, panely nástrojů a osobní údaje.",
        "Ukaž aplikaci ve stavu, kdy je vidět její hlavní funkce.",
        "Použij světlý nebo tmavý režim podle designu aplikace.",
        "Ulož jako PNG nebo WebP a zkontroluj velikost.",
      ] },
    ],
  },
  {
    slug: "gif",
    title: "Jak vytvořit animovaný GIF",
    description:
      "Jednoduchý GIF ukáže pohyb a interakci lépe než statický screenshot. Kdy se vyplatí a jak ho zmenšit.",
    category: "media",
    readingMinutes: 5,
    updatedAt: "2026-12-07",
    intro:
      "GIF je vhodný na krátkou ukázku kliknutí, animace nebo průběhu hry. Nemá nahradit video — je to rychlá ochutnávka. Drž ho krátký a malý.",
    blocks: [
      { type: "h", text: "Postup" },
      { type: "steps", items: [
        "Nahraj 5–10 sekund obrazovky (Windows: Win+G, macOS: Cmd+Shift+5).",
        "Otevři nahrávku v nástroji, který umí export do GIF (např. Kap, ScreenToGif, Gifski).",
        "Ořízni okolí na samotnou aplikaci.",
        "Sniž počet snímků na 10–15 FPS a šířku na 800–1000 px.",
        "Ulož pod 5 MB a zkontroluj, že se GIF přehraje v prohlížeči.",
      ] },
      { type: "h", text: "Kdy GIF nepoužívat" },
      { type: "bullets", items: [
        "Pokud potřebuješ zvuk nebo delší ukázku — použij YouTube.",
        "Pokud je soubor obrovský — zmenši délku nebo rozlišení.",
        "Pokud ukazuje osobní údaje nebo cizí obsah.",
      ] },
      { type: "note", text: "Podporu GIFů v katalogu postupně ověřujeme. Pokud se animace nezobrazí, nahraj místo ní video." },
    ],
  },
  {
    slug: "nahrat-obrazovku",
    title: "Jak nahrát obrazovku ve Windows a macOS",
    description:
      "Vestavěné nástroje, které nepotřebují instalaci. Postup pro krátké video k aplikaci.",
    category: "media",
    readingMinutes: 4,
    updatedAt: "2026-12-07",
    intro:
      "Video je nepovinné, ale pomůže lidem pochopit, co aplikace umí. Nemusí mít komentář ani tvoji tvář. Stačí plynulý záznam obrazovky.",
    blocks: [
      { type: "h", text: "Windows (Xbox Game Bar)" },
      { type: "steps", items: [
        "Otevři aplikaci, kterou chceš ukázat.",
        "Stiskni Win + G a otevři panel Capture.",
        "Klikni na Record. Pokud se objeví hláška, potvrď, že jde o hru nebo aplikaci.",
        "Ukaž hlavní funkce, ideálně 30–90 sekund.",
        "Zastav nahrávání a najdi soubor ve složce Videos/Captures.",
      ] },
      { type: "h", text: "macOS (Screenshot toolbar)" },
      { type: "steps", items: [
        "Stiskni Cmd + Shift + 5.",
        "Zvol Record Entire Screen nebo Record Selected Portion.",
        "Klikni na Record a spusť ukázku.",
        "Nahrávání ukonči ikonou ve stavovém řádku.",
        "Video se uloží na plochu.",
      ] },
      { type: "h", text: "Co ukázat" },
      { type: "bullets", items: [
        "Otevření aplikace a první obrazovku.",
        "Jednu hlavní akci od začátku do konce.",
        "Výsledek, který uživatel uvidí.",
        "Na konci případně krátký pohled na mobilní verzi.",
      ] },
      { type: "note", text: "Před nahráváním zavři e-maily, messengery a cokoli s osobními údaji. Video bude veřejné." },
    ],
  },
  {
    slug: "youtube-video",
    title: "Jak publikovat video na YouTube",
    description:
      "Nahrání, viditelnost, název a popis. Jak zajistit, aby video šlo vložit do katalogu.",
    category: "media",
    readingMinutes: 5,
    updatedAt: "2026-12-07",
    intro:
      "YouTube je nejjednodušší hosting videa. Pro katalog stačí krátké video, které je veřejné nebo dostupné přes odkaz. Nemusí být na tvém hlavním kanálu.",
    blocks: [
      { type: "h", text: "Nahrání" },
      { type: "steps", items: [
        "Přihlas se na YouTube a klikni na Create → Upload video.",
        "Vyber soubor a počkej na zpracování.",
        "Napiš název, např. „Pavouk turnaje – ukázka aplikace“.",
        "Do popisu dej krátké vysvětlení a odkaz na aplikaci.",
        "V nastavení zvol viditelnost: Public, nebo Unlisted (dostupné přes odkaz).",
        "Ulož a zkopíruj odkaz z adresního řádku.",
      ] },
      { type: "h", text: "Co zkontrolovat" },
      { type: "bullets", items: [
        "Video není označené jako „pro děti“ jen kvůli vzhledu — vyplň skutečný obsah.",
        "Video neobsahuje hudbu, na kterou nemáš práva.",
        "Video neukazuje API klíče, e-maily ani osobní údaje.",
        "Povolení vkládání (embedding) je zapnuté.",
      ] },
      { type: "h", text: "Odkaz do formuláře" },
      { type: "p", text: "Vlož běžný odkaz ve tvaru https://www.youtube.com/watch?v=… nebo https://youtu.be/…. Katalog z něj sám vytvoří bezpečný embed. Nevkládej ručně HTML kód iframe." },
    ],
  },
  {
    slug: "prezentace-aplikace",
    title: "Jak vytvořit atraktivní prezentaci aplikace",
    description:
      "Název, popis, screenshoty a video jako celek. Proč méně funkcí prodává lépe a jak psát bez hype.",
    category: "monetizace",
    readingMinutes: 6,
    updatedAt: "2026-12-07",
    intro:
      "Lidé v katalogu rozhodují během několika sekund. Prezentace nemá přehánět, má rychle ukázat, co aplikace umí a pro koho je. Dobrá prezentace je konkrétní a poctivá.",
    blocks: [
      { type: "h", text: "Název a první věta" },
      { type: "p", text: "Název má být zapamatovatelný a hledatelný. První věta odpovídá na otázku „co mi to dá?“ — ne na „jak je to udělané“." },
      { type: "bullets", items: [
        "Špatně: „Revoluční AI aplikace nové generace.“",
        "Dobře: „Vygeneruj pavouka turnaje pro 8 až 32 hráčů za minutu.“",
        "Špatně: „Pomáhá s financemi.“",
        "Dobře: „Spočítá zůstatek, úspory a denní limit z tvého příjmu.“",
      ] },
      { type: "h", text: "Screenshoty" },
      { type: "bullets", items: [
        "První screenshot = hlavní funkce, ne přihlašovací obrazovka.",
        "Maximálně tři, každý ukazuje jinou situaci.",
        "Bez osobních údajů a cizích log.",
        "Stejný poměr stran, ideálně 16:9.",
      ] },
      { type: "h", text: "Video" },
      { type: "p", text: "30–90 sekund stačí. Ukaž jednu cestu od začátku do konce. Mluvit nemusíš; pokud ano, mluv klidně a konkrétně. Nepřidávej cizí hudbu jen kvůli dojmu." },
      { type: "h", text: "Buď poctivý" },
      { type: "p", text: "Nepiš „AI“ tam, kde žádná AI není. Nepředstírej počet uživatelů ani hodnocení. Pokud aplikace neukládá data, řekni to. Poctivost je konkurenční výhoda, protože se snadno ověří." },
    ],
  },
  {
    slug: "vydelavat-na-ai-aplikacich",
    title: "Jak lze v budoucnu vydělávat na AI aplikacích",
    description:
      "Přehled možností bez slibů: prodej projektu, licence, zakázky, podpora. Co dnes můžeš udělat a co teprve připravujeme.",
    category: "monetizace",
    readingMinutes: 7,
    updatedAt: "2026-12-07",
    intro:
      "Na malých AI aplikacích se dnes vydělává hlavně nepřímo: jako ukázka do portfolia, jako nástroj pro vlastní publikum nebo jako zakázka na míru. Přímý prodej v katalogu připravujeme, ale ještě není spuštěný.",
    blocks: [
      { type: "h", text: "Co funguje už dnes" },
      { type: "bullets", items: [
        "Zakázková tvorba: firma chce jednoduchý nástroj na míru.",
        "Portfolio: aplikace jako důkaz, že umíš AI použít v praxi.",
        "Vlastní publikum: nástroj zdarma přivede návštěvníky na tvůj web.",
        "Vzdělávání: workshopy a konzultace nad konkrétními aplikacemi.",
      ] },
      { type: "h", text: "Co připravujeme" },
      { type: "p", text: "V budoucnu chceme umožnit prodej celých projektů, licencí a zdrojového kódu přes prostředníka. Provize by byla 10 % z úspěšného obchodu a sjednávala by se předem. Nejde o spuštěnou službu ani o slib konkrétního data." },
      { type: "h", text: "Na co se připravit" },
      { type: "bullets", items: [
        "Měj zdrojový kód v čitelné podobě a bez cizích tajemství.",
        "Sepiš, co aplikace umí a co ne.",
        "Ošetři licenci použitých obrázků, hudby a knihoven.",
        "Počítej s tím, že zájemce bude chtít zkušební provoz.",
      ] },
      { type: "note", text: "Tohle není investiční ani daňové poradenství. Příjmy z prodeje je potřeba řešit podle svých podmínek a platné legislativy." },
    ],
  },
  {
    slug: "kviz-a-vzdelavaci-aplikace",
    title: "Jak vytvořit kvíz nebo vzdělávací aplikaci",
    description:
      "Struktura otázek, vysvětlení a měření pokroku. Jak udělat výuku, která není nuda ani test.",
    category: "tvorba",
    readingMinutes: 6,
    updatedAt: "2026-12-07",
    intro:
      "Vzdělávací aplikace stojí na dobrých otázkách a okamžité zpětné vazbě. AI ti pomůže s obsahem i kódem, ale ověřit fakta musíš sám.",
    blocks: [
      { type: "h", text: "Začni cílem, ne testem" },
      { type: "p", text: "Co se má člověk naučit? Kvíz bez vysvětlení je jen hádání. Po každé odpovědi má následovat krátké „proč“, ideálně s odkazem na zdroj." },
      { type: "h", text: "Struktura otázky" },
      { type: "bullets", items: [
        "Jedna otázka = jeden koncept.",
        "Varianty mají být věrohodné, ne směšné.",
        "Správná odpověď nesmí být vždy nejdelší.",
        "Vysvětlení má být srozumitelné i tomu, kdo odpověděl špatně.",
      ] },
      { type: "h", text: "Ověř fakta" },
      { type: "p", text: "AI umí vygenerovat přesvědčivě znějící nesmysl. U každé otázky si ověř zdroj. U citlivých témat (zdraví, právo, finance) uveď, že jde o orientační obsah, ne odbornou radu." },
      { type: "h", text: "Měření pokroku" },
      { type: "p", text: "Pro malou aplikaci stačí skóre a přehled odpovědí. Trvalé ukládání výsledků vyžaduje účet a je věc další fáze. Pokud data neukládáš, napiš to jasně." },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function getGuidesByCategory(category: GuideCategory): Guide[] {
  return GUIDES.filter((guide) => guide.category === category);
}
