#!/usr/bin/env node
/**
 * Read-only SEO audit JeToAI.cz.
 *
 *   node scripts/seo-audit.mjs [https://jetoai.cz] [--json out.json]
 *
 * Zkontroluje sitemap, robots, HTTP statusy, title, description, canonical,
 * H1 a robots meta. Nic nemění a nic neposílá do Search Console.
 */

const baseUrl = (process.argv[2] && !process.argv[2].startsWith("--")
  ? process.argv[2]
  : process.env.SITE_URL ?? "https://jetoai.cz"
).replace(/\/$/, "");

const jsonIndex = process.argv.indexOf("--json");
const jsonOut = jsonIndex !== -1 ? process.argv[jsonIndex + 1] : null;

const problems = [];
const results = [];

function addProblem(url, message) {
  problems.push({ url, message });
}

async function get(url, timeout = 20000) {
  const response = await fetch(url, {
    headers: { "User-Agent": "JeToAI-SEO-Audit/1.0 (+https://jetoai.cz)" },
    signal: AbortSignal.timeout(timeout),
    redirect: "follow",
  });
  return { response, text: await response.text() };
}

function one(html, regex) {
  const match = html.match(regex);
  return match ? match[1].trim() : null;
}

async function checkPage(url) {
  const row = { url, status: 0, title: null, description: null, canonical: null, h1: null, noindex: false };
  try {
    const { response, text } = await get(url);
    row.status = response.status;
    if (!response.ok) {
      addProblem(url, `HTTP ${response.status}`);
      return row;
    }
    row.title = one(text, /<title[^>]*>([\s\S]*?)<\/title>/i);
    row.description = one(text, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
    row.canonical = one(text, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
    row.h1 = one(text, /<h1[^>]*>([\s\S]*?)<\/h1>/i)?.replace(/<[^>]+>/g, "").trim() ?? null;
    row.noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(text);

    if (!row.title) addProblem(url, "chybí <title>");
    if (!row.description) addProblem(url, "chybí meta description");
    if (!row.canonical) addProblem(url, "chybí canonical");
    if (!row.h1) addProblem(url, "chybí H1");
    if (row.canonical && !row.canonical.startsWith(baseUrl)) {
      addProblem(url, `canonical míří mimo doménu: ${row.canonical}`);
    }
    if (row.noindex) addProblem(url, "stránka ze sitemap je noindex");
  } catch (error) {
    addProblem(url, `nedostupná: ${error.message}`);
  }
  return row;
}

console.log(`SEO audit: ${baseUrl}`);

let sitemapUrls = [];
try {
  const { response, text } = await get(`${baseUrl}/sitemap.xml`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  sitemapUrls = Array.from(text.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => match[1].trim());
  console.log(`sitemap: ${sitemapUrls.length} URL`);
  if (sitemapUrls.length === 0) addProblem(`${baseUrl}/sitemap.xml`, "sitemap neobsahuje žádné URL");
  if (new Set(sitemapUrls).size !== sitemapUrls.length) addProblem(`${baseUrl}/sitemap.xml`, "sitemap obsahuje duplicity");
  for (const url of sitemapUrls) {
    if (!url.startsWith(baseUrl)) addProblem(url, "URL v sitemap míří mimo doménu");
    if (url.includes("/api/") || url.includes("/apps/") || url.includes("/zajem")) {
      addProblem(url, "technická URL v sitemap");
    }
  }
} catch (error) {
  addProblem(`${baseUrl}/sitemap.xml`, `sitemap nedostupná: ${error.message}`);
}

try {
  const { response, text } = await get(`${baseUrl}/robots.txt`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!/Sitemap:/i.test(text)) addProblem(`${baseUrl}/robots.txt`, "robots.txt neodkazuje na sitemap");
  if (/Disallow:\s*\/\s*$/m.test(text)) addProblem(`${baseUrl}/robots.txt`, "robots.txt blokuje celý web");
} catch (error) {
  addProblem(`${baseUrl}/robots.txt`, `robots.txt nedostupný: ${error.message}`);
}

const concurrency = 6;
const queue = [...sitemapUrls];
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      const url = queue.shift();
      if (!url) break;
      results.push(await checkPage(url));
    }
  })
);

const titles = new Map();
for (const row of results) {
  if (!row.title) continue;
  const list = titles.get(row.title) ?? [];
  list.push(row.url);
  titles.set(row.title, list);
}
for (const [title, urls] of titles) {
  if (urls.length > 1) addProblem(urls.join(", "), `duplicitní title: ${title}`);
}

const summary = {
  baseUrl,
  checkedAt: new Date().toISOString(),
  sitemapUrls: sitemapUrls.length,
  checkedPages: results.length,
  noindexPages: results.filter((row) => row.noindex).length,
  httpErrors: results.filter((row) => row.status !== 200).length,
  problems,
};

console.log(`zkontrolováno: ${results.length} stránek`);
console.log(`problémy: ${problems.length}`);
for (const problem of problems.slice(0, 30)) {
  console.log(`- ${problem.url}: ${problem.message}`);
}

if (jsonOut) {
  const { writeFile } = await import("node:fs/promises");
  await writeFile(jsonOut, JSON.stringify({ summary, results }, null, 2));
  console.log(`report: ${jsonOut}`);
}

process.exit(problems.length > 0 ? 1 : 0);
