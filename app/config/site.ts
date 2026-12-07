/**
 * Centrální konfigurace značky, navigace, témat a publikačních pravidel.
 * Doména ani barvy se nikde jinde nehardcodují.
 */

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://jetoai.cz";

export const SITE_NAME = "JeToAI.cz";
export const SITE_TAGLINE = "Vytvářej. Ukazuj. Sdílej.";
export const SITE_LONG_TAGLINE = "Vytvoř. Ukaž. Prodej.";
export const SITE_DESCRIPTION =
  "Katalog aplikací a her vytvořených s umělou inteligencí. Objevuj, zkoušej a publikuj vlastní výtvory. Je to AI — a je to v pohodě!";

export const SITE_TITLE = "AI aplikace a hry, které můžeš hned vyzkoušet | JeToAI.cz";

export const NAV_LINKS = [
  { href: "/aplikace", label: "Katalog" },
  { href: "/kategorie/hry", label: "Hry" },
  { href: "/kategorie/kancelar", label: "Aplikace" },
  { href: "/navody", label: "Návody" },
  { href: "/jak-to-funguje", label: "Jak to funguje" },
  { href: "/ai-detektivka", label: "AI detektivka" },
] as const;

export const FOOTER_LEGACY_LINKS = [
  { href: "/ai-detektory", label: "AI detektory" },
  { href: "/jak-poznat-ai-obrazek", label: "Jak poznat AI obrázek" },
  { href: "/jak-overit-fotografii", label: "Jak ověřit fotografii" },
  { href: "/odhaleno", label: "Odhaleno" },
  { href: "/ano", label: "Je to AI? Ano" },
  { href: "/ne", label: "Není to AI? Ne" },
] as const;

/* ------------------------------------------------------------------ */
/*  Tři barevné motivy                                                 */
/* ------------------------------------------------------------------ */

export type ThemeId = "neon-purple" | "cyber-green" | "neon-fire";

export type Theme = {
  id: ThemeId;
  label: string;
  /** Krátký popis pro přepínač / dostupnost. */
  hint: string;
  /** Barvy pro náhled přepínače. */
  swatch: string;
  hero: {
    desktop: string;
    mobile: string;
    width: number;
    height: number;
    alt: string;
  };
};

export const THEMES: readonly Theme[] = [
  {
    id: "neon-purple",
    label: "Neon Purple",
    hint: "Fialová energie",
    swatch: "#a855f7",
    hero: {
      desktop: "/images/hero/hero-fialova-1920.webp",
      mobile: "/images/hero/hero-fialova-960.webp",
      width: 1920,
      height: 823,
      alt: "Táta s dcerou se smějí kresbě jednorožce a komiksovému výkřiku JE TO AI!",
    },
  },
  {
    id: "cyber-green",
    label: "Cyber Green",
    hint: "Zelený náboj",
    swatch: "#22d3ee",
    hero: {
      desktop: "/images/hero/hero-zelena-1920.webp",
      mobile: "/images/hero/hero-zelena-960.webp",
      width: 1920,
      height: 823,
      alt: "Táta s dcerou ukazují na dětskou kresbu kočičího superhrdiny a výkřik JE TO AI!",
    },
  },
  {
    id: "neon-fire",
    label: "Neon Fire",
    hint: "Oranžový vzlet",
    swatch: "#f97316",
    hero: {
      desktop: "/images/hero/hero-ohen-1920.webp",
      mobile: "/images/hero/hero-ohen-960.webp",
      width: 1920,
      height: 823,
      alt: "Kluk hrdě ukazuje kresbu rakety, táta se směje a komiksový výkřik hlásá JE TO AI!",
    },
  },
] as const;

export const DEFAULT_THEME: ThemeId = "neon-purple";

/** Interval automatického střídání témat. Lze změnit bez zásahu do komponent. */
export const THEME_ROTATION_MS = 30_000;

/* ------------------------------------------------------------------ */
/*  Kategorie                                                          */
/* ------------------------------------------------------------------ */

export type CategorySlug = "hry" | "kancelar" | "vzdelavani" | "ostatni";

export type Category = {
  slug: CategorySlug;
  name: string;
  shortName: string;
  /** Popis pro katalog i metadata. */
  description: string;
  /** Delší SEO text na stránce kategorie. */
  intro: string;
  image: { desktop: string; mobile: string; alt: string };
  icon: string;
};

