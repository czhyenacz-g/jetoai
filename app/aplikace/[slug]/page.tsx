import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, buildBreadcrumbJsonLd } from "@/app/components/Breadcrumbs";
import { JsonLd } from "@/app/components/JsonLd";
import { PlayFrame } from "@/app/components/PlayFrame";
import { ShareButton } from "@/app/components/ShareButton";
import { LazyYouTube } from "@/app/components/LazyYouTube";
import { AppCard } from "@/app/components/AppCard";
import {
  SITE_URL,
  getAiTool,
  getCategory,
} from "@/app/config/site";
import { SEED_APPS, type CatalogApp } from "@/app/lib/catalog";
import {
  getCatalogApp,
  getRelatedCatalogApps,
} from "@/app/lib/catalog-live";
import { parseYouTubeUrl } from "@/app/lib/youtube";

export const dynamicParams = true;
export const revalidate = 60;

export function generateStaticParams() {
  return SEED_APPS.map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const app = await getCatalogApp(slug);
  if (!app) return {};
  const category = getCategory(app.category);
  const url = `${SITE_URL}/aplikace/${app.slug}`;
  return {
    title: `${app.name} – ${app.kind === "game" ? "hra" : "aplikace"} vytvořená s AI`,
    description: app.tagline,
    alternates: { canonical: `/aplikace/${app.slug}` },
    openGraph: {
      title: `${app.name} | JeToAI.cz`,
      description: app.tagline,
      url,
      type: "article",
      images: [{ url: app.cover.src, width: app.cover.width, height: app.cover.height, alt: app.cover.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${app.name} | JeToAI.cz`,
      description: app.tagline,
      images: [app.cover.src],
    },
    robots: app.noindex ? { index: false, follow: true } : { index: true, follow: true },
  };
}

const APPLICATION_CATEGORY: Record<CatalogApp["category"], string> = {
  hry: "GameApplication",
  kancelar: "BusinessApplication",
  vzdelavani: "EducationalApplication",
  ostatni: "UtilitiesApplication",
};

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = await getCatalogApp(slug);
  if (!app) notFound();

  const category = getCategory(app.category);
  const tools = app.aiTools.map((tool) => getAiTool(tool)?.name).filter(Boolean) as string[];
  const related = await getRelatedCatalogApps(app, 3);
  const url = `${SITE_URL}/aplikace/${app.slug}`;
  const coverUrl = app.cover.src.startsWith("http") ? app.cover.src : `${SITE_URL}${app.cover.src}`;
  const video = app.videoUrl ? parseYouTubeUrl(app.videoUrl) : null;
  const playUrl = app.play.url;
  const external = app.play.kind === "external";
  const sandboxSameOrigin =
    app.play.kind === "external" &&
    app.play.iframeAllowed &&
    app.play.sandboxSameOrigin !== false;

  const breadcrumbs = [
    { label: "Domů", href: "/" },
    { label: "Katalog", href: "/aplikace" },
    { label: category?.name ?? "Kategorie", href: `/kategorie/${app.category}` },
    { label: app.name },
  ];

  const jsonLd = [
    buildBreadcrumbJsonLd(breadcrumbs, SITE_URL, url),
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: app.name,
      description: app.tagline,
      url,
      image: coverUrl,
      applicationCategory: APPLICATION_CATEGORY[app.category],
      operatingSystem: "Web",
      browserRequirements: "Moderní prohlížeč s podporou JavaScriptu.",
      inLanguage: "cs-CZ",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "CZK" },
      author: { "@type": "Organization", name: app.author.name },
      publisher: { "@type": "Organization", name: "JeToAI.cz", url: SITE_URL },
      datePublished: app.publishedAt,
      dateModified: app.updatedAt,
      keywords: [...app.tags, ...tools].join(", "),
      ...(video
        ? {
            video: {
              "@type": "VideoObject",
              name: `${app.name} – ukázka`,
              description: app.tagline,
              thumbnailUrl: [video.thumbnailUrl],
              uploadDate: app.publishedAt,
              embedUrl: video.embedUrl,
            },
          }
        : {}),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={breadcrumbs} />

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/kategorie/${app.category}`}
          className="chip !border-accent/40 !bg-accent/10 !text-ink"
        >
          <span aria-hidden="true">{category?.icon}</span> {category?.name}
        </Link>
        <span className="chip">{app.kind === "game" ? "🎮 Hra" : "🧩 Aplikace"}</span>
        {app.featured && <span className="chip !border-amber-300/40 !bg-amber-400/15 !text-amber-200">Doporučujeme</span>}
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{app.name}</h1>
          <p className="mt-3 text-lg leading-relaxed text-muted">{app.tagline}</p>
        </div>
        <ShareButton
          title={`${app.name} – JeToAI.cz`}
          text={app.tagline}
          className="btn-ghost text-sm"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="img-frame relative aspect-[16/9] overflow-hidden rounded-3xl border border-white/10">
          <Image
            src={app.cover.src}
            alt={app.cover.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-contain"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <a
            href="#spustit"
            className="absolute inset-0 flex items-center justify-center"
            aria-label={`Spustit ${app.name}`}
          >
            <span className="grid h-20 w-20 place-items-center rounded-full border border-white/30 bg-black/55 text-white shadow-glow backdrop-blur transition hover:scale-105">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7-11-7Z" />
              </svg>
            </span>
          </a>
        </div>

        <aside className="rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            <a href="#spustit" className="btn-primary flex-1 text-sm">
              Spustit {app.kind === "game" ? "hru" : "aplikaci"}
            </a>
            {external && (
              <a
                href={playUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-sm"
              >
                Nová karta
              </a>
            )}
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-muted">Autor</dt>
              <dd className="text-right font-semibold text-ink">
                <Link href={`/tvurci/${app.author.slug}`} className="hover:text-accent">
                  {app.author.name}
                </Link>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-muted">Použité AI nástroje</dt>
              <dd className="text-right font-semibold text-ink">{tools.join(", ")}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-muted">Publikováno</dt>
              <dd className="text-right text-ink">
                {new Date(app.publishedAt).toLocaleDateString("cs-CZ", { day: "numeric", month: "long", year: "numeric" })}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-muted">Aktualizováno</dt>
              <dd className="text-right text-ink">
                {new Date(app.updatedAt).toLocaleDateString("cs-CZ", { day: "numeric", month: "long", year: "numeric" })}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-muted">Cena</dt>
              <dd className="text-right font-semibold text-accent">Zdarma</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-2xl border border-white/10 bg-bg/60 p-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted">Data a soukromí</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{app.dataNotice}</p>
          </div>

          {app.interestEnabled && (
            <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/10 p-4">
              <h2 className="text-sm font-bold text-ink">Máš o aplikaci obchodní zájem?</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Koupě projektu, licence nebo zdrojového kódu. Poptávku předáme
                autorovi a domluvíme další postup.
              </p>
              <Link
                href={`/zajem?app=${app.slug}`}
                className="mt-3 inline-flex text-sm font-bold text-accent underline underline-offset-4"
              >
                Mám zájem o tuto aplikaci →
              </Link>
            </div>
          )}

          <a
            href={`mailto:info@jetoai.cz?subject=${encodeURIComponent(`Nahlášení: ${app.name}`)}`}
            className="mt-4 block text-xs text-muted underline underline-offset-4 hover:text-ink"
          >
            Nahlásit závadu nebo problém
          </a>
        </aside>
      </div>

      <section id="spustit" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Vyzkoušej hned</p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Spuštěná aplikace</h2>
          </div>
          <span className="text-xs text-muted">
            {external
              ? app.play.iframeAllowed
                ? "Externí aplikace v izolovaném rámu"
                : "Externí aplikace se otevře v nové kartě"
              : "Běží na JeToAI.cz v sandboxu"}
          </span>
        </div>

        {external && !app.play.iframeAllowed ? (
          <div className="rounded-3xl border border-white/10 bg-surface/60 p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold">Tahle aplikace běží na cizím webu</h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              {app.play.note ??
                "Autor ji hostuje mimo JeToAI.cz, proto ji nemůžeme vložit do bezpečného rámu. Otevře se v nové kartě a platí tam podmínky provozovatele."}
            </p>
            <a href={playUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 text-sm">
              Otevřít aplikaci v nové kartě ↗
            </a>
          </div>
        ) : (
          <PlayFrame
            src={playUrl}
            name={app.name}
            sandboxSameOrigin={sandboxSameOrigin}
            note={
              external
                ? "Externí aplikace běží na cizím hostingu. Je vložená v sandboxu, ale její chování řídí autor."
                : "Jde o jediný HTML soubor. Běží v sandboxu bez přístupu k účtům a datům JeToAI.cz."
            }
          />
        )}
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <article>
          <h2 className="font-display text-2xl font-extrabold tracking-tight">O aplikaci</h2>
          <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-muted">
            {app.description.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-9 font-display text-2xl font-extrabold tracking-tight">Jak na to</h2>
          <ol className="mt-4 space-y-3">
            {app.howTo.map((step, index) => (
              <li key={step} className="flex gap-3 rounded-2xl border border-white/10 bg-surface/50 p-4">
                <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-accent/15 text-sm font-bold text-accent">
                  {index + 1}
                </span>
                <span className="text-sm leading-relaxed text-muted">{step}</span>
              </li>
            ))}
          </ol>

          {video ? (
            <section className="mt-9">
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Ukázka videa</h2>
              <p className="mt-1 text-sm text-muted">Video se načte až po kliknutí a bez sledovacích cookies.</p>
              <div className="mt-3">
                <LazyYouTube video={video} title={`${app.name} – ukázka`} />
              </div>
            </section>
          ) : app.editorialExemption ? (
            <p className="mt-8 rounded-2xl border border-white/10 bg-surface/40 p-4 text-xs leading-relaxed text-muted">
              <strong className="text-ink">Poznámka k videu:</strong> {app.editorialExemption}
            </p>
          ) : null}
        </article>

        <aside>
          <h2 className="font-display text-2xl font-extrabold tracking-tight">Screenshoty</h2>
          <div className="mt-4 space-y-3">
            {app.screenshots.map((shot) => (
              <figure key={shot.src} className="overflow-hidden rounded-2xl border border-white/10 bg-surface/50">
                <div className="img-frame relative aspect-[16/10]">
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 35vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-3 py-2 text-xs text-muted">{shot.alt}</figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-surface/50 p-4 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Licence:</strong> {app.license}
            <br />
            <strong className="text-ink">Štítky:</strong> {app.tags.join(", ")}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="mb-5 flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Mohlo by se hodit</h2>
            <Link href={`/kategorie/${app.category}`} className="text-sm font-semibold text-accent underline underline-offset-4">
              Další v kategorii
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <AppCard key={item.slug} app={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
