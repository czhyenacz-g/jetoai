import type { AiToolSlug, CategorySlug } from "@/app/config/site";

export type AppKind = "app" | "game";

export type PlayTarget =
  | {
      /** HTML aplikace hostovaná na JeToAI.cz v izolovaném sandboxu. */
      kind: "internal";
      /** Cesta k jedinému HTML souboru v /public/apps/<slug>/index.html */
      url: string;
      iframeAllowed: true;
    }
  | {
      /**
       * Aplikace na našem hostingu, vlastní subdoména nebo sandbox.jetoai.cz
       * (docs/PUBLISHING_PLATFORM.md). Zdroj redakčních je v /public/apps/<slug>/.
       */
      kind: "hosted";
      /** https://<subdoména>.jetoai.cz/ */
      url: string;
      iframeAllowed: true;
    }
  | {
      /** Externí aplikace na cizím hostingu. */
      kind: "external";
      url: string;
      iframeAllowed: boolean;
      /** true = externí aplikace potřebuje same-origin; sandbox JeToAI ji nedostane. */
      sandboxSameOrigin?: boolean;
      note?: string;
    };

export type CatalogImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type CatalogApp = {
  slug: string;
  name: string;
  kind: AppKind;
  category: CategorySlug;
  /** Krátký popis do karty, ideálně do 160 znaků. */
  tagline: string;
  /** Odstavce podrobného popisu. */
  description: string[];
  /** Návod k použití, jeden krok na položku. */
  howTo: string[];
  aiTools: AiToolSlug[];
  author: {
    slug: string;
    name: string;
    bio?: string;
  };
  publishedAt: string;
  /** Nová verze už zveřejněné aplikace (na sociální sítě se znovu nesdílí). */
  isRevision?: boolean;
  updatedAt: string;
  cover: CatalogImage;
  screenshots: CatalogImage[];
  /** Veřejné YouTube video. Prázdné = redakční výjimka bez videa. */
  videoUrl?: string;
  play: PlayTarget;
  tags: string[];
  featured?: boolean;
  /** Licence / podmínky použití. */
  license: string;
  /** Jak aplikace pracuje s daty. */
  dataNotice: string;
  /** Je u aplikace povolený obchodní zájem? */
  interestEnabled: boolean;
  /** Redakční výjimka z povinného videa. */
  editorialExemption?: string;
  /** Uživatelské aplikace mohou být dočasně noindex. */
  noindex?: boolean;
};

