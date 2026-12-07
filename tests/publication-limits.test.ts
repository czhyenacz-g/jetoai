import { describe, expect, it, vi } from "vitest";

const { listRecords, createRecord } = vi.hoisted(() => ({
  listRecords: vi.fn(),
  createRecord: vi.fn(),
}));

vi.mock("@/app/lib/uca", () => ({
  listRecords,
  createRecord,
}));

import {
  checkPublicationLimit,
  computePublicationUsage,
  getPublicationUsage,
  publicationUserKey,
  recordPublication,
} from "@/app/lib/publication-limits";

const NOW = new Date("2026-12-07T12:00:00Z");

describe("publicationUserKey", () => {
  it("je stabilní a neobsahuje e-mail", () => {
    const key = publicationUserKey(" Test@Example.com ");
    expect(key).toBe(publicationUserKey("test@example.com"));
    expect(key).toMatch(/^email:[a-f0-9]{64}$/);
    expect(key).not.toContain("test@example.com");
    expect(publicationUserKey("jiny@example.com")).not.toBe(key);
  });
});

describe("computePublicationUsage", () => {
  it("spočítá zůstatek a dnešní využití", () => {
    const usage = computePublicationUsage({
      total: 2,
      entries: [
        { createdAt: "2026-12-07T10:00:00Z" },
        { createdAt: "2026-12-01T10:00:00Z" },
      ],
      now: NOW,
      freeLimit: 3,
      dailyLimit: 1,
      launchFree: false,
    });
    expect(usage).toMatchObject({
      used: 2,
      remainingFree: 1,
      usedToday: 1,
      dailyRemaining: 0,
      freeLimit: 3,
    });
  });

  it("ignoruje neplatná data", () => {
    const usage = computePublicationUsage({
      total: 1,
      entries: [{ createdAt: "nesmysl" }],
      now: NOW,
      dailyLimit: 1,
    });
    expect(usage.usedToday).toBe(0);
  });
});

describe("checkPublicationLimit", () => {
  const base = {
    used: 0,
    remainingFree: 3,
    usedToday: 0,
    dailyLimit: 1,
    dailyRemaining: 1,
    freeLimit: 3,
    launchFree: false,
  };

  it("povolí první publikaci", () => {
    expect(checkPublicationLimit(base).ok).toBe(true);
  });

  it("zablokuje druhou publikaci ve 24 hodinách", () => {
    const result = checkPublicationLimit({ ...base, usedToday: 1 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("24 hodin");
  });

  it("zablokuje čtvrtou publikaci mimo zaváděcí režim", () => {
    const result = checkPublicationLimit({ ...base, used: 3, remainingFree: 0 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("bezplatné publikace");
  });

  it("v zaváděcím režimu povolí další publikaci, ale eviduje ji", () => {
    expect(
      checkPublicationLimit({ ...base, used: 5, remainingFree: 0, launchFree: true }).ok
    ).toBe(true);
  });
});

describe("UCA evidence", () => {
  it("načte usage z ledgeru", async () => {
    listRecords.mockResolvedValue({
      total: 2,
      records: [
        { data: { createdAt: "2026-12-07T10:00:00Z" } },
        { data: { createdAt: "2026-12-01T10:00:00Z" } },
      ],
    });
    const usage = await getPublicationUsage("email:abc");
    expect(usage.used).toBe(2);
    expect(listRecords).toHaveBeenCalledWith(
      "publication_ledger",
      expect.objectContaining({ filter: { userKey: "email:abc" } })
    );
  });

  it("zapíše tier free pro první publikaci", async () => {
    createRecord.mockResolvedValue({ id: 1 });
    await recordPublication({
      userKey: "email:abc",
      appSlug: "test",
      appRecordId: 10,
      usage: {
        used: 0,
        remainingFree: 3,
        usedToday: 0,
        dailyLimit: 1,
        dailyRemaining: 1,
        freeLimit: 3,
        launchFree: false,
      },
    });
    expect(createRecord).toHaveBeenCalledWith(
      "publication_ledger",
      expect.objectContaining({ userKey: "email:abc", tier: "free", appRecordId: 10 })
    );
  });
});
