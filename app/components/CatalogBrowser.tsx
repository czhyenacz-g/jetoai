"use client";

import { useMemo, useState } from "react";
import { AI_TOOLS, CATEGORIES, getAiTool, getCategory } from "@/app/config/site";
import type { CatalogApp } from "@/app/lib/catalog";
import { AppCard } from "./AppCard";

type KindFilter = "all" | "app" | "game";
type Sort = "newest" | "featured" | "az";

function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function CatalogBrowser({
  apps,
  initialQuery = "",
  initialKind = "all",
  initialCategory = "",
}: {
  apps: CatalogApp[];
  initialQuery?: string;
  initialKind?: KindFilter;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState<KindFilter>(initialKind);
  const [category, setCategory] = useState(initialCategory);
  const [tool, setTool] = useState("");
  const [sort, setSort] = useState<Sort>("newest");

  const visible = useMemo(() => {
    const words = fold(query).split(" ").filter(Boolean);
    const filtered = apps.filter((app) => {
      if (kind !== "all" && app.kind !== kind) return false;
      if (category && app.category !== category) return false;
      if (tool && !app.aiTools.includes(tool as CatalogApp["aiTools"][number])) return false;
      if (words.length > 0) {
        const haystack = fold(
          [
            app.name,
            app.tagline,
            app.description.join(" "),
            app.tags.join(" "),
            getCategory(app.category)?.name ?? "",
            app.author.name,
            ...app.aiTools.map((slug) => getAiTool(slug)?.name ?? ""),
          ].join(" ")
        );
        if (!words.every((word) => haystack.includes(word))) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name, "cs");
      if (sort === "featured") {
        if (Boolean(b.featured) !== Boolean(a.featured)) return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
      return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    });
  }, [apps, query, kind, category, tool, sort]);

  const activeFilters = Boolean(query || kind !== "all" || category || tool || sort !== "newest");

  function reset() {
    setQuery("");
    setKind("all");
    setCategory("");
    setTool("");
    setSort("newest");
  }

  return (
    <div>
      <div className="rounded-3xl border border-white/10 bg-surface/70 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <label htmlFor="catalog-search" className="sr-only">
              Hledat v katalogu
            </label>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Hledej podle názvu, popisu nebo nástroje…"
              className="w-full rounded-2xl border border-white/10 bg-bg py-3 pl-11 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-2xl border border-white/10 bg-bg p-1" role="group" aria-label="Typ výtvoru">
              {([
                ["all", "Vše"],
                ["app", "Aplikace"],
                ["game", "Hry"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setKind(value)}
                  aria-pressed={kind === value}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    kind === value ? "bg-accent/20 text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="sr-only" htmlFor="catalog-sort">
              Řazení
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="rounded-2xl border border-white/10 bg-bg px-3 py-2.5 text-sm font-semibold text-ink focus:border-accent/60 focus:outline-none"
            >
              <option value="newest">Nejnovější</option>
              <option value="featured">Doporučené</option>
              <option value="az">Abecedně</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-muted">Kategorie</span>
          <button
            type="button"
            onClick={() => setCategory("")}
            aria-pressed={category === ""}
            className={`chip transition ${category === "" ? "!border-accent/60 !bg-accent/15 !text-ink" : "hover:!text-ink"}`}
          >
            Vše
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setCategory(item.slug)}
              aria-pressed={category === item.slug}
              className={`chip transition ${
                category === item.slug ? "!border-accent/60 !bg-accent/15 !text-ink" : "hover:!text-ink"
              }`}
            >
              <span aria-hidden="true">{item.icon}</span> {item.shortName}
            </button>
          ))}

          <span className="ml-2 hidden text-xs font-bold uppercase tracking-widest text-muted sm:inline">
            AI nástroj
          </span>
          <label className="sr-only" htmlFor="catalog-tool">
            Použitý AI nástroj
          </label>
          <select
            id="catalog-tool"
            value={tool}
            onChange={(event) => setTool(event.target.value)}
            className="rounded-full border border-white/10 bg-bg px-3 py-1.5 text-xs font-semibold text-ink focus:border-accent/60 focus:outline-none"
          >
            <option value="">Jakýkoli</option>
            {AI_TOOLS.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>

          {activeFilters && (
            <button
              type="button"
              onClick={reset}
              className="ml-auto text-xs font-semibold text-muted underline decoration-accent/50 underline-offset-4 hover:text-ink"
            >
              Zrušit filtry
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          <strong className="text-ink">{visible.length}</strong>{" "}
          {visible.length === 1 ? "výtvor" : visible.length < 5 ? "výtvory" : "výtvorů"}
          {query ? ` pro „${query}“` : ""}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-white/15 bg-surface/40 p-12 text-center">
          <div className="text-4xl" aria-hidden="true">🔍</div>
          <h2 className="mt-3 font-display text-xl font-bold">Nic jsme nenašli</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Zkus jiné slovo, jinou kategorii nebo filtry zruš. Katalog se pořád
            rozrůstá — a tvůj výtvor v něm může být další.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className="btn-ghost text-sm">
              Zrušit filtry
            </button>
            <a href="/pridat" className="btn-primary text-sm">
              Přidat výtvor
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((app, index) => (
            <AppCard key={app.slug} app={app} priority={index < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
