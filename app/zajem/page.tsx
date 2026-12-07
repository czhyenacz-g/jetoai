import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { InterestForm } from "@/app/components/InterestForm";
import { getCatalogApp, getCatalogApps } from "@/app/lib/catalog-live";

export const metadata: Metadata = {
  title: "Mám zájem o aplikaci",
  description:
    "Chceš aplikaci koupit, získat licenci nebo zdrojový kód? Pošli poptávku a JeToAI.cz ji předá autorovi.",
  robots: { index: false, follow: true },
};

export default async function InterestPage({
  searchParams,
}: {
  searchParams: Promise<{ app?: string }>;
}) {
  const { app: appSlug } = await searchParams;
  const app = appSlug ? await getCatalogApp(appSlug) : undefined;
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!app) {
    const apps = await getCatalogApps();
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Obchodní zájem" }]} />
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Mám zájem o aplikaci</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Vyber aplikaci, o kterou máš zájem. Poptávku předáme autorovi a
          domluvíme další postup.
        </p>
        <ul className="mt-6 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-surface/50">
          {apps.filter((item) => item.interestEnabled).map((item) => (
            <li key={item.slug}>
              <Link href={`/zajem?app=${item.slug}`} className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-white/5">
                <span>
                  <span className="block font-semibold text-ink">{item.name}</span>
                  <span className="block text-xs text-muted">{item.tagline}</span>
                </span>
                <span className="text-accent" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Domů", href: "/" },
          { label: "Katalog", href: "/aplikace" },
          { label: app.name, href: `/aplikace/${app.slug}` },
          { label: "Obchodní zájem" },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Obchodní poptávka</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
            Mám zájem o {app.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Ať už chceš projekt koupit, získat licenci, zdrojový kód nebo
            navrhnout spolupráci, napiš nám základní informace. Poptávku
            předáme autorovi a ozveme se s dalším postupem.
          </p>
          <div className="mt-6 rounded-2xl border border-white/10 bg-surface/60 p-4">
            <InterestForm appSlug={app.slug} appName={app.name} turnstileSiteKey={turnstileSiteKey} />
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
            <h2 className="font-display text-lg font-bold">Jak to funguje</h2>
            <ol className="mt-3 space-y-3 text-sm text-muted">
              <li><strong className="text-ink">1.</strong> Pošleš poptávku s kontaktem a představou.</li>
              <li><strong className="text-ink">2.</strong> Ověříme, že jde o vážný zájem, a kontaktujeme autora.</li>
              <li><strong className="text-ink">3.</strong> Domluvíme rozsah, cenu a podmínky. Provize je 10 % a sjednává se předem.</li>
              <li><strong className="text-ink">4.</strong> Kontakty si předáme až se souhlasem obou stran.</li>
            </ol>
          </div>
          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Bezpečnost:</strong> Nikdy neposílej peníze
            před podpisem smlouvy nebo písemnou dohodou. JeToAI.cz není
            v současné fázi finanční prostředník ani úschova peněz.
          </div>
          <Link href={`/aplikace/${app.slug}`} className="btn-ghost w-full text-sm">
            Zpět na aplikaci
          </Link>
        </aside>
      </div>
    </div>
  );
}
