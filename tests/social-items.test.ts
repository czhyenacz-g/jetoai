import { describe, expect, it } from "vitest";
import type { CatalogApp } from "../app/lib/catalog";
import { shareItems } from "../app/lib/social-items";

const app = (slug: string, extra: Partial<CatalogApp>) =>
  ({ slug, name: "Hra", tagline: "Krátký popis", publishedAt: "2026-12-27", updatedAt: "2026-12-30", cover: { src: "/a.webp" }, ...extra }) as CatalogApp;

describe("sdílení aplikací přes UCA Social", () => {
  it("bere nové schválené aplikace, ne staré, nové verze ani neindexované", () => {
    const items = shareItems(
      [app("nova", {}), app("stara", { publishedAt: "2026-12-05" }), app("verze", { isRevision: true }), app("skryta", { noindex: true })],
      "https://jetoai.cz",
    );
    expect(items).toEqual([
      { id: "nova", title: "Hra", perex: "Krátký popis", url: "https://jetoai.cz/aplikace/nova", image: "https://jetoai.cz/a.webp", publishedAt: "2026-12-30" },
    ]);
  });
});
