import { describe, expect, it, vi } from "vitest";

const { listApprovedRecords } = vi.hoisted(() => ({ listApprovedRecords: vi.fn() }));
vi.mock("@/app/lib/uca", () => ({ listApprovedRecords }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { getRemoteApps } from "@/app/lib/catalog-live";

async function play(data: Record<string, unknown>) {
  listApprovedRecords.mockResolvedValue([
    {
      id: 57,
      status: "approved",
      created_at: "2026-12-25T10:00:00Z",
      updated_at: "2026-12-25T10:00:00Z",
      media: [{ id: 1, uuid: "u", mime_type: "image/webp", public_url: "https://content-api.darbujan.com/a.webp" }],
      data: {
        name: "Piškvorky",
        slug: "piskvorky-57",
        tagline: "Klasické piškvorky pro dva hráče",
        description: "Hra pro dva hráče na jednom zařízení, s počítáním skóre.",
        category: "hry",
        ...data,
      },
    },
  ]);
  const [app] = await getRemoteApps();
  expect(app.name).toBe("Piškvorky");
  expect(app.slug).toBe("piskvorky-57");
  return app.play;
}

const SANDBOX = "https://sandbox.jetoai.cz/piskvorky-57/";

describe("spuštění výtvorů uživatelů", () => {
  it("použije vlastní subdoménu, jakmile ji UCA potvrdí", async () => {
    expect(await play({ playKind: "html", appUrl: SANDBOX, hostedUrl: "https://piskvorky-57.jetoai.cz/" })).toEqual({
      kind: "hosted",
      url: "https://piskvorky-57.jetoai.cz/",
      iframeAllowed: true,
    });
  });

  it("do té doby nebo při neplatné adrese zůstane u sandboxu", async () => {
    expect((await play({ playKind: "html", appUrl: SANDBOX })).url).toBe(SANDBOX);
    expect((await play({ playKind: "html", appUrl: SANDBOX, hostedUrl: "https://example.com/" })).url).toBe(SANDBOX);
  });

  it("externí aplikaci subdoménu nepodstrčí a sama se nevloží do rámu", async () => {
    const target = await play({ playKind: "external", appUrl: "https://example.com/", hostedUrl: "https://piskvorky-57.jetoai.cz/" });
    expect(target).toMatchObject({ kind: "external", url: "https://example.com/", iframeAllowed: false });
  });
});
