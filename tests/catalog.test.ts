import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATALOG_APPS, getAllApps, getFeaturedApps, getRelatedApps } from "@/app/lib/catalog";
import { AI_TOOLS, CATEGORIES, THEMES } from "@/app/config/site";

const PUBLIC = join(process.cwd(), "public");

describe("katalog", () => {
  it("má jedinečné slugy a platná povinná pole", () => {
    const slugs = new Set<string>();
    for (const app of CATALOG_APPS) {
      expect(app.slug).toMatch(/^[a-z0-9-]+$/);
      expect(slugs.has(app.slug)).toBe(false);
      slugs.add(app.slug);
      expect(app.name.length).toBeGreaterThan(2);
      expect(app.tagline.length).toBeLessThanOrEqual(160);
      expect(app.description.length).toBeGreaterThan(0);
      expect(app.howTo.length).toBeGreaterThan(0);
      expect(CATEGORIES.some((category) => category.slug === app.category)).toBe(true);
      expect(app.aiTools.length).toBeGreaterThan(0);
      for (const tool of app.aiTools) {
        expect(AI_TOOLS.some((allowed) => allowed.slug === tool)).toBe(true);
      }
      expect(Number.isNaN(Date.parse(app.publishedAt))).toBe(false);
      expect(Number.isNaN(Date.parse(app.updatedAt))).toBe(false);
      expect(app.screenshots.length).toBeGreaterThan(0);
      expect(app.dataNotice.length).toBeGreaterThan(10);
    }
  });

  it("má existující lokální obrázky", () => {
    for (const app of CATALOG_APPS) {
      expect(existsSync(join(PUBLIC, app.cover.src)), app.cover.src).toBe(true);
      for (const shot of app.screenshots) {
        expect(existsSync(join(PUBLIC, shot.src)), shot.src).toBe(true);
      }
    }
  });

  it("má existující interní HTML aplikace", () => {
    for (const app of CATALOG_APPS) {
      if (app.play.kind !== "internal") continue;
      expect(app.play.url).toMatch(/^\/apps\/[a-z0-9-]+\/index\.html$/);
      const file = join(PUBLIC, app.play.url);
      expect(existsSync(file), app.play.url).toBe(true);
      expect(statSync(file).size).toBeLessThan(1024 * 1024);
    }
  });

  it("řadí nejnovější první a vrací doporučené", () => {
    const apps = getAllApps();
    for (let i = 1; i < apps.length; i += 1) {
      expect(Date.parse(apps[i - 1].publishedAt)).toBeGreaterThanOrEqual(
        Date.parse(apps[i].publishedAt)
      );
    }
    const featured = getFeaturedApps(3);
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.every((app) => app.featured)).toBe(true);
  });

  it("nevrací stejnou aplikaci mezi souvisejícími", () => {
    for (const app of CATALOG_APPS) {
      const related = getRelatedApps(app, 3);
      expect(related.every((item) => item.slug !== app.slug)).toBe(true);
    }
  });

  it("má tři témata se existujícím hero obrázkem", () => {
    expect(THEMES.map((theme) => theme.id)).toEqual([
      "neon-purple",
      "cyber-green",
      "neon-fire",
    ]);
    for (const theme of THEMES) {
      expect(existsSync(join(PUBLIC, theme.hero.desktop))).toBe(true);
      expect(existsSync(join(PUBLIC, theme.hero.mobile))).toBe(true);
    }
  });
});

describe("indexovatelnost redakčního obsahu", () => {
  it("nemá v textech falešná hodnocení ani počty uživatelů", () => {
    const text = JSON.stringify(CATALOG_APPS).toLowerCase();
    expect(text).not.toContain("hvězdiček");
    expect(text).not.toContain("recenzí");
    expect(text).not.toMatch(/\d+\s+(uživatelů|stažení|hodnocení)/);
  });

  it("redakční výjimka z videa je vždy popsaná", () => {
    for (const app of CATALOG_APPS) {
      if (!app.videoUrl) {
        expect(app.editorialExemption, app.slug).toBeTruthy();
      }
    }
  });
});