export const SEED_APPS: readonly CatalogApp[] = [
  {
    slug: "pavouk-turnaje",
    name: "Pavouk turnaje",
    kind: "app",
    category: "kancelar",
    tagline:
      "Vygeneruj pavouka pro 2–32 hráčů, klikáním posouvej vítěze a vytiskni výsledek.",
    description: [
      "Pavouk turnaje je rychlý nástroj pro školní turnaje, firemní ping-pong, e-sport nebo jakoukoli vyřazovací soutěž. Vložíš jména, zvolíš počet hráčů a aplikace sestaví pavouka včetně volných losů (bye).",
      "Vítěze posouváš kliknutím na jméno v zápase. Pavouk se okamžitě překreslí a v dalších kolech už čeká správný soupeř. Výsledek můžeš vytisknout nebo uložit jako PDF přes tiskový dialog prohlížeče.",
      "Aplikace je záměrně jednoduchá: bez registrace, bez serveru a bez ukládání dat. Všechno, co zadáš, zůstává jen v tvém prohlížeči.",
    ],
    howTo: [
      "Zadej jména hráčů nebo týmů, každé na samostatný řádek (2–32 položek).",
      "Klikni na „Sestavit pavouka“. Aplikace rozlosuje první kolo a doplní volné losy.",
      "Klikáním na jméno označ vítěze zápasu. Vítěz automaticky postoupí do dalšího kola.",
      "Tlačítkem „Tisk“ otevři tiskový dialog a ulož pavouka jako PDF nebo ho vytiskni.",
    ],
    aiTools: ["claude", "chatgpt"],
    author: {
      slug: "jetoai-redakce",
      name: "JeToAI redakce",
      bio: "Ukázkové aplikace, které vznikly při stavbě katalogu JeToAI.cz. Každá je jeden samostatný HTML soubor a běží v izolovaném iframe.",
    },
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    cover: {
      src: "/images/aplikace/pavouk-turnaje-cover.webp",
      alt: "Pavouk turnaje s osmi hráči a zvýrazněným vítězem",
      width: 1600,
      height: 900,
    },
    screenshots: [
      {
        src: "/images/aplikace/pavouk-turnaje-1.webp",
        alt: "Zadávání hráčů a nastavení pavouka turnaje",
        width: 1600,
        height: 1000,
      },
      {
        src: "/images/aplikace/pavouk-turnaje-2.webp",
        alt: "Vyplněný pavouk turnaje s postupujícími vítězi",
        width: 1600,
        height: 1000,
      },
    ],
    play: {
      kind: "hosted",
      url: "https://pavouk-turnaje.jetoai.cz/",
      iframeAllowed: true,
    },
    tags: ["turnaj", "pavouk", "sport", "škola", "tisk"],
    featured: true,
    license: "Volně k použití. Kód je součástí projektu JeToAI.cz.",
    dataNotice:
      "Aplikace neposílá data na server. Po obnovení stránky se zadání i výsledky ztratí.",
    interestEnabled: true,
    editorialExemption:
      "Redakční ukázková aplikace: video není povinné, protože jde o vlastní obsah provozovatele a funkčnost je popsaná krok za krokem.",
  },
  {
    slug: "rozpocet-domacnosti",
    name: "Rozpočet domácnosti",
    kind: "app",
    category: "kancelar",
    tagline:
      "Zadej příjmy a výdaje, hned uvidíš zůstatek, úspory i kolik můžeš utratit denně.",
    description: [
      "Rozpočet domácnosti je jednoduchá kalkulačka, která z měsíčního příjmu a výdajových kategorií spočítá zůstatek, míru úspor a bezpečný denní limit.",
      "Výdaje můžeš přidávat a odebírat podle sebe. Každá kategorie má vlastní řádek i podíl na celkovém rozpočtu, takže je hned vidět, kam peníze odcházejí.",
      "Kalkulačka nic neukládá a neposílá. Je vhodná na rychlé ověření rozpočtu nebo jako podklad pro vlastní tabulku.",
    ],
    howTo: [
      "Zadej čistý měsíční příjem domácnosti.",
      "Doplň výdaje — předvyplněné kategorie můžeš přejmenovat, přidat nebo smazat.",
      "Sleduj zůstatek, míru úspor a orientační denní limit, které se počítají okamžitě.",
      "Tlačítkem „Obnovit vzor“ se vrátí výchozí kategorie pro nový výpočet.",
    ],
    aiTools: ["claude"],
    author: {
      slug: "jetoai-redakce",
      name: "JeToAI redakce",
      bio: "Ukázkové aplikace, které vznikly při stavbě katalogu JeToAI.cz. Každá je jeden samostatný HTML soubor a běží v izolovaném iframe.",
    },
    publishedAt: "2026-12-02",
    updatedAt: "2026-12-07",
    cover: {
      src: "/images/aplikace/rozpocet-domacnosti-cover.webp",
      alt: "Kalkulačka rozpočtu domácnosti s přehledem příjmů a výdajů",
      width: 1600,
      height: 900,
    },
    screenshots: [
      {
        src: "/images/aplikace/rozpocet-domacnosti-1.webp",
        alt: "Formulář rozpočtu s vyplněným příjmem a výdaji",
        width: 1600,
        height: 1000,
      },
    ],
    play: {
      kind: "hosted",
      url: "https://rozpocet-domacnosti.jetoai.cz/",
      iframeAllowed: true,
    },
    tags: ["finance", "rozpočet", "kalkulačka", "úspory"],
    featured: true,
    license: "Volně k použití. Kód je součástí projektu JeToAI.cz.",
    dataNotice:
      "Aplikace počítá pouze v prohlížeči. Nic neukládá ani neposílá na server.",
    interestEnabled: true,
    editorialExemption:
      "Redakční ukázková aplikace: video není povinné, protože jde o vlastní obsah provozovatele.",
  },
  {
    slug: "snake-neon",
    name: "Snake Neon",
    kind: "game",
    category: "hry",
    tagline:
      "Klasický had v neonovém kabátě. Ovládej šipkami nebo prstem a posbírej co nejvíc bodů.",
    description: [
      "Snake Neon je rychlá prohlížečová hra pro krátké pauzy. Ovládáš hada, sbíráš svítící body a snažíš se nebourat do sebe ani do stěny.",
      "S rostoucím skóre se had zrychluje. Hra funguje na počítači s klávesnicí i na mobilu s dotykovým ovládáním a swipe gesty.",
      "Nejlepší skóre se drží pouze po dobu otevřené stránky — aplikace záměrně nepoužívá úložiště prohlížeče, aby běžela bezpečně v izolovaném sandboxu.",
    ],
    howTo: [
      "Stiskni „Start“ nebo mezerník.",
      "Ovládej hada šipkami / WASD, na mobilu swipem nebo šipkami pod hrací plochou.",
      "Sbírej svítící body a vyhýbej se sobě i okrajům. Mezerník hru pozastaví.",
      "Po konci hry klikni na „Hrát znovu“.",
    ],
    aiTools: ["claude", "chatgpt"],
    author: {
      slug: "jetoai-redakce",
      name: "JeToAI redakce",
      bio: "Ukázkové aplikace, které vznikly při stavbě katalogu JeToAI.cz. Každá je jeden samostatný HTML soubor a běží v izolovaném iframe.",
    },
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-07",
    cover: {
      src: "/images/aplikace/snake-neon-cover.webp",
      alt: "Neonový had na tmavém hřišti s fialovými a růžovými světly",
      width: 1600,
      height: 900,
    },
    screenshots: [
      {
        src: "/images/aplikace/snake-neon-1.webp",
        alt: "Rozehraná hra Snake Neon s vysokým skóre",
        width: 1600,
        height: 1000,
      },
    ],
    play: {
      kind: "hosted",
      url: "https://snake-neon.jetoai.cz/",
      iframeAllowed: true,
    },
    tags: ["hra", "arkáda", "snake", "retro", "mobil"],
    featured: true,
    license: "Volně ke hraní. Kód je součástí projektu JeToAI.cz.",
    dataNotice:
      "Hra neukládá skóre ani jiná data. Po zavření stránky se nejlepší skóre resetuje.",
    interestEnabled: true,
    editorialExemption:
      "Redakční ukázková hra: video není povinné, protože jde o vlastní obsah provozovatele.",
  },
  {
    slug: "kviz-je-to-ai",
    name: "Kvíz: Je to AI?",
    kind: "app",
    category: "vzdelavani",
    tagline:
      "Deset otázek, které prověří, jak dobře poznáš AI obsah a kde jsou jeho limity.",
    description: [
      "Kvíz je navázaný na původní zaměření JeToAI.cz. Učí kriticky přemýšlet o obrázcích, videích a textech, které mohou — ale nemusí — vzniknout pomocí umělé inteligence.",
      "Po každé odpovědi uvidíš vysvětlení. Na konci dostaneš skóre a přehled všech otázek, takže se můžeš vrátit k těm, které ti daly zabrat.",
      "Kvíz není detektor. Ukazuje, jaké znaky má smysl sledovat a proč žádný jednotlivý signál nestačí jako důkaz.",
    ],
    howTo: [
      "Klikni na „Spustit kvíz“.",
      "U každé otázky vyber jednu odpověď. Hned uvidíš, jestli byla správná, a proč.",
      "Po poslední otázce se zobrazí skóre a shrnutí odpovědí.",
      "Tlačítkem „Zkusit znovu“ začneš od začátku.",
    ],
    aiTools: ["claude"],
    author: {
      slug: "jetoai-redakce",
      name: "JeToAI redakce",
      bio: "Ukázkové aplikace, které vznikly při stavbě katalogu JeToAI.cz. Každá je jeden samostatný HTML soubor a běží v izolovaném iframe.",
    },
    publishedAt: "2026-12-04",
    updatedAt: "2026-12-07",
    cover: {
      src: "/images/aplikace/kviz-je-to-ai-cover.webp",
      alt: "Kvíz Je to AI? s otázkou a barevnými odpověďmi",
      width: 1600,
      height: 900,
    },
    screenshots: [
      {
        src: "/images/aplikace/kviz-je-to-ai-1.webp",
        alt: "Otázka kvízu s vysvětlením správné odpovědi",
        width: 1600,
        height: 1000,
      },
    ],
    play: {
      kind: "hosted",
      url: "https://kviz-je-to-ai.jetoai.cz/",
      iframeAllowed: true,
    },
    tags: ["kvíz", "vzdělávání", "AI", "kritické myšlení", "škola"],
    featured: false,
    license: "Volně k použití ve výuce i doma. Kód je součástí projektu JeToAI.cz.",
    dataNotice:
      "Kvíz neukládá odpovědi ani výsledky. Vše se počítá v prohlížeči.",
    interestEnabled: true,
    editorialExemption:
      "Redakční ukázková aplikace: video není povinné, protože jde o vlastní obsah provozovatele.",
  },
  {
    slug: "paletove-studio",
    name: "Paletové studio",
    kind: "app",
    category: "ostatni",
    tagline:
      "Vygeneruj harmonickou barevnou paletu, zamkni barvy a zkopíruj HEX nebo CSS proměnné.",
    description: [
      "Paletové studio je malý nástroj pro designéry, vývojáře i všechny, kdo potřebují rychle sladit barvy. Generuje pětibarevné palety v několika harmonických režimech.",
      "Barvy můžeš zamknout, aby zůstaly při dalších generacích, a ostatní nechat obměnit. Kliknutím zkopíruješ HEX, celou paletu nebo CSS proměnné připravené k vložení do projektu.",
      "Nástroj neobsahuje reklamu ani externí knihovny. Všechno se děje lokálně v prohlížeči.",
    ],
    howTo: [
      "Vyber režim harmonie: analogická, komplementární, triáda nebo náhodná.",
      "Klikni na „Vygenerovat paletu“.",
      "Zamkni barvy, které se ti líbí, a generuj znovu — zamčené zůstanou.",
      "Klikni na barvu pro zkopírování HEX, nebo použij „Kopírovat CSS“ pro celou paletu.",
    ],
    aiTools: ["claude", "chatgpt"],
    author: {
      slug: "jetoai-redakce",
      name: "JeToAI redakce",
      bio: "Ukázkové aplikace, které vznikly při stavbě katalogu JeToAI.cz. Každá je jeden samostatný HTML soubor a běží v izolovaném iframe.",
    },
    publishedAt: "2026-12-05",
    updatedAt: "2026-12-07",
    cover: {
      src: "/images/aplikace/paletove-studio-cover.webp",
      alt: "Generátor barevných palet s pěti barevnými kartami",
      width: 1600,
      height: 900,
    },
    screenshots: [
      {
        src: "/images/aplikace/paletove-studio-1.webp",
        alt: "Paletové studio s vygenerovanou paletou a zamčenými barvami",
        width: 1600,
        height: 1000,
      },
    ],
    play: {
      kind: "hosted",
      url: "https://paletove-studio.jetoai.cz/",
      iframeAllowed: true,
    },
    tags: ["design", "barvy", "paleta", "CSS", "generátor"],
    featured: true,
    license: "Volně k použití. Kód je součástí projektu JeToAI.cz.",
    dataNotice:
      "Aplikace nic neukládá. Zamčené barvy i paleta zmizí po zavření stránky.",
    interestEnabled: true,
    editorialExemption:
      "Redakční ukázková aplikace: video není povinné, protože jde o vlastní obsah provozovatele.",
  },
] as const;

