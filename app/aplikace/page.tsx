import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { CatalogBrowser } from "@/app/components/CatalogBrowser";
import { JsonLd } from "@/app/components/JsonLd";
import { getCatalogApps } from "@/app/lib/catalog-live";
import { SITE_URL } from "@/app/config/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const filtered = typeof params.q === "string" && params.q.trim().length > 0;
  return {
    title: "Katalog AI aplikací a her",
    description:
      "Prohlížej aplikace a hry vytvořené s pomocí umělé inteligence. Filtruj podle kategorie, typu a použitého AI nástroje. Vše si vyzkoušíš přímo v prohlížeči.",
    alternates: { canonical: "/aplikace" },
    // Filtrované výsledky nejsou samostatná indexovatelná stránka.
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; typ?: string; kategorie?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const kind = params.typ === "hra" ? "game" : params.typ === "aplikace" ? "app" : "all";
  const category = typeof params.kategorie === "string" ? params.kategorie : "";
  const apps = await getCatalogApps();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Katalog AI aplikací a her",
    numberOfItems: apps.length,
    itemListElement: apps.map((app, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/aplikace/${app.slug}`,
      name: app.name,
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={itemListJsonLd} />
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Katalog" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Katalog</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          AI aplikace a hry
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Všechno, co tady najdeš, vzniklo s pomocí umělé inteligence. Vyzkoušej
          to přímo v prohlížeči, bez instalace a registrace. Filtruj podle
          kategorie, typu nebo nástroje, který autoři použili.
        </p>
      </div>

      <div className="mt-8">
        <CatalogBrowser
          apps={apps}
          initialQuery={query}
          initialKind={kind}
          initialCategory={category}
        />
      </div>

      <div className="mt-12 rounded-3xl border border-accent/30 bg-accent/10 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-display text-xl font-bold">Máš vlastní výtvor?</h2>
          <p className="mt-1 text-sm text-muted">
            Aplikace i hra. Stačí jeden HTML soubor nebo odkaz na funkční web.
            Publikování je během zaváděcího období zdarma.
          </p>
        </div>
        <Link href="/pridat" className="btn-primary mt-4 flex-none text-sm sm:mt-0">
          Přidat výtvor
        </Link>
      </div>
    </div>
  );
}
