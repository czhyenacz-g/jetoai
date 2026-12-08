import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { JsonLd } from "@/app/components/JsonLd";
import { SITE_URL } from "@/app/config/site";
import { GUIDES, GUIDE_CATEGORIES } from "@/app/lib/guides";

export const metadata: Metadata = {
  title: "Návody: od nápadu k publikované AI aplikaci",
  description:
    "Praktické návody, jak vytvořit aplikaci nebo hru s AI, exportovat ji do HTML, nahrát screenshot a volitelně video a publikovat v katalogu.",
  alternates: { canonical: "/navody" },
};

export default function GuidesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Návody JeToAI.cz",
    numberOfItems: GUIDES.length,
    itemListElement: GUIDES.map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/navody/${guide.slug}`,
      name: guide.title,
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Návody" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Návody</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Od nápadu k publikované aplikaci
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Praktické postupy pro tvorbu s AI, export, screenshoty, volitelné video i
          publikování. Žádné teorie nazbyt — každý návod má kroky, které
          zvládneš dnes.
        </p>
      </div>

      <div className="mt-10 space-y-10">
        {GUIDE_CATEGORIES.map((category) => {
          const guides = GUIDES.filter((guide) => guide.category === category.slug);
          if (guides.length === 0) return null;
          return (
            <section key={category.slug} aria-labelledby={`guides-${category.slug}`}>
              <div className="mb-4">
                <h2 id={`guides-${category.slug}`} className="font-display text-2xl font-extrabold tracking-tight">
                  {category.name}
                </h2>
                <p className="text-sm text-muted">{category.description}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {guides.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/navody/${guide.slug}`}
                    className="card group flex h-full flex-col p-5"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                      {guide.readingMinutes} min čtení
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold leading-snug group-hover:text-accent">
                      {guide.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{guide.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                      Číst návod
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-12 rounded-3xl border border-accent/30 bg-accent/10 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-display text-xl font-bold">Máš hotovo?</h2>
          <p className="mt-1 text-sm text-muted">
            Přidej výtvor do katalogu. Kontrola je ruční a publikování je během
            zaváděcího období zdarma.
          </p>
        </div>
        <Link href="/pridat" className="btn-primary mt-4 flex-none text-sm sm:mt-0">Přidat výtvor</Link>
      </div>
    </div>
  );
}
