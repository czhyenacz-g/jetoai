import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import {
  MARKETPLACE_COMMISSION_PERCENT,
  PUBLISHING,
  PUBLISHING_RULES,
} from "@/app/config/site";

export const metadata: Metadata = {
  title: "Jak to funguje",
  description:
    "Od nápadu k publikované AI aplikaci: tvorba, kontrola, spuštění v prohlížeči a připravované tržiště. Bez slibů a bez skrytých poplatků.",
  alternates: { canonical: "/jak-to-funguje" },
};

const STEPS = [
  {
    n: "01",
    title: "Vytvoříš výtvor",
    text: "Aplikaci nebo hru vytvoříš s pomocí ChatGPT, Claude, Gemini nebo jiného nástroje. Může jít o jediný HTML soubor nebo o funkční web na vlastní adrese.",
    detail: ["Nemusíš umět programovat.", "Stačí jedna hlavní funkce, která funguje.", "Návody tě provedou od zadání po export."],
  },
  {
    n: "02",
    title: "Pošleš ho ke kontrole",
    text: "Vyplníš jeden formulář: popis, kategorii, AI nástroje a hlavní obrázek. Krátké YouTube video doporučujeme, ale povinné není. Výtvor se uloží do karantény, nikoli hned na web.",
    detail: ["Kontrola je ruční.", "Ověřujeme funkčnost a soulad s pravidly.", "Ozveme se na e-mail, pokud něco chybí."],
  },
  {
    n: "03",
    title: "Lidé si ho vyzkouší",
    text: "Schválený výtvor se objeví v katalogu a ve vyhledávání. Aplikace se spouští v bezpečném sandboxu, nebo se otevře v nové kartě, pokud ji nelze vložit.",
    detail: ["Bez instalace a registrace.", "Responzivní na mobilu i počítači.", "U každé aplikace je jasně popsáno, jak pracuje s daty."],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Jak to funguje" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Jak to funguje</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Od nápadu k prvním hráčům
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          JeToAI.cz je katalog výtvorů, které vznikly s pomocí umělé
          inteligence. Chceme, aby publikování bylo jednoduché a aby se
          návštěvníci nemuseli bát spustit cizí kód. Proto je součástí ruční
          kontrola a izolované spouštění.
        </p>
      </div>

      <div className="mt-10 space-y-4">
        {STEPS.map((step) => (
          <section key={step.n} className="rounded-3xl border border-white/10 bg-surface/60 p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-8">
              <div className="font-display text-5xl font-extrabold leading-none text-white/10" aria-hidden="true">{step.n}</div>
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
                  {step.detail.map((item) => (
                    <li key={item} className="flex gap-2"><span className="text-accent">✓</span> {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section id="trziste" className="mt-14 scroll-mt-24 rounded-3xl border border-accent/30 bg-[linear-gradient(135deg,rgb(var(--accent-rgb)/0.18),transparent_60%),var(--surface)] p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Připravujeme</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Tržiště AI výtvorů</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
          Dnes můžeš aplikace a hry ukazovat ostatním. Do budoucna chceme
          umožnit i jejich prodej: celý projekt, licenci nebo zdrojový kód.
          Nebudeme ale nic slibovat dřív, než to bude bezpečně fungovat.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            ["Prodej projektu", "Předání celé aplikace včetně zdrojového kódu a dokumentace."],
            ["Licence", "Povolení používat aplikaci za sjednaných podmínek."],
            ["Zdrojový kód", "Samostatný prodej kódu bez domény a dat."],
            ["Spolupráce", "Zakázka na úpravu, rozšíření nebo napojení."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-bg/60 p-4">
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-bg/60 p-4 text-sm text-muted">
          <strong className="text-ink">Jak to bude fungovat:</strong> zájemce pošle
          poptávku, my ji předáme autorovi a domluvíme rozsah. Provize za úspěšné
          zprostředkování je {MARKETPLACE_COMMISSION_PERCENT} % a vždy se sjednává
          předem. Zatím nejde o spuštěnou službu ani o finanční úschovu.
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-surface/60 p-6">
          <h2 className="font-display text-xl font-bold">Kolik to stojí</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {PUBLISHING_RULES.map((rule) => (
              <li key={rule} className="flex gap-2"><span className="text-accent">•</span> {rule}</li>
            ))}
            <li className="flex gap-2"><span className="text-accent">•</span> Během zaváděcího období je publikování zdarma.</li>
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Přesné počítadlo publikací se objeví s účty tvůrců. Do té doby
            platí zaváděcí režim. Ceny dalším publikacím jsou {PUBLISHING.priceCents / 100} EUR,
            ale nic se nestrhává bez tvého výslovného potvrzení.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-surface/60 p-6">
          <h2 className="font-display text-xl font-bold">Na co si dát pozor</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Nepublikuj cizí obsah bez práva.</li>
            <li>Nevkládej do aplikace tajné klíče ani osobní údaje.</li>
            <li>Neslibuj funkce, které aplikace nemá.</li>
            <li>Nepředstírej počet uživatelů ani hodnocení.</li>
            <li>U her a aplikací s daty jasně popiš, co se ukládá.</li>
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Pravidla najdeš v <Link href="/podminky-pouziti" className="text-accent underline underline-offset-4">podmínkách použití</Link>.
          </p>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/pridat" className="btn-primary">Přidat svůj výtvor</Link>
        <Link href="/app-standard" className="btn-ghost">Technické požadavky</Link>
        <Link href="/navody" className="btn-ghost">Návody</Link>
      </div>
    </div>
  );
}