export const CATEGORIES: readonly Category[] = [
  {
    slug: "hry",
    name: "Hry",
    shortName: "Hry",
    description: "Hry vytvořené s pomocí AI, které si zahraješ přímo v prohlížeči.",
    intro:
      "Malé i větší hry, které vznikly s pomocí umělé inteligence. Bez instalace, bez registrace — klikni a hraj. Většina běží přímo v prohlížeči a funguje i na mobilu.",
    image: {
      desktop: "/images/kategorie/hry-1280.webp",
      mobile: "/images/kategorie/hry-640.webp",
      alt: "Hráčka s neonovým ovladačem, drak, závodní auto a herní svět v pozadí.",
    },
    icon: "🎮",
  },
  {
    slug: "kancelar",
    name: "Kancelářské a praktické aplikace",
    shortName: "Praxe",
    description: "Kalkulačky, plánovače a nástroje, které šetří čas v práci i doma.",
    intro:
      "Praktické aplikace vytvořené s pomocí AI: kalkulačky, plánovače, převodníky a nástroje pro každodenní práci. Žádná instalace, žádné přihlašování, jen otevři a použij.",
    image: {
      desktop: "/images/kategorie/kancelar-1280.webp",
      mobile: "/images/kategorie/kancelar-640.webp",
      alt: "Notebook s tabulkami, grafy a diáři v neonovém kancelářském prostředí.",
    },
    icon: "🧰",
  },
  {
    slug: "vzdelavani",
    name: "Vzdělávací aplikace",
    shortName: "Vzdělávání",
    description: "Kvízy, výukové pomůcky a nástroje pro zvídavé hlavy.",
    intro:
      "Vzdělávací aplikace a kvízy vytvořené s pomocí AI. Pro školy, samouky i rodiče s dětmi. Učení, které baví a jde vyzkoušet okamžitě.",
    image: {
      desktop: "/images/kategorie/vzdelavani-1280.webp",
      mobile: "/images/kategorie/vzdelavani-640.webp",
      alt: "Studentka obklopená modelem atomu, planetami a knihami v neonovém studijním pokoji.",
    },
    icon: "🧠",
  },
  {
    slug: "ostatni",
    name: "Ostatní výtvory",
    shortName: "Ostatní",
    description: "Kreativní experimenty, generátory a věci, které se nevejdou do škatulek.",
    intro:
      "Kreativní experimenty a nástroje, které vznikly z nápadu a zvědavosti. Generátory, hříčky a malé výtvory, které nemají vlastní kategorii — ale stojí za vyzkoušení.",
    image: {
      desktop: "/images/kategorie/ostatni-1280.webp",
      mobile: "/images/kategorie/ostatni-640.webp",
      alt: "Neonová truhla, ze které vylétají nápady, robot, kniha, raketa a hudba.",
    },
    icon: "✨",
  },
] as const;

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

/* ------------------------------------------------------------------ */
/*  AI nástroje                                                        */
/* ------------------------------------------------------------------ */

export type AiToolSlug =
  | "chatgpt"
  | "codex"
  | "claude"
  | "claude-code"
  | "gemini"
  | "lovable"
  | "cursor"
  | "jine";

export const AI_TOOLS: readonly { slug: AiToolSlug; name: string }[] = [
  { slug: "chatgpt", name: "ChatGPT" },
  { slug: "codex", name: "Codex" },
  { slug: "claude", name: "Claude" },
  { slug: "claude-code", name: "Claude Code" },
  { slug: "gemini", name: "Gemini" },
  { slug: "lovable", name: "Lovable" },
  { slug: "cursor", name: "Cursor" },
  { slug: "jine", name: "Jiné" },
] as const;

export function getAiTool(slug: string) {
  return AI_TOOLS.find((tool) => tool.slug === slug);
}

/* ------------------------------------------------------------------ */
/*  Publikační pravidla a feature flagy                                */
/* ------------------------------------------------------------------ */

export const PUBLISHING = {
  /** Kolik publikací je zdarma při spuštění. */
  freePublications: Number(process.env.NEXT_PUBLIC_FREE_PUBLICATIONS ?? 3),
  /** Cena další publikace v centech (100 = 1 EUR). */
  priceCents: Number(process.env.NEXT_PUBLIC_PUBLICATION_PRICE_CENTS ?? 100),
  currency: "EUR",
  /** Zaváděcí režim: publikování je dočasně zdarma. */
  launchFree:
    process.env.NEXT_PUBLIC_PUBLISHING_LAUNCH_FREE !== "false",
  /** Maximální počet nových publikací za 24 h na jednoho tvůrce. */
  dailyLimit: Number(process.env.NEXT_PUBLIC_PUBLISH_DAILY_LIMIT ?? 1),
  /** Limity souborů (v bajtech). */
  maxCoverBytes: 2 * 1024 * 1024,
  maxScreenshotBytes: 2 * 1024 * 1024,
  maxGifBytes: 5 * 1024 * 1024,
  maxHtmlBytes: 1 * 1024 * 1024,
  maxScreenshots: 3,
  /**
   * Vercel serverless funkce mají limit velikosti requestu (4,5 MB).
   * Držíme se bezpečně pod ním, aby se soubory neposílaly zbytečně.
   */
  maxTotalUploadBytes: 4 * 1024 * 1024,
} as const;

export const FEATURES = {
  /**
   * Účty tvůrců. Kód je připravený, ale Google OAuth vyžaduje
   * credentials, které dnes nejsou k dispozici — viz docs/OPERATIONS.md.
   */
  accounts: process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED === "true",
  /**
   * Veřejné nahrávání HTML aplikací. Bez izolované domény (Cloudflare R2
   * / Workers) se z bezpečnostních důvodů nezapíná. Viz docs/SECURITY.md.
   */
  htmlHosting: process.env.NEXT_PUBLIC_HTML_HOSTING_ENABLED === "true",
  /** Ukládání příspěvků do Universal Content API. */
  uca: Boolean(
    process.env.UCA_API_TOKEN &&
      process.env.UCA_PROJECT_SLUG &&
      process.env.UCA_BASE_URL
  ),
  /** Ochrana formulářů Cloudflare Turnstile. */
  turnstile: Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY
  ),
} as const;

export const PUBLISHING_RULES = [
  "Registrace i veřejný profil jsou zdarma.",
  `První ${PUBLISHING.freePublications} publikace jsou zdarma.`,
  "Aktualizace už publikované aplikace je zdarma.",
  "Používání aplikací je pro návštěvníky zdarma.",
  "Během zaváděcího období je publikování dočasně zdarma.",
] as const;

export const INTEREST_TYPES = [
  { slug: "koupe-projektu", label: "Koupě celého projektu" },
  { slug: "licence", label: "Získání licence" },
  { slug: "zdrojovy-kod", label: "Získání zdrojového kódu" },
  { slug: "spoluprace", label: "Obchodní spolupráce" },
  { slug: "jiny", label: "Jiný obchodní zájem" },
] as const;

export const MARKETPLACE_COMMISSION_PERCENT = 10;
