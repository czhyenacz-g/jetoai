import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, buildBreadcrumbJsonLd } from "@/app/components/Breadcrumbs";
import { AppCard } from "@/app/components/AppCard";
import { JsonLd } from "@/app/components/JsonLd";
import { SITE_URL } from "@/app/config/site";
import { SEED_APPS } from "@/app/lib/catalog";
import { getCatalogAuthor } from "@/app/lib/catalog-live";

export const dynamicParams = true;
export const revalidate = 60;

export function generateStaticParams() {
  return Array.from(new Set(SEED_APPS.map((app) => app.author.slug))).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = await getCatalogAuthor(slug);
  if (!author) return {};
  return {
    title: `${author.name} – tvůrce na JeToAI.cz`,
    description:
      author.bio ??
      `Veřejný profil tvůrce ${author.name} a přehled jeho aplikací a her vytvořených s pomocí AI.`,
    alternates: { canonical: `/tvurci/${slug}` },
    robots: author.apps.length >= 2 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = await getCatalogAuthor(slug);
  if (!author) notFound();

  const url = `${SITE_URL}/tvurci/${slug}`;
  const breadcrumbs = [
    { label: "Domů", href: "/" },
    { label: "Katalog", href: "/aplikace" },
    { label: author.name },
  ];

  const jsonLd = [
    buildBreadcrumbJsonLd(breadcrumbs, SITE_URL, url),
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url,
      name: `${author.name} – tvůrce`,
      inLanguage: "cs-CZ",
      mainEntity: {
        "@type": "Person",
        name: author.name,
        description: author.bio,
        url,
      },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={breadcrumbs} />

      <div className="rounded-3xl border border-white/10 bg-[linear-gradient(135deg,rgb(var(--accent-rgb)/0.16),transparent_60%),var(--surface)] p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-5">
          <span className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-accent2 to-accent font-display text-3xl font-extrabold text-black shadow-glow">
            {author.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Tvůrce</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">{author.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{author.bio}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl border border-white/10 bg-bg/60 px-4 py-3">
              <div className="font-display text-2xl font-extrabold">{author.apps.length}</div>
              <div className="text-[11px] text-muted">výtvorů</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-bg/60 px-4 py-3">
              <div className="font-display text-2xl font-extrabold">AI</div>
              <div className="text-[11px] text-muted">nástroje</div>
            </div>
          </div>
        </div>
        <p className="mt-5 text-xs text-muted">
          Veřejný profil zobrazuje jen výtvory schválené do katalogu. Kontaktní
          údaje tvůrce nezveřejňujeme; obchodní poptávky zprostředkuje JeToAI.cz.
        </p>
      </div>

      <h2 className="mt-10 font-display text-2xl font-extrabold tracking-tight">Portfolio</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {author.apps.map((app, index) => (
          <AppCard key={app.slug} app={app} priority={index < 2} />
        ))}
      </div>
    </div>
  );
}