export const CATALOG_APPS: readonly CatalogApp[] = SEED_APPS;

export function getAllApps(): CatalogApp[] {
  return [...CATALOG_APPS].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  );
}

export function getApp(slug: string): CatalogApp | undefined {
  return CATALOG_APPS.find((app) => app.slug === slug);
}

export function getFeaturedApps(limit = 3): CatalogApp[] {
  return getAllApps()
    .filter((app) => app.featured)
    .slice(0, limit);
}

export function getAppsByCategory(category: CategorySlug): CatalogApp[] {
  return getAllApps().filter((app) => app.category === category);
}

export function getRelatedApps(app: CatalogApp, limit = 3): CatalogApp[] {
  const sameCategory = getAllApps().filter(
    (candidate) => candidate.slug !== app.slug && candidate.category === app.category
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const others = getAllApps().filter(
    (candidate) =>
      candidate.slug !== app.slug &&
      !sameCategory.some((item) => item.slug === candidate.slug)
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getAppAuthor(slug: string) {
  const apps = getAllApps().filter((app) => app.author.slug === slug);
  if (apps.length === 0) return undefined;
  return {
    ...apps[0].author,
    apps,
    publishedAt: apps[apps.length - 1].publishedAt,
    updatedAt: apps[0].updatedAt,
  };
}

/** Všechny používané AI nástroje napříč katalogem (pro filtry). */
export function getUsedAiTools(): AiToolSlug[] {
  return Array.from(new Set(getAllApps().flatMap((app) => app.aiTools)));
}
