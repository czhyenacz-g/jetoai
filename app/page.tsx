import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "./components/Hero";
import { CategoryGrid } from "./components/CategoryGrid";
import { AppCard } from "./components/AppCard";
import RonsoftBanner from "./components/RonsoftBanner";
import { JsonLd } from "./components/JsonLd";
import {
  CATEGORIES,
  PUBLISHING,
  PUBLISHING_RULES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  THEME_ROTATION_MS,
} from "./config/site";
import {
  getCatalogApps,
  getFeaturedCatalogApps,
} from "./lib/catalog-live";

export const metadata: Metadata = {
  title: {
    absolute: "AI aplikace a hry, které můžeš hned vyzkoušet | JeToAI.cz",
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const STEPS = [
  {
    icon: "🧠",
    title: "Vytvoř to s AI",
    text: "Nápad proměníš v aplikaci nebo hru v ChatGPT, Claude, Gemini nebo jiném nástroji. Nemusíš umět programovat.",
  },
  {
    icon: "🚀",
    title: "Ukaž to světu",
    text: "Přidáš název, popis, screenshot a krátké video. My zkontrolujeme, že všechno funguje a dává smysl.",
  },
  {
    icon: "🎮",
    title: "Nech to hrát ostatní",
    text: "Schválený výtvor se objeví v katalogu. Lidé si ho spustí přímo v prohlížeči — bez instalace a registrace.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Musím umět programovat?",
    a: "Ne. Většina aplikací v katalogu vznikla z běžné konverzace s AI. Stačí popsat, co má aplikace umět, a nechat si vygenerovat HTML soubor. Návody tě provedou krok za krokem.",
  },
  {
    q: "Je používání AI při tvorbě povolené?",
    a: "Ano. AI je nástroj. Důležité je, abys měl práva k obsahu, který publikuješ, a abys nepředstíral něco, co není pravda. Pravidla jsou popsaná v podmínkách použití.",
  },
  {
    q: "Kolik publikování stojí?",
    a: PUBLISHING.launchFree
      ? `Během zaváděcího období je publikování zdarma. Do budoucna počítáme s prvními ${PUBLISHING.freePublications} publikacemi zdarma a dalším za ${(PUBLISHING.priceCents / 100).toFixed(0)} EUR.`
      : `První ${PUBLISHING.freePublications} publikace jsou zdarma, každá další za ${(PUBLISHING.priceCents / 100).toFixed(0)} EUR. Aktualizace už publikované aplikace je zdarma.`,
  },
  {
    q: "Ukládají aplikace moje data?",
    a: "Každá aplikace má u sebe jasně napsáno, jak pracuje s daty. Většina ukázkových aplikací nic neukládá a všechno počítá jen v prohlížeči. Uživatelské aplikace běží v izolovaném sandboxu bez přístupu k účtům JeToAI.cz.",
  },
  {
    q: "Proč nejde každá aplikace vložit přímo na web?",
    a: "Abychom ochránili návštěvníky, spouštíme cizí kód jen v bezpečně izolovaném prostředí. Pokud to aplikace neumožňuje, otevře se v nové kartě s upozorněním, že jde o externí službu.",
  },
];

export default async function HomePage() {
  const apps = await getCatalogApps();
  const featured = await getFeaturedCatalogApps(3);
  const latest = apps.slice(0, 5);

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "cs-CZ",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/aplikace?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <Hero />

      <section aria-label="Co na JeToAI najdeš" className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { value: apps.length, label: "hotových výtvorů" },
            { value: CATEGORIES.length, label: "kategorie" },
            { value: "0 Kč", label: "za vyzkoušení" },
            { value: "Bez instalace", label: "vše v prohlížeči" },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-surface/60 px-4 py-4">
              <div className="font-display text-2xl font-extrabold tracking-tight text-ink">{item.value}</div>
              <div className="mt-0.5 text-xs text-muted">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6" aria-labelledby="doporucujeme">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Vybráno redakcí</p>
            <h2 id="doporucujeme" className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Zkus jako první
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Rychlé aplikace a hry, u kterých je hned vidět, co s AI jde udělat.
              Všechny si zahraješ nebo vyzkoušíš přímo tady.
            </p>
          </div>
          <Link href="/aplikace" className="btn-ghost text-sm">
            Celý katalog →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((app, index) => (
            <AppCard key={app.slug} app={app} priority={index === 0} />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6" aria-labelledby="kategorie">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Objevuj podle zájmu</p>
          <h2 id="kategorie" className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Čtyři světy AI výtvorů
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Hry pro zábavu, nástroje pro práci, kvízy pro zvídavé a experimenty,
            které se nevejdou do škatulek.
          </p>
        </div>
        <CategoryGrid />
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6" aria-labelledby="jak-to-funguje">
        <div className="rounded-3xl border border-white/10 bg-surface/50 p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Od nápadu ke hře</p>
              <h2 id="jak-to-funguje" className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Tři kroky a je to venku
              </h2>
            </div>
            <Link href="/jak-to-funguje" className="btn-ghost text-sm">
              Podrobný návod
            </Link>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative rounded-2xl border border-white/10 bg-bg/60 p-5">
                <span className="font-display text-5xl font-extrabold leading-none text-white/10" aria-hidden="true">
                  0{index + 1}
                </span>
                <div className="mt-2 text-2xl" aria-hidden="true">{step.icon}</div>
                <h3 className="mt-2 font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/pridat" className="btn-primary">Přidat svůj výtvor</Link>
            <Link href="/app-standard" className="text-sm font-semibold text-muted underline decoration-accent/50 underline-offset-4 hover:text-ink">
              Co musí aplikace splňovat
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6" aria-labelledby="nejnovejsi">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Právě přibylo</p>
            <h2 id="nejnovejsi" className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Nejnovější výtvory
            </h2>
          </div>
        </div>
        <div className="divide-y divide-white/10 overflow-hidden rounded-3xl border border-white/10 bg-surface/50">
          {latest.map((app) => (
            <Link
              key={app.slug}
              href={`/aplikace/${app.slug}`}
              className="flex items-center gap-4 px-4 py-3.5 transition hover:bg-white/5 sm:px-5"
            >
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl border border-white/10 bg-bg text-lg" aria-hidden="true">
                {app.kind === "game" ? "🎮" : "🧩"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">{app.name}</span>
                <span className="block truncate text-xs text-muted">{app.tagline}</span>
              </span>
              <span className="hidden flex-none text-xs text-muted sm:block">
                {new Date(app.publishedAt).toLocaleDateString("cs-CZ", { day: "numeric", month: "short" })}
              </span>
              <span className="flex-none text-accent" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="trziste" className="mx-auto mt-16 max-w-7xl scroll-mt-24 px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-accent/30 bg-[linear-gradient(135deg,rgb(var(--accent-rgb)/0.18),transparent_60%),var(--surface)] p-6 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Pro tvůrce</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Vytvořil jsi něco s AI? Ukaž to světu.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Nemusí to být dokonalé. Stačí, když to funguje a baví tě to.
              Publikování je během zaváděcího období zdarma a schválené výtvory
              se objeví v katalogu i ve vyhledávání.
            </p>
            <ul className="mt-5 grid gap-2 text-sm text-muted sm:grid-cols-2">
              {PUBLISHING_RULES.slice(0, 4).map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-0.5 text-accent" aria-hidden="true">✓</span>
                  {rule}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pridat" className="btn-primary">Chci publikovat</Link>
              <Link href="/navody" className="btn-ghost">Nejdřív návody</Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-surface/60 p-6 sm:p-8">
            <div className="text-3xl" aria-hidden="true">🛒</div>
            <h3 className="mt-3 font-display text-2xl font-bold">Připravujeme tržiště</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Už dnes můžeš své aplikace a hry ukazovat ostatním. Do budoucna
              chystáme také možnost jejich prodeje, licencí a zdrojového kódu.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Pokud máš o prodej zájem, dej nám vědět už u publikování. Nic tě
              k tomu nezavazuje a žádnou cenu teď platit nemusíš.
            </p>
            <Link href="/jak-to-funguje#trziste" className="mt-4 inline-flex text-sm font-semibold text-accent underline underline-offset-4">
              Jak bude tržiště fungovat
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6" aria-labelledby="detektivka">
        <div className="rounded-3xl border border-white/10 bg-surface/50 p-6 sm:p-9">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Druhá strana AI</p>
              <h2 id="detektivka" className="mt-1 font-display text-3xl font-extrabold tracking-tight">
                Je to AI? Umíme to i rozpoznat.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Katalog ukazuje, co AI umí vytvořit. AI detektivka ukazuje, jak
                poznat, když se AI obsah vydává za něco jiného. Obojí patří k
                sobě — nadšení i kritické myšlení.
              </p>
              <Link href="/ai-detektivka" className="btn-ghost mt-5 text-sm">
                Otevřít AI detektivku
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { href: "/ai-detektory", icon: "🔎", title: "AI detektory", text: "Co umí a kde mají limity." },
                { href: "/jak-poznat-ai-obrazek", icon: "🖼️", title: "Poznat AI obrázek", text: "Znaky, které stojí za pozornost." },
                { href: "/jak-overit-fotografii", icon: "🧭", title: "Ověřit fotografii", text: "Zdroj, kontext a datum." },
                { href: "/odhaleno", icon: "🕵️", title: "Odhaleno", text: "Příklady z praxe." },
              ].map((item) => (
                <Link key={item.href} href={item.href} className="rounded-2xl border border-white/10 bg-bg/60 p-4 transition hover:border-accent/40">
                  <div className="text-xl" aria-hidden="true">{item.icon}</div>
                  <div className="mt-1.5 font-semibold text-ink">{item.title}</div>
                  <div className="text-xs text-muted">{item.text}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-3xl px-4 sm:px-6" aria-labelledby="faq">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Časté otázky</p>
        <h2 id="faq" className="mt-1 font-display text-3xl font-extrabold tracking-tight">
          Na co se nejvíc ptáte
        </h2>
        <div className="mt-5 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="group rounded-2xl border border-white/10 bg-surface/60 p-4 open:border-accent/30">
              <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">
                <span className="flex items-center justify-between gap-3">
                  {item.q}
                  <span className="text-accent transition group-open:rotate-45" aria-hidden="true">＋</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">
          Něco dalšího? Napiš na{" "}
          <a href="mailto:info@jetoai.cz" className="text-accent underline underline-offset-4">
            info@jetoai.cz
          </a>
          . Barevné téma se automaticky střídá každých {Math.round(THEME_ROTATION_MS / 1000)} sekund; v hlavičce si můžeš vybrat své.
        </p>
      </section>

      <div className="mx-auto mt-14 max-w-5xl px-4 sm:px-6">
        <RonsoftBanner tone="dark" />
      </div>

      <p className="mx-auto mt-8 max-w-3xl px-4 text-center text-xs leading-relaxed text-muted">
        {SITE_NAME} je katalog AI výtvorů a zároveň místo pro kritické myšlení
        o AI. {SITE_TAGLINE}
      </p>
    </>
  );
}
