#!/usr/bin/env node
/**
 * Publikuje naše aplikace z public/apps, které katalog spouští ze subdomény.
 * Spouští ho GitHub Actions po pushi do main (.github/workflows/publish-apps.yml).
 *
 *   node hosting/publish-own.mjs <commit před změnou> [--dry-run]
 *
 * Publikuje se jen to, co se změnilo, aby zůstaly zachované ruční návraty
 * k předchozí verzi u ostatních aplikací. Vypnutou aplikaci nikdy nezapne.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { api, loadBundle } from "./cli.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export function hostedSlugs(catalogSource) {
  return [...new Set([...catalogSource.matchAll(/kind: "hosted",\s+url: "https:\/\/([a-z0-9-]+)\.jetoai\.cz\/"/g)].map((m) => m[1]))];
}

/** existing: Map subdoména → stav. Vrací [{ slug, action: "publish" | "create" | "skip", reason }]. */
export function planPublish(slugs, changedFiles, existing) {
  const changed = new Set(changedFiles.map((file) => /^public\/apps\/([^/]+)\//.exec(file)?.[1]).filter(Boolean));
  return slugs.map((slug) => {
    if (!existing.has(slug)) return { slug, action: "create", reason: "ještě není publikovaná" };
    if (!changed.has(slug)) return { slug, action: "skip", reason: "beze změny" };
    if (existing.get(slug) !== "active") return { slug, action: "skip", reason: `stav ${existing.get(slug)}, zapněte ji ručně` };
    return { slug, action: "publish", reason: "změněná" };
  });
}

async function main() {
  const [before, flag] = process.argv.slice(2);
  if (!/^[0-9a-f]{7,40}$/.test(before ?? "")) throw new Error("Použití: publish-own.mjs <commit před změnou> [--dry-run]");
  const changed = execFileSync("git", ["diff", "--name-only", before, "HEAD", "--", "public/apps"], { cwd: ROOT, encoding: "utf8" }).split("\n");
  const slugs = hostedSlugs(readFileSync(join(ROOT, "app/lib/catalog.ts"), "utf8"));
  if (!slugs.length) throw new Error("V katalogu není žádná hostovaná aplikace, nezměnil se jeho formát?");

  const existing = new Map();
  for (let page = 1, last = 1; page <= last; page++) {
    const result = await api("GET", `/apps?page=${page}`);
    last = result.meta.last_page;
    result.data.forEach((app) => existing.set(app.subdomain, app.status));
  }

  for (const { slug, action, reason } of planPublish(slugs, changed, existing)) {
    console.log(`${slug}: ${action} (${reason})`);
    if (action === "skip" || flag === "--dry-run") continue;
    const folder = join(ROOT, "public/apps", slug);
    if (!existsSync(join(folder, "index.html"))) throw new Error(`Chybí public/apps/${slug}/index.html`);
    if (action === "create") await api("POST", "/apps", { subdomain: slug });
    const form = new FormData();
    form.set("bundle", await loadBundle(folder));
    const result = await api("POST", `/apps/${slug}/publish`, form);
    result.warnings.forEach((warning) => console.warn(`⚠ ${warning}`));
    if (result.data.status !== "active") throw new Error(`${slug}: po publikování má stav ${result.data.status}`);
    console.log(`✔ ${result.data.url} verze ${result.data.active_version}${result.changed ? "" : " (stejný obsah)"}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(`✘ ${error.message}`);
    process.exitCode = 1;
  });
}
