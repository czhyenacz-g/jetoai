import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATALOG_APPS } from "@/app/lib/catalog";

const PUBLIC = join(process.cwd(), "public");

// Hostované aplikace mají zdroj také v /public/apps, platí pro ně stejná pravidla.
const OWN_APPS = CATALOG_APPS.filter((app) => app.play.kind !== "external");

describe("samostatné HTML aplikace", () => {
  it.each(OWN_APPS.map((app) => [app.slug]))(
    "%s je bezpečný jediný soubor",
    (slug) => {
      const html = readFileSync(join(PUBLIC, "apps", slug, "index.html"), "utf8");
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

  it("všechny vlastní aplikace mají unikátní cestu", () => {
    const urls = OWN_APPS.map((app) => app.play.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
