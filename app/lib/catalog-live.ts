import "server-only";

import { unstable_cache } from "next/cache";
import { AI_TOOLS, CATEGORIES } from "@/app/config/site";
import {
  SEED_APPS,
  type CatalogApp,
} from "@/app/lib/catalog";
import { isValidSlug, slugify } from "@/app/lib/submission";
import {
  listApprovedRecords,
  type UcaMedia,
  type UcaRecord,
} from "@/app/lib/uca";

const UCA_BASE = (process.env.UCA_BASE_URL ?? "").replace(/\/$/, "");
const SANDBOX_BASE = (process.env.JETOAI_SANDBOX_BASE_URL ?? "https://sandbox.jetoai.cz").replace(/\/$/, "");

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function stringList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function absoluteMediaUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("https://")) return url;
  if (url.startsWith("/") && UCA_BASE) return `${UCA_BASE}${url}`;
  return null;
}

function mediaRole(media: UcaMedia): string {
  const role = media.public_metadata?.role;
  return typeof role === "string" ? role : "";
}

function mapRecord(record: UcaRecord): CatalogApp | null {
  const data = record.data ?? {};
  const name = text(data.name, 80);
  const tagline = text(data.tagline, 160);
  const descriptionRaw = text(data.description, 4000);
  const howToRaw = text(data.howTo, 2000);
  const category = text(data.category, 20);
  const kind = data.kind === "game" ? "game" : "app";

  if (name.length < 3 || tagline.length < 10) return null;
  if (!CATEGORIES.some((item) => item.slug === category)) return null;
  if (descriptionRaw.length < 40) return null;

  const media = (record.media ?? []).filter((item) => item.public_url);
  const selectedCoverUuid =
    typeof data.coverMediaUuid === "string" ? data.coverMediaUuid : null;
  const coverCandidates = media.filter((item) => mediaRole(item) === "cover");
  const coverMedia =
    (selectedCoverUuid ? media.find((item) => item.uuid === selectedCoverUuid) : null) ??
    coverCandidates.sort((a, b) => b.id - a.id)[0] ??
    media[0] ??
    null;
  const coverUrl = absoluteMediaUrl(coverMedia?.public_url ?? null);
  if (!coverMedia || !coverUrl) return null;

  const shots = media
    .filter((item) => item.id !== coverMedia.id && mediaRole(item) !== "cover")
    .map((item) => ({
      src: absoluteMediaUrl(item.public_url) ?? "",
      alt: `${name} – screenshot`,
      width: item.width ?? 1600,
      height: item.height ?? 900,
    }))
    .filter((shot) => Boolean(shot.src))
    .slice(0, 3);

  const aiTools = stringList(data.aiTools, 8, 20).filter((tool) =>
    AI_TOOLS.some((allowed) => allowed.slug === tool)
  ) as CatalogApp["aiTools"];

  const baseSlug = text(data.slug, 60);
  const isHtml = data.playKind === "html";
  // Vlastní subdoménu zapisuje UCA až po úspěšném publikování, do té doby sandbox.
  const hostedUrl = text(data.hostedUrl, 200);
  const playUrl =
    (isHtml && hostedUrl === `https://${baseSlug}.jetoai.cz/` ? hostedUrl : "") ||
    text(data.appUrl, 500) ||
    (isHtml && baseSlug ? `${SANDBOX_BASE}/${baseSlug}/` : "");
  if (!playUrl.startsWith("https://")) return null;

  const appSlug =
    isValidSlug(baseSlug) && !SEED_APPS.some((app) => app.slug === baseSlug)
      ? baseSlug
      : `vytvor-${record.id}`;

  const handle = text(data.authorHandle, 40);
  const authorSlugBase = handle ? slugify(handle) : `tvurce-${record.id}`;
  const authorSlug =
    authorSlugBase === "jetoai-redakce"
      ? `${authorSlugBase}-${record.id}`
      : authorSlugBase || `tvurce-${record.id}`;

  return {
    slug: appSlug,
    name,
    kind,
    category: category as CatalogApp["category"],
    tagline,
    description: descriptionRaw
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    howTo: howToRaw
      .split(/\n+/)
      .map((step) => step.replace(/^[-*\d.)\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 12),
    aiTools: aiTools.length > 0 ? aiTools : ["jine"],
    author: {
      slug: authorSlug,
      name: text(data.authorName, 60) || "Tvůrce",
      bio: text(data.authorBio, 300) || undefined,
    },
    publishedAt: record.created_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    isRevision: Number(record.data?.revisionOf) > 0,
    updatedAt: record.updated_at?.slice(0, 10) ?? record.created_at?.slice(0, 10),
    cover: {
      src: coverUrl,
      alt: `${name} – náhled aplikace`,
      width: coverMedia.width ?? 1600,
      height: coverMedia.height ?? 900,
    },
    screenshots: shots,
    videoUrl: text(data.videoUrl, 300) || undefined,
    play: isHtml
      ? { kind: "hosted", url: playUrl, iframeAllowed: true }
      : {
          kind: "external",
          url: playUrl,
          iframeAllowed: data.iframeAllowed === true,
          sandboxSameOrigin: true,
          note: "Aplikace je hostovaná na cizím webu. Otevírá se v nové kartě a platí tam podmínky provozovatele.",
        },
    tags: stringList(data.tags, 8, 30),
    featured: false,
    license: text(data.license, 300) || "Podmínky použití určuje autor aplikace.",
    dataNotice:
      text(data.dataNotice, 400) ||
      (isHtml
        ? "Aplikace běží v izolovaném prostředí JeToAI.cz bez přístupu k účtům a datům webu."
        : "Data aplikace spravuje její autor na vlastním hostingu. JeToAI.cz do ní nevidí."),
    interestEnabled: data.interest !== "ne",
    noindex: false,
  } satisfies CatalogApp;
}

const loadApproved = unstable_cache(
  async () => {
    try {
      return await listApprovedRecords("apps");
    } catch {
      // Výpadek UCA nesmí shodit katalog — zobrazíme redakční obsah.
      return [];
    }
  },
  ["jetoai-approved-apps-v1"],
  { revalidate: 60, tags: ["jetoai-catalog"] }
);

export async function getRemoteApps(): Promise<CatalogApp[]> {
  const records = await loadApproved();
  // Nová schválená revize nahrazuje předchozí veřejnou verzi. Starý záznam
  // zůstává v UCA a v autorově historii, ale katalog zobrazuje jen nejnovější
  // schválenou verzi.
  const superseded = new Set<number>();
  for (const record of records) {
    const parent = Number(record.data?.revisionOf);
    if (Number.isInteger(parent) && parent > 0) superseded.add(parent);
  }
  const seen = new Set<string>();
  const apps: CatalogApp[] = [];
  for (const record of records) {
    if (superseded.has(record.id)) continue;
    const app = mapRecord(record);
    if (!app || seen.has(app.slug)) continue;
    seen.add(app.slug);
    apps.push(app);
  }
  return apps;
}

export async function getCatalogApps(): Promise<CatalogApp[]> {
  const remote = await getRemoteApps();
  return [...SEED_APPS, ...remote].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  );
}

