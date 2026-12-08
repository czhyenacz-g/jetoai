import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, buildBreadcrumbJsonLd } from "@/app/components/Breadcrumbs";
import { JsonLd } from "@/app/components/JsonLd";
import { CopyText } from "@/app/components/CopyText";
import { SITE_URL } from "@/app/config/site";
import { GUIDES, GUIDE_CATEGORIES, getGuide } from "@/app/lib/guides";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/navody/${guide.slug}` },
    openGraph: {
      title: `${guide.title} | JeToAI.cz`,
      description: guide.description,
      url: `${SITE_URL}/navody/${guide.slug}`,
      type: "article",
    },
  };
}

function anchor(text: string, index: number): string {
  return `krok-${index + 1}-${text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)}`;
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const category = GUIDE_CATEGORIES.find((item) => item.slug === guide.category);
  const url = `${SITE_URL}/navody/${guide.slug}`;
  const breadcrumbs = [
    { label: "Domů", href: "/" },
    { label: "Návody", href: "/navody" },
    { label: guide.title },
  ];
  const headings = guide.blocks
    .map((block, index) => ({ block, index }))
    .filter((item) => item.block.type === "h")
    .map((item, order) => ({ text: item.block.type === "h" ? item.block.text : "", id: anchor(item.block.type === "h" ? item.block.text : "", order) }));

  const related = GUIDES.filter(
    (item) => item.slug !== guide.slug && item.category === guide.category
  ).slice(0, 3);

  const jsonLd = [
    buildBreadcrumbJsonLd(breadcrumbs, SITE_URL, url),
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: guide.title,
      description: guide.description,
      url,
      mainEntityOfPage: url,
      inLanguage: "cs-CZ",
      articleSection: category?.name,
      dateModified: guide.updatedAt,
      author: { "@type": "Organization", name: "JeToAI.cz", url: SITE_URL },
      publisher: { "@type": "Organization", name: "JeToAI.cz", url: SITE_URL },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={breadcrumbs} />

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <article>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="chip !border-accent/40 !bg-accent/10 !text-ink">{category?.name}</span>
            <span className="chip">{guide.readingMinutes} min čtení</span>
            <span className="chip">Aktualizováno {new Date(guide.updatedAt).toLocaleDateString("cs-CZ")}</span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{guide.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{guide.intro}</p>

          <div className="mt-8 space-y-5">
            {guide.blocks.map((block, index) => {
              if (block.type === "h") {
                const headingIndex = headings.findIndex((heading) => heading.text === block.text);
                return (
                  <h2
                    key={index}
                    id={headings[headingIndex]?.id}
                    className="scroll-mt-24 pt-3 font-display text-2xl font-extrabold tracking-tight"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "p") {
                return <p key={index} className="text-[15px] leading-relaxed text-muted">{block.text}</p>;
              }
              if (block.type === "bullets") {
                return (
                  <ul key={index} className="space-y-2 text-[15px] leading-relaxed text-muted">
                    {block.items.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-accent" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                );
              }
              if (block.type === "steps") {
                return (
                  <ol key={index} className="space-y-2.5">
                    {block.items.map((item, stepIndex) => (
                      <li key={item} className="flex gap-3 rounded-2xl border border-white/10 bg-surface/50 p-3.5 text-[15px] leading-relaxed text-muted">
                        <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-accent/15 text-sm font-bold text-accent">
                          {stepIndex + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                );
              }
              if (block.type === "note") {
                return (
                  <aside key={index} className="rounded-2xl border border-amber-300/30 bg-amber-400/10 p-4 text-sm leading-relaxed text-amber-100">
                    <strong>Poznámka:</strong> {block.text}
                  </aside>
                );
              }
              return (
                <div key={index} className="rounded-2xl border border-accent/30 bg-accent/10 p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-accent">Prompt ke zkopírování</span>
                    <CopyText text={block.text} label="Kopírovat" className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-ink hover:bg-white/10" />
                  </div>
                  <pre className="whitespace-pre-wrap rounded-xl bg-bg/70 p-3 font-mono text-xs leading-relaxed text-muted">{block.text}</pre>
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-3xl border border-accent/30 bg-accent/10 p-6">
            <h2 className="font-display text-xl font-bold">Máš výtvor podle návodu?</h2>
            <p className="mt-1 text-sm text-muted">
              Přidej ho do katalogu. Stačí odkaz nebo HTML, hlavní obrázek a popis. Video je nepovinné.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/pridat" className="btn-primary text-sm">Přidat výtvor</Link>
              <Link href="/navody" className="btn-ghost text-sm">Další návody</Link>
            </div>
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <nav className="rounded-3xl border border-white/10 bg-surface/60 p-5" aria-label="Obsah návodu">
            <h2 className="font-display text-lg font-bold">V tomto návodu</h2>
            <ol className="mt-3 space-y-2 text-sm text-muted">
              {headings.map((heading, index) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`} className="hover:text-ink">
                    {index + 1}. {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {related.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
              <h2 className="font-display text-lg font-bold">Související návody</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/navody/${item.slug}`} className="text-muted hover:text-accent">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5 text-xs leading-relaxed text-muted">
            Návody píšeme prakticky a bez slibů. Pokud narazíš na krok, který už
            neplatí, dej nám vědět na{" "}
            <a href="mailto:info@jetoai.cz" className="text-accent underline underline-offset-4">info@jetoai.cz</a>.
          </div>
        </aside>
      </div>
    </div>
  );
}
