import { describe, expect, it } from "vitest";
import { GUIDES, GUIDE_CATEGORIES, getGuide, getGuidesByCategory } from "@/app/lib/guides";

describe("návody", () => {
  it("má 12 unikátních návodů s platnou kategorií", () => {
    expect(GUIDES.length).toBe(12);
    const slugs = new Set(GUIDES.map((guide) => guide.slug));
    expect(slugs.size).toBe(GUIDES.length);
    for (const guide of GUIDES) {
      expect(guide.slug).toMatch(/^[a-z0-9-]+$/);
      expect(guide.title.length).toBeGreaterThan(10);
      expect(guide.description.length).toBeGreaterThan(30);
      expect(guide.readingMinutes).toBeGreaterThan(0);
      expect(GUIDE_CATEGORIES.some((category) => category.slug === guide.category)).toBe(true);
      expect(guide.blocks.length).toBeGreaterThan(2);
      expect(guide.blocks.some((block) => block.type === "h")).toBe(true);
    }
  });

  it("umí vyhledat návod a kategorii", () => {
    expect(getGuide("exportovat-html")?.title).toContain("HTML");
    expect(getGuide("neexistuje")).toBeUndefined();
    expect(getGuidesByCategory("media").length).toBeGreaterThan(2);
  });
});