export async function getCatalogApp(slug: string): Promise<CatalogApp | undefined> {
  return (await getCatalogApps()).find((app) => app.slug === slug);
}

export async function getCatalogAppsByCategory(
  category: CatalogApp["category"]
): Promise<CatalogApp[]> {
  return (await getCatalogApps()).filter((app) => app.category === category);
}

export async function getFeaturedCatalogApps(limit = 3): Promise<CatalogApp[]> {
  return (await getCatalogApps())
    .filter((app) => app.featured)
    .slice(0, limit);
}

export async function getRelatedCatalogApps(
  app: CatalogApp,
  limit = 3
): Promise<CatalogApp[]> {
  const apps = await getCatalogApps();
  const same = apps.filter(
    (candidate) => candidate.slug !== app.slug && candidate.category === app.category
  );
  const rest = apps.filter(
    (candidate) =>
      candidate.slug !== app.slug &&
      !same.some((item) => item.slug === candidate.slug)
  );
  return [...same, ...rest].slice(0, limit);
}

export async function getCatalogAuthor(slug: string) {
  const apps = (await getCatalogApps()).filter((app) => app.author.slug === slug);
  if (apps.length === 0) return undefined;
  return {
    ...apps[0].author,
    apps: [...apps].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    publishedAt: apps[apps.length - 1].publishedAt,
    updatedAt: apps[0].updatedAt,
  };
}

export async function getAllCatalogAuthors() {
  const map = new Map<string, CatalogApp[]>();
  for (const app of await getCatalogApps()) {
    const list = map.get(app.author.slug) ?? [];
    list.push(app);
    map.set(app.author.slug, list);
  }
  return Array.from(map.entries()).map(([slug, apps]) => ({
    ...apps[0].author,
    slug,
    apps,
  }));
}
