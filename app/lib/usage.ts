import "server-only";

import { getUcaConfig, UcaError } from "@/app/lib/uca";

type UsageResponse = {
  data: { allowed: boolean; used: number; remaining: number | null };
};

export class UsageLimitError extends Error {
  used: number;
  remaining: number;
  constructor(used: number, remaining: number) {
    super("Kvóta byla vyčerpána.");
    this.name = "UsageLimitError";
    this.used = used;
    this.remaining = remaining;
  }
}

/** Atomická kvóta v UCA (row lock). Limit se nikdy nepřekročí souběžně. */
export async function consumeUsage(
  key: string,
  period: string,
  limit: number,
  amount = 1
): Promise<{ used: number; remaining: number | null }> {
  const config = getUcaConfig();
  if (!config) throw new UcaError("Universal Content API není nakonfigurované.", 503);

  const response = await fetch(
    `${config.baseUrl}/api/v1/projects/${encodeURIComponent(config.project)}/usage/consume`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ key, period, limit, amount, mode: "consume" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    }
  );

  const payload = (await response.json().catch(() => ({}))) as {
    data?: { used: number; remaining: number | null };
    error?: { details?: { used?: number; remaining?: number } };
  };

  if (response.status === 429) {
    throw new UsageLimitError(
      Number(payload.error?.details?.used ?? limit),
      Number(payload.error?.details?.remaining ?? 0)
    );
  }

  if (!response.ok || !payload.data) {
    throw new UcaError("Kvótu teď nejde ověřit.", response.status);
  }

  return payload.data;
}

export async function releaseUsage(
  key: string,
  period: string,
  amount = 1
): Promise<void> {
  const config = getUcaConfig();
  if (!config) return;

  try {
    await fetch(
      `${config.baseUrl}/api/v1/projects/${encodeURIComponent(config.project)}/usage/consume`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          key,
          period,
          limit: 1_000_000_000,
          amount,
          mode: "release",
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );
  } catch {
    /* Uvolnění kvóty je best-effort; hlavní operace už selhala. */
  }
}
