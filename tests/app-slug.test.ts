import { beforeEach, describe, expect, it, vi } from "vitest";

const { listRecords } = vi.hoisted(() => ({ listRecords: vi.fn() }));
vi.mock("@/app/lib/uca", () => ({ listRecords }));

import { uniqueAppSlug } from "@/app/lib/app-slug";
import { isValidSlug } from "@/app/lib/submission";

let stored: { id: number; status: string; slug: string }[] = [];

beforeEach(() => {
  stored = [];
  listRecords.mockReset();
  listRecords.mockImplementation(async (_: string, options: { filter: { slug: string } }) => {
    const records = stored.filter((record) => record.slug === options.filter.slug);
    return { records, total: records.length };
  });
});

describe("uniqueAppSlug", () => {
  it("první výtvor dostane adresu podle názvu a sám sebe nepovažuje za kolizi", async () => {
    stored = [{ id: 5, status: "pending", slug: "piskvorky" }];
    expect(await uniqueAppSlug("Piškvorky", 5)).toBe("piskvorky");
  });

  it.each(["approved", "pending"])("stejný název vedle výtvoru ve stavu %s dostane číslo", async (status) => {
    stored = [{ id: 5, status, slug: "piskvorky" }];
    expect(await uniqueAppSlug("Piškvorky", 57)).toBe("piskvorky-57");
  });

  it("koncept ani zamítnutý výtvor adresu neblokuje", async () => {
    stored = [
      { id: 5, status: "draft", slug: "piskvorky" },
      { id: 6, status: "rejected", slug: "piskvorky" },
    ];
    expect(await uniqueAppSlug("Piškvorky", 57)).toBe("piskvorky");
  });

  it("nepřepíše redakční aplikaci ani vyhrazený název", async () => {
    expect(await uniqueAppSlug("Snake Neon", 57)).toBe("snake-neon-57");
    expect(await uniqueAppSlug("Admin", 57)).toBe("admin-57");
    expect(await uniqueAppSlug("Trefa", 57)).toBe("trefa-57");
  });

  it("zvládne kolizi i u adresy s číslem", async () => {
    stored = [
      { id: 5, status: "approved", slug: "piskvorky" },
      { id: 6, status: "approved", slug: "piskvorky-57" },
    ];
    expect(await uniqueAppSlug("Piškvorky", 57)).toBe("vytvor-57");
  });

  it("dlouhý název a název bez písmen dají platnou adresu", async () => {
    const name = "Velmi dlouhý název ".repeat(6);
    stored = [{ id: 5, status: "approved", slug: await uniqueAppSlug(name, 1) }];
    const slug = await uniqueAppSlug(name, 123456);
    expect(slug).toMatch(/-123456$/);
    expect(isValidSlug(slug)).toBe(true);
    // Stejné pravidlo jako pro subdomény v UCA.
    for (const value of [slug, stored[0].slug]) expect(value).toMatch(/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/);
    expect(await uniqueAppSlug("🎮🎮🎮", 57)).toBe("vytvor-57");
    expect(await uniqueAppSlug("2048", 57)).toBe("aplikace-2048");
  });

  it("při výpadku úložiště dá adresu s číslem", async () => {
    listRecords.mockRejectedValue(new Error("down"));
    expect(await uniqueAppSlug("Piškvorky", 57)).toBe("piskvorky-57");
  });
});
