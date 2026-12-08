import Image from "next/image";
import Link from "next/link";
import { getAiTool, getCategory } from "@/app/config/site";
import type { CatalogApp } from "@/app/lib/catalog";

const KIND_LABEL: Record<CatalogApp["kind"], string> = {
  app: "Aplikace",
  game: "Hra",
};

export function AppCard({ app, priority = false, preview = false }: { app: CatalogApp; priority?: boolean; preview?: boolean }) {
  const category = getCategory(app.category);
  const tools = app.aiTools
    .map((slug) => getAiTool(slug)?.name)
    .filter(Boolean)
    .slice(0, 2);

  const body = (
    <>
      <div className="img-frame relative aspect-[16/9] w-full">
        {app.cover.src ? (
          preview ? (
            // Náhled v průvodci může být blob URL nebo YouTube thumbnail.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={app.cover.src} alt={app.cover.alt} className="h-full w-full object-cover" />
          ) : (
            <Image
              src={app.cover.src}
              alt={app.cover.alt}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          )
        ) : (
          <div className="grid h-full place-items-center bg-bg px-4 text-center text-xs text-muted">
            Hlavní obrázek chybí
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {KIND_LABEL[app.kind]}
          </span>
          {app.featured && (
            <span className="rounded-full border border-amber-300/50 bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 backdrop-blur">
              Doporučujeme
            </span>
          )}
        </div>
        {!preview && (
          <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/50 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M8 5v14l11-7-11-7Z" fill="currentColor" />
            </svg>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          <span>{category?.icon}</span>
          <span>{category?.shortName}</span>
          <span aria-hidden="true">·</span>
          <span>{tools.join(" + ")}</span>
        </div>
        <h3 className="font-display text-lg font-bold leading-snug text-ink transition group-hover:text-accent">
          {app.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{app.tagline}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs text-muted">
          <span className="truncate">{app.author.name}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-accent">
            Otevřít
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </>
  );

  return (
    <article className="group card flex h-full flex-col overflow-hidden !rounded-2xl">
      {preview ? (
        <div className="flex h-full flex-col">{body}</div>
      ) : (
        <Link href={`/aplikace/${app.slug}`} className="flex h-full flex-col">
          {body}
        </Link>
      )}
    </article>
  );
}
