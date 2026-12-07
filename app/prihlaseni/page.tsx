import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import {
  getCurrentUser,
  isAuthConfigured,
  isGoogleConfigured,
  safeReturnTo,
} from "@/app/lib/auth";

export const metadata: Metadata = {
  title: "Přihlášení tvůrce",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ stav?: string; returnTo?: string }>;
}) {
  const query = await searchParams;
  const user = await getCurrentUser();
  const configured = isAuthConfigured();
  const googleReady = isGoogleConfigured();

  if (user) redirect(safeReturnTo(query.returnTo));

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Přihlášení" }]} />

      <div className="rounded-3xl border border-white/10 bg-surface/60 p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Pro tvůrce</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
          Přihlas se a spravuj své výtvory
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Účty slouží k publikování aplikací a her, ukládání konceptů a
          sledování stavu moderace. Přihlašujeme přes Google, žádné další heslo
          si nepamatuješ.
        </p>

        {query.stav === "chyba" && (
          <div className="mt-5 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            Přihlášení se nepovedlo. Zkus to znovu.
          </div>
        )}
        {query.stav === "nepripraveno" && (
          <div className="mt-5 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
            Přihlášení zatím není nakonfigurované. Účty se otevřou po dokončení
            Google OAuth a ochrany proti botům.
          </div>
        )}

        {configured ? (
          <a
            href={`/api/auth/google/login?returnTo=${encodeURIComponent(safeReturnTo(query.returnTo))}`}
            className="btn-primary mt-6 w-full text-base"
          >
            Pokračovat přes Google
          </a>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/10 bg-bg/60 p-4 text-sm leading-relaxed text-muted">
            <strong className="text-ink">Přihlášení je dočasně vypnuté.</strong>{" "}
            {googleReady
              ? "Chybí zapnutí účtů v konfiguraci."
              : "Chybí Google OAuth credentials a SESSION_SECRET."}{" "}
            Publikování je proto zavřené. Napiš nám na{" "}
            <a href="mailto:info@jetoai.cz" className="text-accent underline underline-offset-4">info@jetoai.cz</a>.
          </div>
        )}

        <div className="mt-6 border-t border-white/10 pt-5 text-xs leading-relaxed text-muted">
          Přihlášením souhlasíš s{" "}
          <Link href="/podminky-pouziti" className="text-accent underline underline-offset-4">podmínkami použití</Link>{" "}
          a{" "}
          <Link href="/zasady-ochrany-osobnich-udaju" className="text-accent underline underline-offset-4">zásadami ochrany údajů</Link>.
          Veřejně zobrazujeme jen přezdívku a bio; e-mail zůstává soukromý.
        </div>
      </div>
    </div>
  );
}
