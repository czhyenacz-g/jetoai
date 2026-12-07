import { NextResponse } from "next/server";
import {
  buildStatusNotification,
  sendEmail,
} from "@/app/lib/notify";
import {
  updateRecord,
  listRecords,
  type UcaRecord,
} from "@/app/lib/uca";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  return header === `Bearer ${secret}`;
}

function authorEmail(record: UcaRecord): string | null {
  const value = record.data.authorEmail;
  return typeof value === "string" && /^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(value)
    ? value
    : null;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const results: { status: string; checked: number; sent: number }[] = [];

  for (const status of ["approved", "rejected"] as const) {
    let sent = 0;
    let records: UcaRecord[] = [];
    try {
      const result = await listRecords("apps", {
        status,
        perPage: 50,
        maxPages: 5,
      });
      records = result.records;
    } catch {
      return NextResponse.json(
        { ok: false, error: "UCA unavailable" },
        { status: 503 }
      );
    }

    for (const record of records) {
      const data = record.data as Record<string, unknown>;
      if (data.notifyStatus === status) continue;
      const email = authorEmail(record);
      if (!email) continue;
      const name = typeof data.name === "string" ? data.name : `Výtvor #${record.id}`;
      const sentOk = await sendEmail({
        to: email,
        ...buildStatusNotification({ recordId: record.id, name, status }),
      });
      if (!sentOk) continue;

      try {
        await updateRecord("apps", record.id, {
          data: { ...data, notifyStatus: status },
        });
        sent++;
      } catch {
        // E-mail už odešel; příště se nebude opakovat, jen se nepodařilo
        // označit stav. Raději zalogujeme, než abychom spamovali.
        console.error("Status notification sent but record update failed", record.id);
        sent++;
      }
    }

    results.push({ status, checked: records.length, sent });
  }

  return NextResponse.json({ ok: true, results });
}
