import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { JsonLd } from "@/app/components/JsonLd";
import { SITE_URL } from "@/app/config/site";

export const metadata: Metadata = {
  title: "AI detektivka: jak poznat AI obsah",
  description:
    "Druhá strana AI: jak rozpoznat obrázky, videa a texty vytvořené umělou inteligencí, jak ověřit fotografii a kde jsou limity detektorů.",
  alternates: { canonical: "/ai-detektivka" },
};

const CARDS = [
  {
    href: "/ai-detektory",
    icon: "🔎",
    title: "AI detektory",
    text: "Přehled nástrojů, které se snaží poznat AI obsah. Co umí, co ne a proč je výsledek jen indicie.",
  },
  {
    href: "/jak-poznat-ai-obrazek",
    icon: "🖼️",
    title: "Jak poznat AI obrázek",
    text: "Znaky, kterých si všimnout: detaily rukou, text, stíny, konzistence světla a pozadí.",
  },
  {
    href: "/jak-overit-fotografii",
    icon: "🧭",
    title: "Jak ověřit fotografii",
    text: "Původ, datum, kontext a reverzní hledání. Postup, který zabere pár minut a často odhalí víc než detektor.",
  },
  {
    href: "/odhaleno",
    icon: "🕵️",
    title: "Odhaleno",
    text: "Příklady z praxe a příběhy, kde se AI obsah vydával za něco jiného.",
  },
  {
    href: "/ano",
    icon: "✅",
    title: "Je to AI? Ano",
    text: "Co dělat, když máš silné indicie, že obsah vytvořila AI. Bez paniky a bez ukvapených závěrů.",
  },
  {
    href: "/ne",
    icon: "🛡️",
    title: "Není to AI? Ne",
    text: "Když se obvinění z AI ukáže jako omyl. Jak se bránit a jak nepřispívat k šíření paniky.",
  },
];

export default function AiDetectivePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "AI detektivka",
    description: "Jak poznat AI obsah a ověřit původ fotografií a tvrzení.",
    url: `${SITE_URL}/ai-detektivka`,
    inLanguage: "cs-CZ",
    isPartOf: { "@type": "WebSite", name: "JeToAI.cz", url: SITE_URL },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "AI detektivka" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Druhá strana AI</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          AI detektivka
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Katalog ukazuje, co AI umí vytvořit. Detektivka ukazuje, jak poznat,
          když se AI obsah vydává za skutečnost. Obojí patří k sobě: nadšení
          z tvorby i kritické myšlení při čtení.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Neexistuje jeden zázračný detektor. Rozhoduje kontext, původ a
          kombinace více indicií. Tady najdeš postupy, které můžeš použít hned.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card) => (
          <Link key={card.href} href={card.href} className="card group flex h-full flex-col p-5">
            <div className="text-2xl" aria-hidden="true">{card.icon}</div>
            <h2 className="mt-2 font-display text-lg font-bold group-hover:text-accent">{card.title}</h2>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{card.text}</p>
            <span className="mt-4 text-sm font-semibold text-accent">Otevřít →</span>
          </Link>
        ))}
      </div>

      <section className="mt-12 rounded-3xl border border-white/10 bg-surface/60 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Rychlý postup ověření</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ["Najdi původ", "Kdo obrázek nebo video publikoval jako první? Odkazuje na zdroj?"],
            ["Ověř kontext", "Kdy a kde měl vzniknout? Odpovídá to tomu, co je na snímku?"],
            ["Hledej další výskyty", "Reverzní hledání obrázků a kontrola, jestli nejde o starší snímek."],
            ["Porovnej zdroje", "Píše o tom víc nezávislých médií? Nebo jen jeden anonymní účet?"],
          ].map(([title, text], index) => (
            <li key={title} className="flex gap-3 rounded-2xl border border-white/10 bg-bg/60 p-4">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-accent/15 text-sm font-bold text-accent">{index + 1}</span>
              <span>
                <strong className="block text-ink">{title}</strong>
                <span className="text-sm text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-xs leading-relaxed text-muted">
          Detektor může dát rychlý signál, ale nikdy nenahradí původ a kontext.
          Výsledek „92 % AI“ není důkaz. Stejně tak nízké skóre neznamená, že je
          obsah pravý.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/aplikace" className="btn-primary">Zpět do katalogu</Link>
        <Link href="/jak-overit-fotografii" className="btn-ghost">Jak ověřit fotografii</Link>
      </div>
    </div>
  );
}
