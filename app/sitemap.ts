import type { MetadataRoute } from "next";
import { CATEGORIES, SITE_URL } from "./config/site";
import { getAllCatalogAuthors, getCatalogApps } from "./lib/catalog-live";
import { GUIDES } from "./lib/guides";
import { getRevealItems } from "./lib/reveals";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/aplikace", priority: 0.9, changeFrequency: "daily" },
  { path: "/navody", priority: 0.8, changeFrequency: "monthly" },
  { path: "/chatgpt", priority: 0.8, changeFrequency: "monthly" },
  { path: "/jak-to-funguje", priority: 0.7, changeFrequency: "monthly" },
  { path: "/app-standard", priority: 0.6, changeFrequency: "monthly" },
  { path: "/ai-detektivka", priority: 0.8, changeFrequency: "monthly" },
  { path: "/ai-detektory", priority: 0.7, changeFrequency: "monthly" },
  { path: "/jak-poznat-ai-obrazek", priority: 0.7, changeFrequency: "monthly" },
  { path: "/jak-overit-fotografii", priority: 0.7, changeFrequency: "monthly" },
  { path: "/odhaleno", priority: 0.7, changeFrequency: "weekly" },
  { path: "/ano", priority: 0.5, changeFrequency: "yearly" },
  { path: "/ne", priority: 0.5, changeFrequency: "yearly" },
  { path: "/o-projektu", priority: 0.5, changeFrequency: "yearly" },
  { path: "/mcp", priority: 0.4, changeFrequency: "monthly" },
  { path: "/podminky-pouziti", priority: 0.3, changeFrequency: "yearly" },
  { path: "/zasady-ochrany-osobnich-udaju", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [apps, authors, revealItems] = await Promise.all([
    getCatalogApps(),
    getAllCatalogAuthors(),
    getRevealItems().catch(() => []),
  ]);

  const entries: MetadataRoute.Sitemap = [
    ...STATIC_PAGES.map((page) => ({
      url: `${SITE_URL}${page.path}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    ...CATEGORIES.map((category) => ({
      url: `${SITE_URL}/kategorie/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/navody/${guide.slug}`,
      lastModified: new Date(guide.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...apps.map((app) => ({
      url: `${SITE_URL}/aplikace/${app.slug}`,
      lastModified: new Date(app.updatedAt),
      changeFrequency: "monthly" as const,
      priority: app.featured ? 0.9 : 0.7,
    })),
    // Prázdné nebo málo naplněné profily záměrně neindexujeme.
    ...authors
      .filter((author) => author.apps.length >= 2)
      .map((author) => ({
        url: `${SITE_URL}/tvurci/${author.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ...revealItems.map((item) => ({
      url: `${SITE_URL}/odhaleno/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];

  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
