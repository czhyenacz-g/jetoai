import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs, buildBreadcrumbJsonLd } from "@/app/components/Breadcrumbs";
import { AppCard } from "@/app/components/AppCard";
import { JsonLd } from "@/app/components/JsonLd";
import { CATEGORIES, SITE_URL, getCategory } from "@/app/config/site";
import { getCatalogAppsByCategory } from "@/app/lib/catalog-live";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  const count = (await getCatalogAppsByCategory(category.slug)).length;
  return {
    title: `${category.name} vytvořené s AI`,
    description: `${category.description} Na JeToAI.cz najdeš ${count} ${count === 1 ? "výtvor" : count < 5 ? "výtvory" : "výtvorů"} v kategorii ${category.name}.`,
    alternates: { canonical: `/kategorie/${category.slug}` },
    openGraph: {
      title: `${category.name} vytvořené s AI | JeToAI.cz`,
      description: category.description,
      url: `${SITE_URL}/kategorie/${category.slug}`,
      images: [{ url: category.image.desktop, width: 1280, height: 720, alt: category.image.alt }],
    },
    robots: count > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const apps = await getCatalogAppsByCategory(category.slug);
  const url = `${SITE_URL}/kategorie/${category.slug}`;
  const breadcrumbs = [
    { label: "Domů", href: "/" },
    { label: "Katalog", href: "/aplikace" },
    { label: category.name },
  ];

  const jsonLd = [
    buildBreadcrumbJsonLd(breadcrumbs, SITE_URL, url),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${category.name} vytvořené s AI`,
      description: category.description,
      url,
      inLanguage: "cs-CZ",
      isPartOf: { "@type": "WebSite", name: "JeToAI.cz", url: SITE_URL },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: apps.length,
        itemListElement: apps.map((app, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/aplikace/${app.slug}`,
          name: app.name,
        })),
      },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={breadcrumbs} />

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Kategorie · {apps.length} {apps.length === 1 ? "výtvor" : apps.length < 5 ? "výtvory" : "výtvorů"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {category.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{category.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/aplikace" className="btn-ghost text-sm">Celý katalog</Link>
            <Link href="/pridat" className="btn-primary text-sm">Přidat výtvor</Link>
          </div>
        </div>
        <div className="img-frame relative aspect-[16/9] overflow-hidden rounded-3xl border border-white/10">
          <Image
            src={category.image.desktop}
            alt={category.image.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/50 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
            {category.icon} {category.shortName}
          </span>
        </div>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((app, index) => (
          <AppCard key={app.slug} app={app} priority={index < 2} />
        ))}
      </div>

      {apps.length === 0 && (
        <div className="mt-10 rounded-3xl border border-dashed border-white/15 p-12 text-center">
          <p className="font-display text-xl font-bold">Tahle kategorie ještě čeká na první výtvor.</p>
          <p className="mt-2 text-sm text-muted">Můžeš být první. Publikování je během zaváděcího období zdarma.</p>
          <Link href="/pridat" className="btn-primary mt-5 text-sm">Přidat výtvor</Link>
        </div>
      )}

      <div className="mt-12 rounded-3xl border border-white/10 bg-surface/50 p-6">
        <h2 className="font-display text-xl font-bold">Jak kategorie funguje</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Do kategorie {category.name} řadíme výtvory podle jejich hlavního účelu.
          Hranice nejsou vždy ostré — hra může učit a kalkulačka bavit. Pokud si
          nejsi jistý, vyber kategorii, které je výtvor nejblíž. U publikování
          můžeš zvolit jen jednu hlavní kategorii, aby katalog zůstal přehledný.
        </p>
      </div>
    </div>
  );
}
