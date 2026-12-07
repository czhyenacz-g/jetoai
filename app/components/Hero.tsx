import Link from "next/link";
import { THEMES } from "@/app/config/site";

const POPULAR = [
  { href: "/kategorie/hry", label: "Hry" },
  { href: "/aplikace?q=kalkula%C4%8Dka", label: "Kalkulačky" },
  { href: "/kategorie/vzdelavani", label: "Kvízy" },
  { href: "/aplikace?q=design", label: "Design" },
];

export function Hero() {
  return (
    <section className="relative mx-4 mt-4 overflow-hidden rounded-[1.75rem] border border-white/10 sm:mx-6 lg:mx-auto lg:max-w-7xl">
      <div className="relative min-h-[600px] sm:min-h-[560px] lg:min-h-[600px]">
        {THEMES.map((theme, index) => (
          <picture
            key={theme.id}
            className="hero-layer absolute inset-0"
            data-hero={theme.id}
          >
            <source media="(max-width: 640px)" srcSet={theme.hero.mobile} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={theme.hero.desktop}
              alt=""
              aria-hidden="true"
              width={theme.hero.width}
              height={theme.hero.height}
              fetchPriority={index === 0 ? "high" : "low"}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          </picture>
        ))}

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,5,16,0.94)_0%,rgba(7,5,16,0.82)_38%,rgba(7,5,16,0.35)_68%,rgba(7,5,16,0.15)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--bg)_0%,rgba(7,5,16,0.55)_18%,transparent_52%)]" />

        <div className="relative z-10 flex min-h-[600px] items-center px-5 py-12 sm:min-h-[560px] sm:px-8 lg:min-h-[600px] lg:px-14">
          <div className="w-full min-w-0 max-w-2xl">
            <div className="mb-5 inline-flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-accent/50 bg-black/40 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-accent backdrop-blur">
                Katalog AI výtvorů
              </span>
              <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-xs font-semibold text-white/80 backdrop-blur">
                Je to AI — a je to v pohodě!
              </span>
            </div>

            <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Vytvářej.
              <br />
              Ukazuj.
              <br />
              <span className="text-gradient">Sdílej.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Aplikace a hry, které lidé vytvořili s pomocí umělé inteligence.
              Vyzkoušej je přímo v prohlížeči — bez instalace a bez registrace.
              A až budeš mít vlastní výtvor, můžeš ho ukázat tady.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/pridat" className="btn-primary text-base">
                <span aria-hidden="true">＋</span> Přidat svůj výtvor
              </Link>
              <Link href="/aplikace" className="btn-ghost text-base">
                Prozkoumat katalog
              </Link>
              <Link
                href="/jak-to-funguje"
                className="inline-flex items-center gap-1.5 px-1 py-2 text-sm font-semibold text-white/75 underline-offset-4 hover:text-white hover:underline"
              >
                Jak to funguje
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>

            <form action="/aplikace" method="get" className="mt-7 max-w-xl" role="search">
              <label htmlFor="hero-search" className="sr-only">
                Hledat aplikaci nebo hru
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-black/45 p-1.5 pl-4 backdrop-blur-md focus-within:border-accent/70">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="flex-none text-white/60">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                  <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                  id="hero-search"
                  type="search"
                  name="q"
                  placeholder="Hledej hru nebo aplikaci…"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
                <button type="submit" className="btn-primary !rounded-xl !px-4 !py-2 text-sm">
                  Hledat
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/60">
              <span className="font-semibold text-white/70">Zkus:</span>
              {POPULAR.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-white/75 transition hover:border-accent/50 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute bottom-4 right-4 z-10 hidden items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-white/65 backdrop-blur sm:flex">
          <span className="inline-block h-2 w-2 animate-pulse-glow rounded-full bg-accent" aria-hidden="true" />
          Téma se mění každých 30 s · přepni si v hlavičce
        </div>
      </div>
    </section>
  );
}
