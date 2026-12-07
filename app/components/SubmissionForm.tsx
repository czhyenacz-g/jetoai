"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AI_TOOLS,
  CATEGORIES,
  PUBLISHING,
  PUBLISHING_RULES,
} from "@/app/config/site";

type FormState = {
  kind: "app" | "game";
  name: string;
  tagline: string;
  description: string;
  howTo: string;
  category: string;
  aiTools: string[];
  videoUrl: string;
  appUrl: string;
  interest: "ano" | "mozna" | "ne";
  authorName: string;
  authorEmail: string;
  authorHandle: string;
  authorBio: string;
  tags: string;
  rights: boolean;
  rules: boolean;
  consent: boolean;
  website: string;
};

const INITIAL: FormState = {
  kind: "app",
  name: "",
  tagline: "",
  description: "",
  howTo: "",
  category: "",
  aiTools: [],
  videoUrl: "",
  appUrl: "",
  interest: "mozna",
  authorName: "",
  authorEmail: "",
  authorHandle: "",
  authorBio: "",
  tags: "",
  rights: false,
  rules: false,
  consent: false,
  website: "",
};

const DRAFT_KEY = "jetoai-submission-draft-v1";

function Section({
  number,
  title,
  description,
  children,
  id,
}: {
  number: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-accent/15 font-display text-sm font-extrabold text-accent">
          {number}
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {description && <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>}
        </div>
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  counter,
  children,
  required,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  counter?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
          {label} {required && <span className="text-accent">*</span>}
        </label>
        {counter && <span className="text-[11px] tabular-nums text-muted">{counter}</span>}
      </div>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-semibold text-rose-300">{error}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none";

export function SubmissionForm({
  turnstileSiteKey,
  open = true,
  closedReason,
}: {
  turnstileSiteKey?: string;
  open?: boolean;
  closedReason?: string;
}) {
  const [state, setState] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [draftState, setDraftState] = useState<"idle" | "saved" | "loaded">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<FormState>;
      setState((current) => ({
        ...current,
        ...parsed,
        rights: false,
        rules: false,
        consent: false,
        website: "",
      }));
      setDraftState("loaded");
    } catch {
      /* Poškozený koncept ignorujeme. */
    }
  }, []);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="challenges.cloudflare.com/turnstile"]'
    );
    if (existing) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, [turnstileSiteKey]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview("");
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key as string];
      return next;
    });
  };

  const toggleTool = (slug: string) => {
    setState((current) => ({
      ...current,
      aiTools: current.aiTools.includes(slug)
        ? current.aiTools.filter((tool) => tool !== slug)
        : [...current.aiTools, slug],
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.aiTools;
      return next;
    });
  };

  function saveDraft() {
    try {
      const { website: _website, rights: _rights, rules: _rules, consent: _consent, ...safe } = state;
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(safe));
      setDraftState("saved");
      window.setTimeout(() => setDraftState("idle"), 2500);
    } catch {
      setMessage("Koncept se nepodařilo uložit. Zkontroluj, jestli prohlížeč neblokuje úložiště.");
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    if (!open) {
      setStatus("error");
      setMessage(
        closedReason ??
          "Přijímání výtvorů je dočasně pozastavené. Napiš nám na info@jetoai.cz."
      );
      return;
    }
    const form = formRef.current;
    if (!form) return;

    setStatus("sending");
    setMessage("");
    setErrors({});

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        body: new FormData(form),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        fields?: Record<string, string>;
        remainingFree?: number;
      };
      if (!response.ok || !payload.ok) {
        setStatus("error");
        setMessage(payload.error ?? "Odeslání se nepovedlo. Zkontroluj formulář.");
        if (payload.fields) setErrors(payload.fields);
        const firstError = payload.fields ? Object.keys(payload.fields)[0] : null;
        if (firstError) {
          document.getElementById(firstError)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }
      setStatus("success");
      setMessage(
        `${payload.message ?? "Výtvor čeká na kontrolu. Díky!"}${
          typeof payload.remainingFree === "number"
            ? ` Zbývající bezplatné publikace: ${payload.remainingFree}.`
            : ""
        }`
      );
      window.localStorage.removeItem(DRAFT_KEY);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
      setMessage("Spojení se nepodařilo. Zkus to znovu.");
    }
  }

  const previewTools = useMemo(
    () => state.aiTools.map((slug) => AI_TOOLS.find((tool) => tool.slug === slug)?.name).filter(Boolean),
    [state.aiTools]
  );

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-lime-300/40 bg-lime-400/10 p-8 text-center">
        <div className="text-4xl" aria-hidden="true">🎉</div>
        <h2 className="mt-3 font-display text-2xl font-extrabold">Výtvor je v karanténě</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">{message}</p>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-muted">
          Po schválení se objeví v katalogu. Pokud bude potřeba něco upravit,
          ozveme se na e-mail, který jsi uvedl. Ten se nikde veřejně nezobrazí.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/aplikace" className="btn-primary text-sm">Zpět do katalogu</Link>
          <button
            type="button"
            onClick={() => {
              setState(INITIAL);
              setStatus("idle");
              setMessage("");
            }}
            className="btn-ghost text-sm"
          >
            Přidat další výtvor
          </button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-5" noValidate>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: 0, width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="website">Tohle pole nevyplňuj</label>
        <input
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={state.website}
          onChange={(event) => set("website", event.target.value)}
        />
      </div>

      {message && status === "error" && (
        <div role="alert" className="rounded-2xl border border-rose-400/50 bg-rose-500/12 px-4 py-3 text-sm text-rose-100">
          {message}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-surface/60 px-4 py-3">
        <p className="text-xs leading-relaxed text-muted">
          <strong className="text-ink">Zaváděcí období:</strong> publikování je zdarma.
          Účty tvůrců připravujeme; zatím můžeš publikovat jako host.
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={saveDraft} className="btn-ghost !px-3 !py-1.5 text-xs">
            {draftState === "saved" ? "Koncept uložen" : draftState === "loaded" ? "Koncept načten" : "Uložit koncept"}
          </button>
          <button type="button" onClick={() => setPreview((value) => !value)} className="btn-ghost !px-3 !py-1.5 text-xs">
            {preview ? "Zavřít náhled" : "Náhled"}
          </button>
        </div>
      </div>

      {preview && (
        <div className="rounded-3xl border border-accent/40 bg-accent/10 p-5">
          <h2 className="font-display text-lg font-bold">Náhled karty</h2>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row">
            <div className="img-frame aspect-video w-full overflow-hidden rounded-2xl border border-white/10 sm:w-64">
              {coverPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverPreview} alt="Náhled hlavního obrázku" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-xs text-muted">Hlavní obrázek</div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                {CATEGORIES.find((category) => category.slug === state.category)?.shortName ?? "Kategorie"} ·{" "}
                {previewTools.join(" + ") || "AI nástroj"}
              </div>
              <div className="mt-1 font-display text-xl font-bold">{state.name || "Název výtvoru"}</div>
              <p className="mt-1 text-sm text-muted">{state.tagline || "Krátký popis se zobrazí tady."}</p>
            </div>
          </div>
        </div>
      )}

      <Section
        id="sekce-a"
        number="A"
        title="Základní informace"
        description="Co jsi vytvořil a k čemu to je. Piš tak, aby to pochopil člověk, který aplikaci nikdy neviděl."
      >
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Typ výtvoru *</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([
              ["app", "Aplikace", "Nástroj, kalkulačka, kvíz nebo praktická pomůcka."],
              ["game", "Hra", "Hratelná hra, arkáda nebo interaktivní zábava."],
            ] as const).map(([value, label, hint]) => (
              <label
                key={value}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  state.kind === value ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"
                }`}
              >
                <input
                  type="radio"
                  name="kind"
                  value={value}
                  checked={state.kind === value}
                  onChange={() => set("kind", value)}
                  className="sr-only"
                />
                <span className="block font-semibold text-ink">{label}</span>
                <span className="mt-0.5 block text-xs text-muted">{hint}</span>
              </label>
            ))}
          </div>
          {errors.kind && <p className="mt-1.5 text-xs font-semibold text-rose-300">{errors.kind}</p>}
        </fieldset>

        <Field label="Název" htmlFor="name" required error={errors.name} counter={`${state.name.length}/80`}>
          <input
            id="name"
            name="name"
            value={state.name}
            onChange={(event) => set("name", event.target.value)}
            maxLength={80}
            placeholder="Např. Pavouk turnaje"
            className={inputClass}
            required
          />
        </Field>

        <Field
          label="Krátký popis"
          htmlFor="tagline"
          required
          error={errors.tagline}
          counter={`${state.tagline.length}/160`}
          hint="Jedna věta, která v katalogu řekne, co aplikace umí. Doporučeno do 160 znaků."
        >
          <textarea
            id="tagline"
            name="tagline"
            value={state.tagline}
            onChange={(event) => set("tagline", event.target.value)}
            maxLength={160}
            rows={2}
            placeholder="Vygeneruj pavouka pro 2–32 hráčů a klikáním posouvej vítěze."
            className={inputClass}
            required
          />
        </Field>

        <Field
          label="Podrobný popis"
          htmlFor="description"
          required
          error={errors.description}
          hint="O čem aplikace je, pro koho je a co všechno umí. Odstavce odděl prázdným řádkem."
        >
          <textarea
            id="description"
            name="description"
            value={state.description}
            onChange={(event) => set("description", event.target.value)}
            maxLength={4000}
            rows={7}
            placeholder="Popiš aplikaci jako kamarádovi, který ji má poprvé otevřít…"
            className={inputClass}
            required
          />
        </Field>

        <Field
          label="Návod k použití"
          htmlFor="howTo"
          required
          error={errors.howTo}
          hint="Jeden krok na řádek. Stačí 3–6 kroků."
        >
          <textarea
            id="howTo"
            name="howTo"
            value={state.howTo}
            onChange={(event) => set("howTo", event.target.value)}
            maxLength={2000}
            rows={5}
            placeholder={"Zadej jména hráčů.\nKlikni na Sestavit pavouka.\nKlikáním označ vítěze."}
            className={inputClass}
            required
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Kategorie" htmlFor="category" required error={errors.category}>
            <select
              id="category"
              name="category"
              value={state.category}
              onChange={(event) => set("category", event.target.value)}
              className={inputClass}
              required
            >
              <option value="">Vyber kategorii</option>
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Štítky" htmlFor="tags" hint="Nepovinné, odděl čárkou. Max. 8 štítků.">
            <input
              id="tags"
              name="tags"
              value={state.tags}
              onChange={(event) => set("tags", event.target.value)}
              placeholder="turnaj, škola, tisk"
              className={inputClass}
            />
          </Field>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            Použité AI nástroje * <span className="font-normal text-muted">(můžeš vybrat víc)</span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {AI_TOOLS.map((tool) => {
              const checked = state.aiTools.includes(tool.slug);
              return (
                <label
                  key={tool.slug}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                    checked ? "border-accent/60 bg-accent/10 text-ink" : "border-white/10 bg-bg/60 text-muted hover:text-ink"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="aiTools"
                    value={tool.slug}
                    checked={checked}
                    onChange={() => toggleTool(tool.slug)}
                    className="h-4 w-4 accent-[rgb(var(--accent-rgb))]"
                  />
                  {tool.name}
                </label>
              );
            })}
          </div>
          {errors.aiTools && <p className="mt-1.5 text-xs font-semibold text-rose-300">{errors.aiTools}</p>}
        </fieldset>
      </Section>

      <Section
        id="sekce-b"
        number="B"
        title="Obrázky"
        description="Jeden hlavní obrázek je povinný. Screenshoty pomůžou lidem rozhodnout se, jestli si aplikaci spustí."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Hlavní obrázek"
            htmlFor="cover"
            required
            error={errors.cover}
            hint="JPG, PNG nebo WebP, max. 2 MB. Doporučený poměr 16:9 (např. 1600×900)."
          >
            <input
              ref={fileRef}
              id="cover"
              name="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)}
              required
              className="block w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-bg px-3 py-3 text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
            />
          </Field>

          <Field
            label="Screenshoty"
            htmlFor="screenshots"
            error={errors.screenshots}
            hint={`Nepovinné, max. ${PUBLISHING.maxScreenshots} soubory, každý do 2 MB.`}
          >
            <input
              id="screenshots"
              name="screenshots"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="block w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-bg px-3 py-3 text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
            />
          </Field>
        </div>

        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4 text-xs leading-relaxed text-muted">
          <strong className="text-ink">Celkem max. 4 MB</strong> na jedno
          odeslání (limit hostingu). Obrázky se ukládají do veřejné kolekce a po
          schválení se zobrazí v katalogu — neposílej nic citlivého. Metadata
          včetně GPS se při zpracování odstraňují.
        </div>

        <Field
          label="Animovaná ukázka (GIF)"
          htmlFor="gif"
          error={errors.gif}
          hint="Nepovinné, max. 5 MB (ale celkem do 4 MB). GIF se zobrazí mezi screenshoty. Podporu animací ověřujeme."
        >
          <input
            id="gif"
            name="gif"
            type="file"
            accept="image/gif"
            className="block w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-bg px-3 py-3 text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
          />
        </Field>
      </Section>

      <Section
        id="sekce-c"
        number="C"
        title="Video, které ukazuje funkčnost"
        description="Krátké video je pro publikaci povinné. Nemusí být profesionální — stačí záznam obrazovky, kde aplikaci skutečně používáš."
      >
        <Field
          label="Odkaz na YouTube"
          htmlFor="videoUrl"
          required
          error={errors.videoUrl}
          hint="Veřejné nebo „neveřejné“ video dostupné přes odkaz. Délka 30 s až 3 min. Embed kód vytvoříme my."
        >
          <input
            id="videoUrl"
            name="videoUrl"
            type="url"
            value={state.videoUrl}
            onChange={(event) => set("videoUrl", event.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className={inputClass}
            required
          />
        </Field>
        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4 text-sm leading-relaxed text-muted">
          <strong className="text-ink">Nevíš, jak video nahrát?</strong> Otevři aplikaci,
          spusť nahrávání obrazovky (Windows: Win+G, macOS: Cmd+Shift+5), ukaž hlavní
          funkce a video nahraj na YouTube. Podrobný postup je v{" "}
          <Link href="/navody/nahrat-obrazovku" className="font-semibold text-accent underline underline-offset-4">
            návodu na nahrávání obrazovky
          </Link>
          .
        </div>
      </Section>

      <Section
        id="sekce-d"
        number="D"
        title="Kde aplikace běží"
        description="Zatím přijímáme externí aplikace na veřejné adrese. Nahrávání HTML souborů připravujeme s izolovaným hostingem."
      >
        <Field
          label="Veřejná adresa aplikace"
          htmlFor="appUrl"
          required
          error={errors.appUrl}
          hint="Musí začínat https:// a být dostupná bez přihlášení. Aplikaci vložíme, jen pokud to její nastavení bezpečně dovolí; jinak se otevře v nové kartě."
        >
          <input
            id="appUrl"
            name="appUrl"
            type="url"
            value={state.appUrl}
            onChange={(event) => set("appUrl", event.target.value)}
            placeholder="https://moje-aplikace.example.com"
            className={inputClass}
            required
          />
        </Field>

        <label className="flex cursor-not-allowed items-start gap-3 rounded-2xl border border-white/10 bg-bg/40 p-4 opacity-70">
          <input type="radio" disabled className="mt-1 h-4 w-4" />
          <span>
            <span className="block text-sm font-semibold text-ink">Nahrát jeden HTML soubor</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted">
              Připravujeme. Aby mohl kdokoli nahrát kód, musí běžet na oddělené
              doméně v přísném sandboxu. Do té doby tuto možnost záměrně
              nezapínáme.
            </span>
          </span>
        </label>
      </Section>

      <Section
        id="sekce-e"
        number="E"
        title="Budoucí prodej"
        description="Nepovinné. Zajímá nás jen to, jestli má smysl se ti ozvat, až tržiště spustíme. Nic tě k prodeji nezavazuje."
      >
        <fieldset>
          <legend className="sr-only">Zájem o budoucí prodej</legend>
          <div className="grid gap-2">
            {([
              ["ano", "Ano, chci aplikaci v budoucnu prodávat."],
              ["mozna", "Možná, rád si vyslechnu nabídku."],
              ["ne", "Ne, chci ji pouze sdílet."],
            ] as const).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                  state.interest === value ? "border-accent/60 bg-accent/10 text-ink" : "border-white/10 bg-bg/60 text-muted"
                }`}
              >
                <input
                  type="radio"
                  name="interest"
                  value={value}
                  checked={state.interest === value}
                  onChange={() => set("interest", value)}
                  className="h-4 w-4 accent-[rgb(var(--accent-rgb))]"
                />
                {label}
              </label>
            ))}
          </div>
          {errors.interest && <p className="mt-1.5 text-xs font-semibold text-rose-300">{errors.interest}</p>}
        </fieldset>
      </Section>

      <Section
        id="sekce-f"
        number="F"
        title="Tvůrce a dokončení"
        description="Kontakt slouží jen pro moderaci a domluvu. Veřejně zobrazíme přezdívku a krátké představení."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Jméno nebo přezdívka" htmlFor="authorName" required error={errors.authorName}>
            <input
              id="authorName"
              name="authorName"
              value={state.authorName}
              onChange={(event) => set("authorName", event.target.value)}
              maxLength={60}
              placeholder="Jak tě mají lidé vidět"
              className={inputClass}
              required
            />
          </Field>
          <Field
            label="Veřejná přezdívka v URL"
            htmlFor="authorHandle"
            error={errors.authorHandle}
            hint="Nepovinné. Povolená písmena, čísla, tečka, pomlčka, podtržítko."
          >
            <input
              id="authorHandle"
              name="authorHandle"
              value={state.authorHandle}
              onChange={(event) => set("authorHandle", event.target.value)}
              maxLength={40}
              placeholder="moje-prezdivka"
              className={inputClass}
            />
          </Field>
        </div>

        <Field
          label="Kontaktní e-mail"
          htmlFor="authorEmail"
          required
          error={errors.authorEmail}
          hint="Nebude veřejný. Použijeme ho pro moderaci, doplnění informací a případné obchodní poptávky."
        >
          <input
            id="authorEmail"
            name="authorEmail"
            type="email"
            value={state.authorEmail}
            onChange={(event) => set("authorEmail", event.target.value)}
            maxLength={190}
            placeholder="tvuj@email.cz"
            className={inputClass}
            required
          />
        </Field>

        <Field
          label="Krátké představení"
          htmlFor="authorBio"
          error={errors.authorBio}
          counter={`${state.authorBio.length}/300`}
          hint="Nepovinné. Jedna dvě věty na veřejný profil tvůrce."
        >
          <textarea
            id="authorBio"
            name="authorBio"
            value={state.authorBio}
            onChange={(event) => set("authorBio", event.target.value)}
            maxLength={300}
            rows={3}
            className={inputClass}
          />
        </Field>

        <div className="space-y-2.5">
          {[
            ["rights", "Mám práva k publikovanému obsahu a neporušuji práva třetích stran.", errors.rights],
            ["rules", "Přečetl jsem pravidla platformy a souhlasím s moderací před zveřejněním.", errors.rules],
            ["consent", "Souhlasím se zpracováním uvedených údajů pro účely moderace a kontaktování.", errors.consent],
          ].map(([name, label, error]) => (
            <label key={name as string} className="flex cursor-pointer items-start gap-3 text-sm text-muted">
              <input
                type="checkbox"
                name={name as string}
                checked={Boolean(state[name as "rights" | "rules" | "consent"])}
                onChange={(event) => set(name as "rights" | "rules" | "consent", event.target.checked)}
                className="mt-0.5 h-4 w-4 flex-none accent-[rgb(var(--accent-rgb))]"
              />
              <span>
                {label}
                {error && <span className="mt-1 block text-xs font-semibold text-rose-300">{error}</span>}
              </span>
            </label>
          ))}
        </div>

        {turnstileSiteKey && (
          <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
            <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="dark" />
            <p className="mt-2 text-xs text-muted">Ochrana proti botům od Cloudflare.</p>
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-bg/60 p-4 text-xs leading-relaxed text-muted">
          <strong className="text-ink">Kolik publikací zbývá?</strong> Během zaváděcího
          období můžeš publikovat zdarma. Přesné počítadlo se objeví spolu s účty
          tvůrců; do té doby platí pravidla: {PUBLISHING_RULES.join(" ")}
        </div>

        <button
          type="submit"
          disabled={status === "sending" || !open}
          className="btn-primary w-full text-base disabled:cursor-not-allowed disabled:opacity-60"
        >
          {!open
            ? "Přijímání je dočasně pozastavené"
            : status === "sending"
              ? "Odesílám ke kontrole…"
              : "Odeslat výtvor ke kontrole"}
        </button>
        <p className="text-center text-xs leading-relaxed text-muted">
          Odesláním se výtvor dostane do karantény. Zveřejníme ho až po ruční
          kontrole, obvykle do několika dnů.
        </p>
      </Section>
    </form>
  );
}
