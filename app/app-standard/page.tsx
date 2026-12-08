import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { CopyText } from "@/app/components/CopyText";
import { JsonLd } from "@/app/components/JsonLd";
import { SITE_URL } from "@/app/config/site";
import {
  APP_STANDARD_RULES,
  APP_STANDARD_VERSION,
  EXPORT_PROMPT,
} from "@/app/lib/app-standard";

export const metadata: Metadata = {
  title: `JeToAI App Standard ${APP_STANDARD_VERSION}`,
  description:
    "Technická specifikace aplikací a her publikovaných na JeToAI.cz. Formát, velikosti, bezpečnost iframe a požadavky na prezentaci.",
  alternates: { canonical: "/app-standard" },
};

export default function AppStandardPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `JeToAI App Standard ${APP_STANDARD_VERSION}`,
    description:
      "Technická specifikace aplikací a her publikovaných na JeToAI.cz.",
    url: `${SITE_URL}/app-standard`,
    inLanguage: "cs-CZ",
    dateModified: "2026-12-08",
    author: { "@type": "Organization", name: "JeToAI.cz" },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "App Standard" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Technická specifikace</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          JeToAI App Standard {APP_STANDARD_VERSION}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Co musí splnit aplikace nebo hra, aby mohla být publikovaná v katalogu.
          Dokument je psaný tak, aby mu rozuměl člověk i AI agent. Poslední
          aktualizace: 8. prosince 2026.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {APP_STANDARD_RULES.map((rule) => (
          <section key={rule.title} className="rounded-3xl border border-white/10 bg-surface/60 p-5">
            <h2 className="font-display text-lg font-bold">{rule.title}</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              {rule.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-10 rounded-3xl border border-white/10 bg-surface/60 p-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Bezpečné spouštění</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Uživatelský kód nikdy neběží v důvěryhodném kontextu JeToAI.cz. HTML
          aplikace se spouštějí v iframe se sandboxem, bez přístupu k účtům,
          cookies a datům webu. Server nastavuje Content Security Policy i při
          přímém otevření adresy. Externí aplikace běží na cizím hostingu a
          otevírají se v nové kartě, pokud je nelze bezpečně vložit.
        </p>
        <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
          {[
            "Sandbox bez allow-same-origin u hostovaného HTML",
            "Blokace formulářů, popupů a přesměrování",
            "Žádný přístup ke kameře, mikrofonu a poloze",
            "Omezení síťové komunikace a externích zdrojů",
            "Ruční kontrola před zveřejněním",
            "Možnost okamžité deaktivace",
          ].map((item) => (
            <li key={item} className="flex gap-2"><span className="text-accent">✓</span> {item}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Aktuální stav: HTML soubory i externí aplikace lze publikovat.
          HTML běží v izolovaném sandboxu na samostatné doméně a do katalogu
          se dostane až po schválení.
        </p>
      </section>

      <section className="mt-8 rounded-3xl border border-accent/30 bg-accent/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">Prompt pro AI agenta</h2>
          <CopyText text={EXPORT_PROMPT} label="Kopírovat prompt" className="btn-ghost text-xs" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Zkopíruj tenhle text do ChatGPT, Claude nebo jiného nástroje. Připraví
          aplikaci v souladu se standardem.
        </p>
        <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-bg/70 p-4 font-mono text-xs leading-relaxed text-muted">{EXPORT_PROMPT}</pre>
      </section>

      <section className="mt-8 rounded-3xl border border-white/10 bg-surface/60 p-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Postup publikování</h2>
        <ol className="mt-4 space-y-3 text-sm text-muted">
          {[
            "Připrav aplikaci a otestuj ji na mobilu i počítači.",
            "Připrav hlavní obrázek 16:9. Screenshoty a GIF jsou nepovinné.",
            "Video na YouTube je doporučené, ale pro běžné publikování nepovinné.",
            "Vyplň formulář na /pridat a odešli ke kontrole.",
            "Po schválení se výtvor objeví v katalogu.",
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-accent/15 text-sm font-bold text-accent">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/pridat" className="btn-primary text-sm">Přidat výtvor</Link>
          <Link href="/navody/exportovat-html" className="btn-ghost text-sm">Návod na export HTML</Link>
        </div>
      </section>
    </div>
  );
}
