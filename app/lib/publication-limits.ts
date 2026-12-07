import "server-only";

import { createHash } from "node:crypto";
import { PUBLISHING } from "@/app/config/site";
import { createRecord, listRecords } from "@/app/lib/uca";

export const PUBLICATION_LEDGER_COLLECTION = "publication_ledger";

export type PublicationLedgerData = {
  userKey: string;
  appSlug: string;
  appRecordId: number;
  createdAt: string;
  tier: "free" | "launch" | "paid";
};

export type PublicationUsage = {
  used: number;
  remainingFree: number;
  usedToday: number;
  dailyLimit: number;
  dailyRemaining: number;
  freeLimit: number;
  launchFree: boolean;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Stabilní, neveřejný klíč tvůrce. Do UCA se neukládá e-mail, jen hash.
 * Až budou účty, nahradí se stejným způsobem Google `sub` (bez e-mailu).
 */
export function publicationUserKey(email: string): string {
  return `email:${createHash("sha256").update(normalizeEmail(email)).digest("hex")}`;
}

/** Stabilní klíč z UCA identity (Google sub), používá se po aktivaci účtů. */
export function publicationUserKeyFromIdentity(identityUuid: string): string {
  return `identity:${identityUuid}`;
}

export function computePublicationUsage({
  total,
  entries,
  now = new Date(),
  freeLimit = PUBLISHING.freePublications,
  dailyLimit = PUBLISHING.dailyLimit,
  launchFree = PUBLISHING.launchFree,
}: {
  total: number;
  entries: Pick<PublicationLedgerData, "createdAt">[];
  now?: Date;
  freeLimit?: number;
  dailyLimit?: number;
  launchFree?: boolean;
}): PublicationUsage {
  const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;
  const usedToday = entries.filter((entry) => {
    const time = Date.parse(entry.createdAt);
    return Number.isFinite(time) && time >= dayAgo;
  }).length;

  return {
    used: Math.max(0, total),
    remainingFree: Math.max(0, freeLimit - total),
    usedToday,
    dailyLimit,
    dailyRemaining: Math.max(0, dailyLimit - usedToday),
    freeLimit,
    launchFree,
  };
}

export async function getPublicationUsage(userKey: string): Promise<PublicationUsage> {
  const { records, total } = await listRecords(PUBLICATION_LEDGER_COLLECTION, {
    filter: { userKey },
    perPage: 50,
    maxPages: 1,
  });

  const entries = records.map((record) => ({
    createdAt:
      typeof record.data.createdAt === "string"
        ? record.data.createdAt
        : record.created_at,
  }));

  return computePublicationUsage({ total, entries });
}

export function checkPublicationLimit(usage: PublicationUsage):
  | { ok: true }
  | { ok: false; reason: string } {
  if (usage.usedToday >= usage.dailyLimit) {
    return {
      ok: false,
      reason:
        "Dnes už jsi jeden výtvor odeslal. Další můžeš přidat za 24 hodin — chráníme tím frontu moderace.",
    };
  }
  if (usage.used >= usage.freeLimit && !usage.launchFree) {
    return {
      ok: false,
      reason:
        "Vyčerpal jsi bezplatné publikace. Napiš nám na info@jetoai.cz a domluvíme další postup; platby zatím nejsou spuštěné.",
    };
  }
  return { ok: true };
}

export async function hasPublicationEntry(
  userKey: string,
  appRecordId: number
): Promise<boolean> {
  const { records } = await listRecords(PUBLICATION_LEDGER_COLLECTION, {
    filter: { userKey },
    perPage: 50,
  });

  return records.some((record) => Number(record.data.appRecordId) === appRecordId);
}

export async function recordPublication(input: {
  userKey: string;
  appSlug: string;
  appRecordId: number;
  usage: PublicationUsage;
}): Promise<void> {
  await createRecord(PUBLICATION_LEDGER_COLLECTION, {
    userKey: input.userKey,
    appSlug: input.appSlug,
    appRecordId: input.appRecordId,
    createdAt: new Date().toISOString(),
    tier: input.usage.used < input.usage.freeLimit ? "free" : "launch",
    source: "jetoai-web",
  });
}
