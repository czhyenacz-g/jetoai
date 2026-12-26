import type { CatalogApp } from "./catalog";
import type { ShareItem } from "./uca-social";

/** Zapojení do UCA Social. Dřív vzniklé aplikace se zpětně nesdílejí. */
export const SOCIAL_SINCE = "2026-12-26";

/**
 * Nově schválené výtvory. Schválení může přijít dny po odeslání, proto čerstvost určuje updatedAt.
 * Nová verze už zveřejněné aplikace se nesdílí.
 */
export function shareItems(apps: readonly CatalogApp[], siteUrl: string): ShareItem[] {
  return apps
    .filter((app) => app.publishedAt >= SOCIAL_SINCE && !app.isRevision && !app.noindex)
    .map((app) => ({
      id: app.slug,
      title: app.name,
      perex: app.tagline,
      url: `${siteUrl}/aplikace/${app.slug}`,
      image: new URL(app.cover.src, siteUrl).toString(),
      publishedAt: app.updatedAt ?? app.publishedAt,
    }));
}
