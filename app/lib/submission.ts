import { AI_TOOLS, CATEGORIES, INTEREST_TYPES } from "@/app/config/site";
import { parseYouTubeUrl } from "@/app/lib/youtube";

export type SubmissionKind = "app" | "game";
export type InterestChoice = "ano" | "mozna" | "ne";

export type SubmissionPayload = {
  kind: string;
  playKind?: string;
  name: string;
  tagline: string;
  description: string;
  howTo: string;
  category: string;
  aiTools: string[];
  videoUrl: string;
  appUrl: string;
  interest: string;
  authorName: string;
  authorEmail: string;
  authorHandle: string;
  authorBio: string;
  tags: string;
  rights: boolean;
  rules: boolean;
  consent: boolean;
  website: string;
};

export type ValidationResult =
  | { ok: true; value: SubmissionPayload }
  | { ok: false; errors: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function cleanText(value: unknown, max = 5000): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function isValidSlug(value: string): boolean {
  return SLUG.test(value) && value.length >= 2 && value.length <= 60;
}

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim()) && value.trim().length <= 190;
}

/** Veřejné URL jen https, bez credentials. Žádné interní adresy neověřujeme fetchem. */
export function isSafePublicUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    if (!url.hostname.includes(".")) return false;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.startsWith("[") ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      isPrivateIPv4(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** Zkontroluje, že odkaz nevede na privátní rozsah (172.16–31). */
export function isPrivateIPv4(host: string): boolean {
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (!match) return false;
  const first = Number(match[1]);
  const second = Number(match[2]);
  return first === 172 && second >= 16 && second <= 31;
}

export function parseTags(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(/[,;]+/)
        .map((tag) => cleanText(tag, 30).toLowerCase())
        .filter((tag) => tag.length >= 2)
    )
  ).slice(0, 8);
}

export function validateSubmission(payload: SubmissionPayload): ValidationResult {
  const errors: Record<string, string> = {};

  if (payload.website.trim()) {
    errors.website = "Tohle pole nech prázdné.";
  }

  if (payload.kind !== "app" && payload.kind !== "game") {
    errors.kind = "Vyber, jestli jde o aplikaci, nebo hru.";
  }

  const name = cleanText(payload.name, 80);
  if (name.length < 3) errors.name = "Název musí mít aspoň 3 znaky.";

  const tagline = cleanText(payload.tagline, 160);
  if (tagline.length < 20) errors.tagline = "Krátký popis musí mít aspoň 20 znaků.";
  if (tagline.length > 160) errors.tagline = "Krátký popis může mít nejvýš 160 znaků.";

  const description = cleanText(payload.description, 4000);
  if (description.length < 80) errors.description = "Podrobný popis musí mít aspoň 80 znaků.";

  const howTo = cleanText(payload.howTo, 2000);
  if (howTo.length < 30) errors.howTo = "Napiš aspoň jeden použitelný krok, jak aplikaci použít.";

  if (!CATEGORIES.some((category) => category.slug === payload.category)) {
    errors.category = "Vyber kategorii.";
  }

  const tools = payload.aiTools.filter((tool) =>
    AI_TOOLS.some((allowed) => allowed.slug === tool)
  );
  if (tools.length === 0) errors.aiTools = "Vyber aspoň jeden použitý AI nástroj.";

  if (payload.playKind !== undefined && !["external", "html"].includes(payload.playKind)) {
    errors.playKind = "Neplatný způsob spuštění.";
  }
  const playKind = payload.playKind === "html" ? "html" : "external";

  if (payload.videoUrl.trim() && !parseYouTubeUrl(payload.videoUrl)) {
    errors.videoUrl = "Vlož platný odkaz na YouTube video, nebo pole nech prázdné.";
  }

  if (playKind === "external" && !isSafePublicUrl(payload.appUrl)) {
    errors.appUrl = "Vlož veřejnou https:// adresu aplikace bez přihlašovacích údajů.";
  }

  if (!["ano", "mozna", "ne"].includes(payload.interest)) {
    errors.interest = "Vyber, jestli máš zájem o budoucí prodej.";
  }

  const authorName = cleanText(payload.authorName, 60);
  if (authorName.length < 2) errors.authorName = "Napiš jméno nebo přezdívku tvůrce.";

  if (!isEmail(payload.authorEmail)) {
    errors.authorEmail = "Zadej platný e-mail. Nebude veřejný, slouží jen pro moderaci a kontakt.";
  }

  const handle = cleanText(payload.authorHandle, 40);
  if (handle && !/^[a-zA-Z0-9._-]{2,40}$/.test(handle)) {
    errors.authorHandle = "Přezdívka může obsahovat jen písmena, čísla, tečku, pomlčku a podtržítko.";
  }

  if (!payload.rights) {
    errors.rights = "Potvrď, že máš práva k publikovanému obsahu.";
  }
  if (!payload.rules) {
    errors.rules = "Potvrď, že jsi přečetl pravidla platformy.";
  }
  if (!payload.consent) {
    errors.consent = "Potřebujeme souhlas se zpracováním údajů pro účely moderace.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      kind: payload.kind,
      name,
      tagline,
      description,
      howTo,
      category: payload.category,
      aiTools: tools,
      videoUrl: payload.videoUrl.trim(),
      appUrl: payload.appUrl.trim(),
      playKind,
      interest: payload.interest,
      authorName,
      authorEmail: payload.authorEmail.trim().toLowerCase(),
      authorHandle: handle,
      authorBio: cleanText(payload.authorBio, 300),
      tags: payload.tags,
      rights: true,
      rules: true,
      consent: true,
      website: "",
    },
  };
}

export type InterestPayload = {
  appSlug: string;
  appName: string;
  type: string;
  offer: string;
  message: string;
  contact: string;
  consent: boolean;
  website: string;
};

export function validateInterest(payload: InterestPayload):
  | { ok: true; value: InterestPayload }
  | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (payload.website.trim()) errors.website = "Tohle pole nech prázdné.";
  if (!INTEREST_TYPES.some((type) => type.slug === payload.type)) {
    errors.type = "Vyber typ zájmu.";
  }
  if (!isValidSlug(payload.appSlug)) errors.appSlug = "Chybí aplikace.";
  const message = cleanText(payload.message, 2000);
  if (message.length < 20) errors.message = "Napiš aspoň pár vět, ať víme, co máš v plánu.";
  const contact = cleanText(payload.contact, 190);
  if (contact.length < 5) errors.contact = "Nech nám kontakt, nejlépe e-mail.";
  if (!payload.consent) errors.consent = "Potřebujeme souhlas se zpracováním poptávky.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      appSlug: payload.appSlug,
      appName: cleanText(payload.appName, 80),
      type: payload.type,
      offer: cleanText(payload.offer, 60),
      message,
      contact,
      consent: true,
      website: "",
    },
  };
}
