import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { CopyText } from "@/app/components/CopyText";
import { JsonLd } from "@/app/components/JsonLd";
import { EXPORT_PROMPT } from "@/app/lib/app-standard";
import { SITE_URL } from "@/app/config/site";

export const metadata: Metadata = {
  title: "Vytvoř hru nebo aplikaci v ChatGPT a publikuj ji",
  description:
    "Návod pro začátečníky: jak vytvořit hru v ChatGPT, exportovat ji do jednoho HTML souboru a publikovat na JeToAI.cz. Bez programování.",
  alternates: { canonical: "/chatgpt" },
  openGraph: {
    title: "Vytvoř hru v ChatGPT a publikuj ji | JeToAI.cz",
    description:
      "Od nápadu v ChatGPT k veřejné hře v katalogu. Exportní prompt, postup pro Windows i macOS a přímý odkaz do publikačního průvodce.",
    url: `${SITE_URL}/chatgpt`,
  },
};

const STEPS = [
  ["01", "Popiš nápad", "V ChatGPT napiš, jakou hru nebo aplikaci chceš. Stačí jedna věta a hlavní funkce."],
  ["02", "Nech vygenerovat HTML", "Požádej o jediný index.html bez externích knihoven a API. Přiložený prompt to udělá za tebe."],
  ["03", "Otestuj v prohlížeči", "Otevři soubor dvojklikem. Vyzkoušej mobil, prázdné vstupy a tlačítka."],
  ["04", "Publikuj", "Přidej obrázek, krátké video a projdi průvodce. Po schválení hru spustíš v sandboxu."],
];

export default function ChatGptPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "Jak vytvořit hru v ChatGPT a publikovat ji",
    description:
      "Postup od zadání v ChatGPT po publikování HTML hry na JeToAI.cz.",
    url: `${SITE_URL}/chatgpt`,
    inLanguage: "cs-CZ",
    totalTime: "PT30M",
    step: STEPS.map(([_, title, text], index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: title,
      text,
    })),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "ChatGPT" }]} />

      <section className="rounded-3xl border border-accent/30 bg-[linear-gradient(135deg,rgb(var(--accent-rgb)/0.2),transparent_60%),var(--surface)] p-6 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">ChatGPT → hotová hra</p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Vytvoř hru v ChatGPT. Publikuj ji jedním HTML souborem.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Nemusíš umět programovat. ChatGPT napíše kód, ty otestuješ hru a
          nahraješ jeden soubor. JeToAI.cz ji bezpečně spustí v izolovaném
          sandboxu a ukáže prvním hráčům.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/pridat" className="btn-primary text-sm">Přidat svou hru</Link>
          <Link href="/navody/exportovat-html" className="btn-ghost text-sm">Podrobný návod na export</Link>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Od nápadu k publikaci ve čtyřech krocích</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {STEPS.map(([number, title, text]) => (
            <div key={number} className="rounded-2xl border border-white/10 bg-surface/60 p-5">
              <div className="font-display text-3xl font-extrabold text-white/10">{number}</div>
              <h3 className="mt-1 font-display text-lg font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-white/10 bg-surface/60 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Kopírovatelný prompt</h2>
            <p className="mt-1 text-sm text-muted">Vlož do ChatGPT nebo Claude. Připraví hru pro bezpečný sandbox.</p>
          </div>
          <CopyText text={EXPORT_PROMPT} label="Kopírovat prompt" className="btn-ghost text-sm" />
        </div>
        <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-bg/70 p-4 font-mono text-xs leading-relaxed text-muted">{EXPORT_PROMPT}</pre>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
          <h2 className="font-display text-lg font-bold">Windows</h2>
          <ol className="mt-3 space-y-2 text-sm text-muted">
            <li>1. Otevři ChatGPT a vlož prompt.</li>
            <li>2. Zkopíruj kód do Poznámkového bloku.</li>
            <li>3. Ulož jako <code className="text-ink">index.html</code> v kódování UTF-8.</li>
            <li>4. Dvojklikem otevři v prohlížeči a otestuj.</li>
          </ol>
        </div>
        <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
          <h2 className="font-display text-lg font-bold">macOS</h2>
          <ol className="mt-3 space-y-2 text-sm text-muted">
            <li>1. Otevři ChatGPT a vlož prompt.</li>
            <li>2. V TextEdit přepni na čistý text (Shift+Cmd+T).</li>
            <li>3. Ulož jako <code className="text-ink">index.html</code> jako UTF-8.</li>
            <li>4. Otevři v Safari/Chrome a otestuj.</li>
          </ol>
        </div>
      </section>

      <section className="mt-8 rounded-3xl border border-amber-300/30 bg-amber-400/10 p-6">
        <h2 className="font-display text-xl font-bold text-amber-100">Nejčastější problém: hra chce internet</h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-100/80">
          Pokud ChatGPT použije knihovnu z CDN, API nebo externí obrázky, hra
          v sandboxu neprojde. Požádej o „vše v jediném souboru, bez externích
          knihoven a síťových požadavků“. HTML musí být do 1 MB.
        </p>
        <Link href="/app-standard" className="mt-3 inline-flex text-sm font-semibold text-amber-200 underline underline-offset-4">
          JeToAI App Standard
        </Link>
      </section>

      <div className="mt-10 rounded-3xl border border-accent/30 bg-accent/10 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-display text-xl font-bold">Máš hotovo?</h2>
          <p className="mt-1 text-sm text-muted">Projdi průvodce. První tři publikace jsou zdarma.</p>
        </div>
        <Link href="/pridat" className="btn-primary mt-4 flex-none text-sm sm:mt-0">Otevřít publikační průvodce</Link>
      </div>
    </div>
  );
}
