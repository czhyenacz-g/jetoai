import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { requireUser } from "@/app/lib/auth";
import { updateProfile } from "../actions";

export const metadata: Metadata = {
  title: "Můj profil",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function MyProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ chyba?: string; ulozene?: string }>;
}) {
  const user = await requireUser("/moje/profil");
  const query = await searchParams;
  const profile = user.profile;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Moje výtvory", href: "/moje" }, { label: "Profil" }]} />
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Veřejný profil</p>
      <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Jak tě mají lidé vidět</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Přezdívku a bio zobrazujeme u tvých schválených výtvorů. E-mail
        zůstává soukromý.
      </p>

      {query.ulozene && (
        <div className="mt-4 rounded-2xl border border-lime-300/30 bg-lime-400/10 px-4 py-3 text-sm text-lime-100">
          Profil uložen.
        </div>
      )}
      {query.chyba && (
        <div className="mt-4 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          Uložení se nepovedlo. Zkus to znovu.
        </div>
      )}

      <form action={updateProfile} className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-7">
        <div>
          <label htmlFor="display_name" className="mb-1.5 block text-sm font-semibold">Přezdívka</label>
          <input id="display_name" name="display_name" defaultValue={profile?.display_name ?? ""} maxLength={80} required className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold">Krátké představení</label>
          <textarea id="bio" name="bio" defaultValue={profile?.bio ?? ""} maxLength={300} rows={4} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <label className="flex items-start gap-3 text-sm text-muted">
          <input type="checkbox" name="is_public" defaultChecked={profile?.is_public ?? false} className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent-rgb))]" />
          <span>Zobrazit profil veřejně u mých výtvorů.</span>
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary text-sm">Uložit profil</button>
          <Link href="/moje" className="btn-ghost text-sm">Zpět</Link>
        </div>
      </form>
    </div>
  );
}
