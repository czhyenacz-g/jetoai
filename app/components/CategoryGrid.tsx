import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/app/config/site";
import { getAppsByCategory } from "@/app/lib/catalog";

export function CategoryGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CATEGORIES.map((category) => {
        const count = getAppsByCategory(category.slug).length;
        return (
          <Link
            key={category.slug}
            href={`/kategorie/${category.slug}`}
            className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface"
          >
            <div className="img-frame aspect-[16/9]">
              <Image
                src={category.image.desktop}
                alt={category.image.alt}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/70">
                <span aria-hidden="true">{category.icon}</span>
                <span>{count} {count === 1 ? "výtvor" : count < 5 ? "výtvory" : "výtvorů"}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-white">{category.name}</h3>
              <p className="mt-1 max-w-md text-sm text-white/75">{category.description}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition group-hover:gap-3">
                Prozkoumat kategorii
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
