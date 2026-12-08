import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { requireUser } from "@/app/lib/auth";
import {
  getPublicationUsage,
  publicationUserKeyFromIdentity,
} from "@/app/lib/publication-limits";
import { listRecords } from "@/app/lib/uca";
import { deleteMyApp } from "./actions";

export const metadata: Metadata = {
  title: "Moje výtvory",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; className: string }> = {
  draft: { label: "Koncept", className: "border-white/15 bg-white/5 text-muted" },
  pending: { label: "Čeká na kontrolu", className: "border-amber-300/40 bg-amber-400/10 text-amber-200" },
  approved: { label: "Schváleno", className: "border-lime-300/40 bg-lime-400/10 text-lime-200" },
  rejected: { label: "Zamítnuto", className: "border-rose-300/40 bg-rose-400/10 text-rose-200" },
};

export default async function MyAppsPage({
  searchParams,
}: {
  searchParams: Promise<{ odeslano?: string }>;
}) {
  const user = await requireUser("/moje");
  const query = await searchParams;
  const userKey = publicationUserKeyFromIdentity(user.uuid);
  const [records, usage] = await Promise.all([
    listRecords("apps", { actingIdentity: user.uuid, perPage: 50, maxPages: 2 }),
    getPublicationUsage(userKey).catch(() => null),
  ]);
  const revisionParents = new Set(
    records.records
      .map((record) => Number(record.data?.revisionOf))
      .filter((value) => Number.isInteger(value) && value > 0)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Moje výtvory" }]} />

      {query.odeslano && (
        <div role="status" className="mt-4 rounded-2xl border border-amber-300/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          ✓ Odesláno ke schválení. Výtvor je ve frontě ruční kontroly.
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Tvůrce</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
            Moje výtvory
          </h1>
          <p className="mt-2 text-sm text-muted">
            {user.profile?.display_name ?? "Tvůrce"}
            {user.profile?.is_public ? " · veřejný profil" : " · neveřejný profil"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/moje/profil" className="btn-ghost text-sm">Upravit profil</Link>
          <Link href="/moje/koncept" className="btn-primary text-sm">＋ Nový koncept</Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-surface/60 p-4">
          <div className="text-xs text-muted">Celkem výtvorů</div>
          <div className="mt-1 font-display text-2xl font-extrabold">{records.total}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-surface/60 p-4">
          <div className="text-xs text-muted">Zbývající bezplatné publikace</div>
          <div className="mt-1 font-display text-2xl font-extrabold">{usage?.remainingFree ?? "—"}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-surface/60 p-4">
          <div className="text-xs text-muted">Dnes odesláno</div>
          <div className="mt-1 font-display text-2xl font-extrabold">
            {usage ? `${usage.usedToday} / ${usage.dailyLimit}` : "—"}
          </div>
        </div>
      </div>

      {records.records.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-white/15 p-10 text-center">
          <div className="text-4xl" aria-hidden="true">✨</div>
          <h2 className="mt-3 font-display text-xl font-bold">Zatím tu nic není</h2>
          <p className="mt-2 text-sm text-muted">
            Vytvoř první koncept. Můžeš ho rozpracovat a odeslat, až bude
            připravený.
          </p>
          <Link href="/moje/koncept" className="btn-primary mt-5 text-sm">Vytvořit koncept</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {records.records.map((record) => {
            const data = record.data as Record<string, unknown>;
            const status = STATUS[record.status] ?? STATUS.draft;
            const name = typeof data.name === "string" ? data.name : `Výtvor #${record.id}`;
            const tagline = typeof data.tagline === "string" ? data.tagline : "";

            return (
              <div key={record.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-surface/60 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${status.className}`}>
                      {status.label}
                    </span>
                    {typeof data.revisionOf === "number" ? (
                      <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent">
                        Nová verze
                      </span>
                    ) : revisionParents.has(record.id) ? (
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-muted">
                        Veřejná verze
                      </span>
                    ) : null}
                    <span className="text-xs text-muted">#{record.id}</span>
                  </div>
                  <h2 className="mt-1.5 truncate font-display text-lg font-bold">{name}</h2>
                  <p className="truncate text-sm text-muted">{tagline || "Bez krátkého popisu"}</p>
                </div>
                <div className="flex flex-none flex-wrap gap-2">
                  {record.status === "approved" && typeof data.slug === "string" ? (
                    <Link href={`/aplikace/${data.slug}`} className="btn-ghost !px-3 !py-2 text-xs">
                      Zobrazit
                    </Link>
                  ) : null}
                  <Link href={`/moje/${record.id}/upravit`} className="btn-ghost !px-3 !py-2 text-xs">
                    Upravit
                  </Link>
                  <form action={deleteMyApp}>
                    <input type="hidden" name="id" value={record.id} />
                    <button type="submit" className="rounded-xl border border-rose-300/30 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/10">
                      Smazat
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
