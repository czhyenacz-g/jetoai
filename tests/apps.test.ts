import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATALOG_APPS } from "@/app/lib/catalog";

const PUBLIC = join(process.cwd(), "public");

const INTERNAL_APPS = CATALOG_APPS.filter((app) => app.play.kind === "internal");

describe("samostatné HTML aplikace", () => {
  it.each(INTERNAL_APPS.map((app) => [app.slug, app.play] as const))(
    "%s je bezpečný jediný soubor",
    (slug, play) => {
      const html = readFileSync(join(PUBLIC, play.url), "utf8");
      expect(html.length).toBeLessThan(1024 * 1024);
      expect(html).toMatch(/<!doctype html>/i);
      expect(html).toMatch(/<meta[^>]+name="viewport"/i);
      expect(html).toMatch(/<html[^>]+lang="cs"/i);

      // Žádné externí zdroje ani síťová komunikace.
      expect(html).not.toMatch(/<script[^>]+src=/i);
      expect(html).not.toMatch(/<link[^>]+rel=["']stylesheet/i);
      expect(html).not.toMatch(/https?:\/\//i);
      expect(html).not.toMatch(/\bfetch\s*\(/i);
      expect(html).not.toMatch(/XMLHttpRequest/i);
      expect(html).not.toMatch(/navigator\.sendBeacon/i);
      expect(html).not.toMatch(/<iframe/i);
      expect(html).not.toMatch(/localStorage/i);
      expect(html).not.toMatch(/\beval\s*\(/i);
      expect(html).not.toMatch(/document\.cookie/i);

      // Ovládání a přístupnost.
      expect(html).toMatch(/aria-label/i);
      expect(html).toMatch(/@media\s*\(prefers-reduced-motion/i);
    }
  );

  it("všechny interní aplikace mají unikátní cestu", () => {
    const urls = INTERNAL_APPS.map((app) => app.play.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
