import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { SubmissionForm } from "@/app/components/SubmissionForm";
import { CopyText } from "@/app/components/CopyText";
import { PUBLISHING, PUBLISHING_RULES } from "@/app/config/site";
import { EXPORT_PROMPT } from "@/app/lib/app-standard";
import { getSubmissionGate } from "@/app/lib/submission-gate";
import { getCurrentUser, isAuthConfigured } from "@/app/lib/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Přidat aplikaci nebo hru",
  description:
    "Publikuj svou aplikaci nebo hru vytvořenou s pomocí AI. Jeden formulář, ruční kontrola a místo v katalogu JeToAI.cz.",
  alternates: { canonical: "/pridat" },
};

export const dynamic = "force-dynamic";

export default async function AddAppPage() {
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const gate = getSubmissionGate();

  if (isAuthConfigured()) {
    const user = await getCurrentUser();
    if (!user) redirect("/prihlaseni?returnTo=/pridat");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Přidat výtvor" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Pro tvůrce</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Přidej svůj výtvor
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Vytvořil jsi aplikaci nebo hru s pomocí AI? Ukaž ji lidem, kteří hledají
          přesně takové věci. Nemusí to být dokonalé — stačí, když to funguje a
          baví tě to. Publikování je během zaváděcího období zdarma.
        </p>
      </div>

      {!gate.open && (
        <div className="mt-6 rounded-2xl border border-amber-300/50 bg-amber-400/10 p-4 text-sm text-amber-100">
          {gate.reason} Napiš nám na{" "}
          <a href="mailto:info@jetoai.cz" className="underline">info@jetoai.cz</a>.
          Formulář můžeš dál používat pro přípravu a uložení konceptu.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div>
          <SubmissionForm
            turnstileSiteKey={turnstileSiteKey}
            open={gate.open}
            closedReason={gate.open ? undefined : gate.reason}
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
            <h2 className="font-display text-lg font-bold">Co budeš potřebovat</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li className="flex gap-2"><span className="text-accent">✓</span> Funkční aplikaci nebo hru na veřejné https:// adrese.</li>
              <li className="flex gap-2"><span className="text-accent">✓</span> Hlavní obrázek 16:9 (JPG, PNG nebo WebP, max. 2 MB).</li>
              <li className="flex gap-2"><span className="text-accent">✓</span> Krátké YouTube video, kde aplikaci používáš.</li>
              <li className="flex gap-2"><span className="text-accent">✓</span> Popis, návod a informaci o použitém AI nástroji.</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-accent/30 bg-accent/10 p-5">
            <h2 className="font-display text-lg font-bold">Pravidla publikování</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {PUBLISHING_RULES.map((rule) => (
                <li key={rule} className="flex gap-2"><span className="text-accent">•</span> {rule}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Bezpečnost a ruční kontrola jsou součástí služby. Vyhrazujeme si
              právo výtvor neschválit nebo kdykoli deaktivovat, pokud porušuje
              pravidla.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
            <h2 className="font-display text-lg font-bold">Pomůcky</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/navody/vytvorit-aplikaci-v-chatgpt" className="text-accent underline underline-offset-4">Jak vytvořit aplikaci v ChatGPT</Link></li>
              <li><Link href="/navody/exportovat-html" className="text-accent underline underline-offset-4">Jak exportovat jediný HTML soubor</Link></li>
              <li><Link href="/navody/nahrat-obrazovku" className="text-accent underline underline-offset-4">Jak nahrát obrazovku</Link></li>
              <li><Link href="/navody/youtube-video" className="text-accent underline underline-offset-4">Jak publikovat video na YouTube</Link></li>
              <li><Link href="/app-standard" className="text-accent underline underline-offset-4">JeToAI App Standard</Link></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5">
            <h2 className="font-display text-lg font-bold">Prompt pro export</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Zkopíruj si prompt do ChatGPT nebo Claude. Připraví aplikaci tak,
              aby splnila technické požadavky katalogu.
            </p>
            <div className="mt-3">
              <CopyText text={EXPORT_PROMPT} label="Kopírovat prompt" className="btn-ghost w-full text-xs" />
            </div>
            <details className="mt-3 text-xs text-muted">
              <summary className="cursor-pointer font-semibold text-ink">Zobrazit prompt</summary>
              <pre className="mt-2 max-h-52 overflow-auto whitespace-pre-wrap rounded-xl bg-bg p-3 font-mono text-[11px] leading-relaxed">{EXPORT_PROMPT}</pre>
            </details>
          </div>

          <div className="rounded-3xl border border-white/10 bg-surface/60 p-5 text-xs leading-relaxed text-muted">
            <h2 className="font-display text-base font-bold text-ink">Soubory a limity</h2>
            <p className="mt-2">Hlavní obrázek: max. {Math.round(PUBLISHING.maxCoverBytes / 1024 / 1024)} MB</p>
            <p>Screenshoty: max. {PUBLISHING.maxScreenshots} × {Math.round(PUBLISHING.maxScreenshotBytes / 1024 / 1024)} MB</p>
            <p>GIF: max. {Math.round(PUBLISHING.maxGifBytes / 1024 / 1024)} MB</p>
            <p className="mt-2">HTML soubor: připravujeme izolovaný hosting, zatím jej nepřijímáme.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
