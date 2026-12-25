import "server-only";

import { SEED_APPS } from "@/app/lib/catalog";
import { slugify } from "@/app/lib/submission";
import { listRecords } from "@/app/lib/uca";

/** Stejný seznam jako `reserved_subdomains` v UCA (config/hosting.php). */
const RESERVED = new Set([
  "www", "api", "admin", "administrator", "auth", "mail", "email", "smtp", "imap", "pop",
  "pop3", "webmail", "mcp", "app", "apps", "cdn", "support", "podpora", "help", "billing",
  "login", "logout", "signin", "signup", "register", "prihlaseni", "registrace", "ucet",
  "account", "accounts", "oauth", "sso", "id", "sandbox", "publish", "preview", "static",
  "assets", "media", "img", "files", "upload", "uploads", "download", "dashboard",
  "panel", "cpanel", "root", "system", "status", "monitor", "staging", "stage", "dev",
  "test", "demo", "beta", "prod", "production", "internal", "private", "secure",
  "security", "platba", "platby", "payment", "payments", "pay", "pokladna", "shop",
  "obchod", "store", "blog", "docs", "ftp", "sftp", "ssh", "vpn", "dns", "ns", "ns1",
  "ns2", "ns3", "ns4", "mx", "autodiscover", "autoconfig", "mta-sts", "dkim", "dmarc",
  "spf", "abuse", "postmaster", "hostmaster", "webmaster", "info", "kontakt", "jetoai",
  "content-api", "claude", "anthropic", "chatgpt", "openai", "gemini",
]);

/** Naše aplikace na subdoménách, které nejsou v katalogu. */
const OWN_SUBDOMAINS = new Set(["rozdel-ucet", "trefa"]);

/** Limit subdomény v UCA. */
const MAX_LENGTH = 40;

/** `piskvorky` + 57 → `piskvorky-57`, vždy do 40 znaků. */
export function numberedSlug(base: string, recordId: number): string {
  const suffix = `-${recordId}`;
  return `${base.slice(0, MAX_LENGTH - suffix.length).replace(/-+$/, "")}${suffix}`;
}

async function isTaken(slug: string, recordId: number): Promise<boolean> {
  if (RESERVED.has(slug) || OWN_SUBDOMAINS.has(slug) || SEED_APPS.some((app) => app.slug === slug)) return true;
  // Koncepty a zamítnuté výtvory adresu neblokují. Při odeslání se ověří znovu.
  const { records } = await listRecords("apps", { filter: { slug }, maxPages: 4 });
  return records.some(
    (record) =>
      record.id !== recordId && (record.status === "approved" || record.status === "pending")
  );
}

/**
 * Jedinečná adresa výtvoru. Název se nikdy nemění: první dostane adresu podle
 * názvu, další se stejným názvem k ní dostane číslo svého záznamu.
 *
 * Adresa je zároveň subdoménou `<slug>.jetoai.cz`.
 *
 * Nevolat pro novou verzi (`revisionOf`), ta si drží adresu původního výtvoru.
 */
export async function uniqueAppSlug(nameOrSlug: string, recordId: number): Promise<string> {
  const base = slugify(nameOrSlug).slice(0, MAX_LENGTH).replace(/-+$/, "");
  if (base.length < 3) return `vytvor-${recordId}`;
  // Subdoména nesmí být jen z číslic: 2048 → aplikace-2048.
  if (!/[a-z]/.test(base)) return uniqueAppSlug(`aplikace-${base}`, recordId);
  try {
    if (!(await isTaken(base, recordId))) return base;
    const numbered = numberedSlug(base, recordId);
    return (await isTaken(numbered, recordId)) ? `vytvor-${recordId}` : numbered;
  } catch {
    // Obsazenost nejde ověřit: adresa s číslem je bezpečná, odeslání nezdrží.
    return numberedSlug(base, recordId);
  }
}
