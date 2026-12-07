import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { CATEGORIES } from "@/app/config/site";
import { requireUser } from "@/app/lib/auth";
import { getRecord, UcaError } from "@/app/lib/uca";
import { updateMyApp } from "../../actions";

export const metadata: Metadata = {
  title: "Upravit výtvor",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const KIND_OPTIONS = [
  { value: "app", label: "Aplikace" },
  { value: "game", label: "Hra" },
];

export default async function EditMyAppPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ chyba?: string; ulozene?: string }>;
}) {
  const user = await requireUser("/moje");
  const { id: rawId } = await params;
  const query = await searchParams;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) notFound();

  let record;
  try {
    record = await getRecord("apps", id, { actingIdentity: user.uuid });
  } catch (error) {
    if (error instanceof UcaError && error.status === 404) notFound();
    throw error;
  }

  const data = record.data as Record<string, unknown>;
  const text = (key: string) => (typeof data[key] === "string" ? String(data[key]) : "");
  const statusLabels: Record<string, string> = {
    draft: "Koncept",
    pending: "Čeká na kontrolu",
    approved: "Schváleno",
    rejected: "Zamítnuto",
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Moje výtvory", href: "/moje" }, { label: "Upravit" }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Správa výtvoru</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">{text("name") || `Výtvor #${record.id}`}</h1>
        </div>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-muted">
          {statusLabels[record.status] ?? record.status}
        </span>
      </div>

      {query.ulozene && (
        <div className="mt-4 rounded-2xl border border-lime-300/30 bg-lime-400/10 px-4 py-3 text-sm text-lime-100">
          Uloženo.
        </div>
      )}
      {query.chyba && (
        <div className="mt-4 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          {query.chyba === "limit"
            ? "Vyčerpal jsi limit publikací. Napiš nám na info@jetoai.cz."
            : query.chyba === "html"
              ? "HTML soubor neprošel kontrolou. Musí být jeden samostatný soubor do 1 MB bez externích závislostí."
              : "Uložení se nepovedlo. Zkus to znovu."}
        </div>
      )}

      <form action={updateMyApp} className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-7">
        <input type="hidden" name="id" value={record.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kind" className="mb-1.5 block text-sm font-semibold">Typ</label>
            <select id="kind" name="kind" defaultValue={text("kind") || "app"} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              {KIND_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">Kategorie</label>
            <select id="category" name="category" defaultValue={text("category")} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              <option value="">Nevybráno</option>
              {CATEGORIES.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Název *</label>
          <input id="name" name="name" defaultValue={text("name")} required maxLength={80} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="tagline" className="mb-1.5 block text-sm font-semibold">Krátký popis</label>
          <textarea id="tagline" name="tagline" defaultValue={text("tagline")} maxLength={160} rows={2} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">Podrobný popis</label>
          <textarea id="description" name="description" defaultValue={text("description")} maxLength={4000} rows={6} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="howTo" className="mb-1.5 block text-sm font-semibold">Návod k použití</label>
          <textarea id="howTo" name="howTo" defaultValue={text("howTo")} maxLength={2000} rows={5} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="appUrl" className="mb-1.5 block text-sm font-semibold">Adresa aplikace</label>
            <input id="appUrl" name="appUrl" type="url" defaultValue={text("appUrl")} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
          </div>
          <div>
            <label htmlFor="videoUrl" className="mb-1.5 block text-sm font-semibold">YouTube video</label>
            <input id="videoUrl" name="videoUrl" type="url" defaultValue={text("videoUrl")} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
          </div>
        </div>

        {data.playKind === "html" && process.env.NEXT_PUBLIC_HTML_HOSTING_ENABLED === "true" ? (
          <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
            <label htmlFor="htmlFile" className="mb-1.5 block text-sm font-semibold">Nová verze HTML souboru</label>
            <input id="htmlFile" name="htmlFile" type="file" accept=".html,text/html" className="block w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-bg px-3 py-3 text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink" />
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Nepovinné. Bez nového souboru zůstane předchozí HTML verze;
              po schválení se znovu nasadí. Nový soubor se zveřejní až po
              schválení. Max. 1 MB, bez externích závislostí.
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" name="submit" value="0" className="btn-ghost text-sm">Uložit</button>
          <button type="submit" name="submit" value="1" className="btn-primary text-sm">
            {record.status === "draft" ? "Odeslat ke kontrole" : "Uložit a odeslat znovu"}
          </button>
          <Link href="/moje" className="ml-auto self-center text-sm text-muted underline underline-offset-4">Zpět</Link>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          Odesláním se výtvor vrátí do stavu „čeká na kontrolu“. Pokud už byl
          schválený, veřejná verze se do nového schválení skryje.
        </p>
      </form>
    </div>
  );
}
