import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { requireUser } from "@/app/lib/auth";
import { CATEGORIES } from "@/app/config/site";
import { createDraft } from "../actions";

export const metadata: Metadata = {
  title: "Nový koncept",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NewDraftPage() {
  await requireUser("/moje/koncept");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Moje výtvory", href: "/moje" }, { label: "Nový koncept" }]} />
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Koncept</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">Rozpracovaný výtvor</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Koncept je uložený v UCA a vidíš ho jen ty. Můžeš ho kdykoli doplnit a
        odeslat ke kontrole. Publikace se počítá až při odeslání, ne při uložení
        konceptu.
      </p>

      <div className="mt-5 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-muted">
        <strong className="text-ink">Nahráváš hotovou HTML hru?</strong>{" "}
        Po uložení konceptu otevři jeho úpravy. Tam nahraješ hlavní obrázek
        a v části „Jak se má výtvor spustit?“ můžeš vybrat „Vlastní HTML hra“.
        Vše můžeš udělat i rovnou v{" "}
        <Link href="/pridat" className="text-accent underline underline-offset-4">
          publikačním průvodci
        </Link>.
      </div>

      <form action={createDraft} className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-7">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Název *</label>
          <input id="name" name="name" required maxLength={80} placeholder="Např. Pavouk turnaje" className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent/60 focus:outline-none" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kind" className="mb-1.5 block text-sm font-semibold">Typ</label>
            <select id="kind" name="kind" className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              <option value="app">Aplikace</option>
              <option value="game">Hra</option>
            </select>
          </div>
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">Kategorie</label>
            <select id="category" name="category" className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              <option value="">Zatím nevybráno</option>
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>{category.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="tagline" className="mb-1.5 block text-sm font-semibold">Krátký popis</label>
          <textarea id="tagline" name="tagline" maxLength={160} rows={2} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">Podrobný popis</label>
          <textarea id="description" name="description" maxLength={4000} rows={5} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="howTo" className="mb-1.5 block text-sm font-semibold">Návod k použití</label>
          <textarea id="howTo" name="howTo" maxLength={2000} rows={4} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="appUrl" className="mb-1.5 block text-sm font-semibold">Adresa aplikace</label>
            <input id="appUrl" name="appUrl" type="url" placeholder="https://…" className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
          </div>
          <div>
            <label htmlFor="videoUrl" className="mb-1.5 block text-sm font-semibold">YouTube video <span className="font-normal text-muted">(nepovinné)</span></label>
            <input id="videoUrl" name="videoUrl" type="url" placeholder="https://youtu.be/…" className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary text-sm">Uložit koncept</button>
          <Link href="/moje" className="btn-ghost text-sm">Zpět</Link>
        </div>
      </form>
    </div>
  );
}
