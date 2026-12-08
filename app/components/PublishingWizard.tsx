"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import {
  AI_TOOLS,
  CATEGORIES,
  PUBLISHING,
  PUBLISHING_RULES,
  type CategorySlug,
} from "@/app/config/site";
import { EXPORT_PROMPT } from "@/app/lib/app-standard";
import { parseYouTubeUrl } from "@/app/lib/youtube";
import { CopyText } from "./CopyText";

type WizardKind = "app" | "game";
type AppMode = "external" | "html";
type Interest = "ano" | "mozna" | "ne";

type WizardState = {
  kind: WizardKind;
  name: string;
  tagline: string;
  appMode: AppMode;
  appUrl: string;
  category: CategorySlug | "";
  aiTools: string[];
  description: string;
  howTo: string;
  tags: string;
  videoUrl: string;
  interest: Interest;
};

const INITIAL: WizardState = {
  kind: "app",
  name: "",
  tagline: "",
  appMode: "external",
  appUrl: "",
  category: "",
  aiTools: [],
  description: "",
  howTo: "",
  tags: "",
  videoUrl: "",
  interest: "mozna",
};

const STEPS = [
  { number: 1, title: "Nápad", short: "Co jsi vytvořil?" },
  { number: 2, title: "Přihlášení", short: "Tvůj účet" },
  { number: 3, title: "Aplikace", short: "Kde běží" },
  { number: 4, title: "Prezentace", short: "Obrázky a video" },
  { number: 5, title: "Detaily", short: "Kategorie a popis" },
  { number: 6, title: "Náhled", short: "Odeslání" },
] as const;

const DRAFT_KEY = "jetoai-publish-wizard-v1";
const FIELD_STEP: Record<string, number> = {
  kind: 1,
  name: 1,
  tagline: 1,
  appUrl: 3,
  cover: 4,
  screenshots: 4,
  gif: 4,
  videoUrl: 4,
  category: 5,
  aiTools: 5,
  description: 5,
  howTo: 5,
  tags: 5,
  interest: 5,
  rights: 6,
  rules: 6,
  consent: 6,
};

type WizardUser = { displayName: string; email: string | null; uuid: string } | null;

function inputClass() {
  return "w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none";
}

function isHttps(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function PublishingWizard({
  user,
  authConfigured,
  gateOpen,
  gateReason,
  initialStep,
  turnstileSiteKey,
  remainingFree,
  htmlHostingEnabled,
}: {
  user: WizardUser;
  authConfigured: boolean;
  gateOpen: boolean;
  gateReason?: string;
  initialStep?: number;
  turnstileSiteKey?: string;
  remainingFree?: number | null;
  htmlHostingEnabled: boolean;
}) {
  const [step, setStep] = useState(1);
  const [state, setState] = useState<WizardState>(INITIAL);
  const [cover, setCover] = useState<File | null>(null);
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [gif, setGif] = useState<File | null>(null);
  const [htmlFile, setHtmlFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [rights, setRights] = useState(false);
  const [rules, setRules] = useState(false);
  const [consent, setConsent] = useState(false);
  const [coverPreview, setCoverPreview] = useState("");
  const [screenPreviews, setScreenPreviews] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { state?: Partial<WizardState>; step?: number };
        if (parsed.state) setState((current) => ({ ...current, ...parsed.state, appMode: "external" }));
        const savedStep = Math.min(6, Math.max(1, Number(parsed.step) || 1));
        const target = savedStep > 2 && !user ? 2 : savedStep;
        const requested = Math.min(6, Math.max(1, initialStep ?? target));
        setStep(!user && requested > 2 ? 2 : requested);
        setNotice("Načetli jsme rozpracovaný koncept z tohoto prohlížeče.");
      } else {
        const requested = Math.min(6, Math.max(1, initialStep ?? 1));
        setStep(!user && requested > 2 ? 2 : requested);
      }
    } catch {
      setStep(Math.min(6, Math.max(1, initialStep ?? 1)));
    }
  }, [initialStep, user]);

  useEffect(() => {
    if (user && step === 2) setStep(3);
  }, [user, step]);

  useEffect(() => {
    if (!cover) {
      setCoverPreview("");
      return;
    }
    const url = URL.createObjectURL(cover);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  useEffect(() => {
    const urls = screenshots.map((file) => URL.createObjectURL(file));
    setScreenPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [screenshots]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ state, step: Math.min(step, 5) })
      );
    } catch {
      /* Soukromý režim — koncept prostě nevydrží obnovení. */
    }
  }, [state, step]);

  useEffect(() => {
    if (status !== "success") {
      track("publish_wizard_step", { step });
    }
  }, [step, status]);

  useEffect(() => {
    if (!turnstileSiteKey || step !== 6) return;

    const render = () => {
      const turnstile = (
        window as unknown as {
          turnstile?: {
            render: (element: HTMLElement, options: Record<string, unknown>) => string;
          };
        }
      ).turnstile;
      if (!turnstile || !turnstileRef.current || turnstileWidgetRef.current) return;
      turnstileWidgetRef.current = turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        theme: "dark",
        language: "cs",
        "error-callback": (code: string) => {
          console.error("Turnstile error", code);
        },
      });
    };

    if ((window as unknown as { turnstile?: unknown }).turnstile) {
      render();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="challenges.cloudflare.com/turnstile"]'
    );
    if (existing) {
      existing.addEventListener("load", render);
      return () => existing.removeEventListener("load", render);
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", render);
    document.head.appendChild(script);
    return () => script.removeEventListener("load", render);
  }, [turnstileSiteKey, step]);

  function set<K extends keyof WizardState>(key: K, value: WizardState[K]) {
    setState((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key as string];
      return next;
    });
    setNotice("");
  }

  function toggleTool(slug: string) {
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
  }

  const youtube = useMemo(() => parseYouTubeUrl(state.videoUrl), [state.videoUrl]);
  const category = CATEGORIES.find((item) => item.slug === state.category);
  const tools = state.aiTools
    .map((slug) => AI_TOOLS.find((tool) => tool.slug === slug)?.name)
    .filter(Boolean);

  function validateStep(target: number): boolean {
    const next: Record<string, string> = {};
    if (target === 1) {
      if (state.name.trim().length < 3) next.name = "Název musí mít aspoň 3 znaky.";
      if (state.tagline.trim().length < 20) next.tagline = "Napiš aspoň 20 znaků, ať lidé vědí, o co jde.";
      if (state.tagline.length > 160) next.tagline = "Krátký popis může mít nejvýš 160 znaků.";
    }
    if (target === 2) {
      if (!authConfigured) next.auth = "Přihlášení zatím není nakonfigurované.";
      else if (!user) next.auth = "Nejdřív se přihlas přes Google.";
    }
    if (target === 3) {
      if (state.appMode === "html") {
        if (!htmlHostingEnabled) {
          next.appMode = "Nahrávání HTML souborů ještě připravujeme.";
        } else if (!htmlFile) {
          next.appMode = "Přilož HTML soubor hry.";
        } else if (htmlFile.size > PUBLISHING.maxHtmlBytes) {
          next.appMode = "HTML soubor může mít nejvýš 1 MB.";
        }
      } else if (!isHttps(state.appUrl)) {
        next.appUrl = "Vlož veřejnou https:// adresu aplikace.";
      }
    }
    if (target === 4) {
      if (!cover) next.cover = "Hlavní obrázek je povinný.";
      if (!youtube) next.videoUrl = "Vlož platný odkaz na YouTube video.";
      if (screenshots.length > PUBLISHING.maxScreenshots) next.screenshots = "Nejvýš 3 screenshoty.";
      if (cover && cover.size > PUBLISHING.maxCoverBytes) next.cover = "Hlavní obrázek může mít max. 2 MB.";
      if (screenshots.some((file) => file.size > PUBLISHING.maxScreenshotBytes)) {
        next.screenshots = "Každý screenshot může mít max. 2 MB.";
      }
      if (gif && gif.size > PUBLISHING.maxGifBytes) next.gif = "GIF může mít max. 5 MB.";
      const total =
        (cover?.size ?? 0) +
        screenshots.reduce((sum, file) => sum + file.size, 0) +
        (gif?.size ?? 0) +
        (htmlFile?.size ?? 0);
      if (total > PUBLISHING.maxTotalUploadBytes) {
        next.cover = "Soubory jsou celkem moc velké (max. 4 MB). Zmenši je prosím.";
      }
    }
    if (target === 5) {
      if (!state.category) next.category = "Vyber kategorii.";
      if (state.aiTools.length === 0) next.aiTools = "Vyber aspoň jeden použitý AI nástroj.";
      if (state.description.trim().length < 80) next.description = "Podrobný popis musí mít aspoň 80 znaků.";
      if (state.howTo.trim().length < 30) next.howTo = "Napiš aspoň jeden krok, jak aplikaci použít.";
    }
    if (target === 6) {
      if (!rights) next.rights = "Potvrď práva k obsahu.";
      if (!rules) next.rules = "Potvrď pravidla platformy.";
      if (!consent) next.consent = "Potřebujeme souhlas se zpracováním údajů.";
      if (!gateOpen) next.gate = gateReason ?? "Publikování je dočasně zavřené.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goTo(target: number) {
    const clamped = Math.min(6, Math.max(1, target));
    setStep(clamped);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function next() {
    if (!validateStep(step)) return;
    if (step === 1) {
      goTo(user ? 3 : 2);
      return;
    }
    goTo(step + 1);
  }

  function saveBeforeLogin() {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ state, step: 1 }));
    } catch {
      /* ignore */
    }
  }

  function resetDraft() {
    setState(INITIAL);
    setCover(null);
    setScreenshots([]);
    setGif(null);
    setHtmlFile(null);
    setRights(false);
    setRules(false);
    setConsent(false);
    setErrors({});
    setNotice("");
    setStep(1);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    if (!validateStep(6)) return;
    if (!user) {
      setStep(2);
      return;
    }
    if (!cover) {
      setStep(4);
      return;
    }

    setStatus("sending");
    setMessage("");
    setErrors({});

    const body = new FormData();
    body.set("kind", state.kind);
    body.set("name", state.name.trim());
    body.set("tagline", state.tagline.trim());
    body.set("description", state.description.trim());
    body.set("howTo", state.howTo.trim());
    body.set("category", state.category);
    for (const tool of state.aiTools) body.append("aiTools", tool);
    body.set("videoUrl", state.videoUrl.trim());
    body.set("appUrl", state.appUrl.trim());
    body.set("interest", state.interest);
    body.set("tags", state.tags);
    body.set("playKind", state.appMode === "html" ? "html" : "external");
    body.set("authorName", user.displayName);
    body.set("authorEmail", user.email ?? "");
    body.set("rights", "on");
    body.set("rules", "on");
    body.set("consent", "on");
    body.set("website", "");
    body.set("cover", cover);
    screenshots.forEach((file) => body.append("screenshots", file));
    if (gif) body.set("gif", gif);
    if (state.appMode === "html" && htmlFile) body.set("htmlFile", htmlFile);

    const turnstileResponse = document.querySelector<HTMLInputElement>(
      '[name="cf-turnstile-response"]'
    )?.value;
    if (turnstileResponse) {
      body.set("cf-turnstile-response", turnstileResponse);
    }

    try {
      const response = await fetch("/api/submissions", { method: "POST", body });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        fields?: Record<string, string>;
        remainingFree?: number;
      };

      if (!response.ok || !payload.ok) {
        setStatus("error");
        setMessage(payload.error ?? "Odeslání se nepovedlo.");
        if (response.status === 401) {
          setStep(2);
          return;
        }
        if (payload.fields) {
          setErrors(payload.fields);
          const firstStep = Math.min(
            ...Object.keys(payload.fields).map((field) => FIELD_STEP[field] ?? 6)
          );
          setStep(Number.isFinite(firstStep) ? firstStep : 6);
        }
        return;
      }

      setStatus("success");
      setMessage(
        `${payload.message ?? "Výtvor čeká na kontrolu."}${
          typeof payload.remainingFree === "number"
            ? ` Zbývající bezplatné publikace: ${payload.remainingFree}.`
            : ""
        }`
      );
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
      setMessage("Spojení se nepovedlo. Zkus to znovu.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-lime-300/40 bg-[linear-gradient(145deg,rgba(132,204,22,.18),rgba(168,85,247,.08))] p-8 text-center sm:p-12">
        <div className="text-5xl" aria-hidden="true">🎉</div>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight">
          Skvělé! Tvůj výtvor je na cestě do katalogu.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">{message}</p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-white/10 bg-bg/60 p-4 text-left text-sm">
          <div className="text-xs font-bold uppercase tracking-widest text-muted">Stav moderace</div>
          <div className="mt-1 font-semibold text-amber-200">Čeká na kontrolu</div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Ozveme se na e-mail z tvého účtu. Po schválení se výtvor objeví
            v katalogu, obvykle do několika dnů. Stav můžeš sledovat v Moje
            výtvory.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/moje" className="btn-primary text-sm">Moje výtvory</Link>
          <Link href="/aplikace" className="btn-ghost text-sm">Prozkoumat katalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-24">
      <div className="rounded-3xl border border-white/10 bg-surface/60 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              Krok {step} ze 6
            </div>
            <div className="mt-1 font-display text-lg font-bold">{STEPS[step - 1].title}</div>
          </div>
          <span className="text-xs text-muted">
            {remainingFree === null || remainingFree === undefined
              ? "První 3 publikace zdarma"
              : `Zbývající publikace zdarma: ${remainingFree}`}
          </span>
        </div>

        <div className="mt-4" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={step} aria-label="Průběh publikace">
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-accent2 to-accent transition-all duration-500" style={{ width: `${(step / 6) * 100}%` }} />
          </div>
          <div className="mt-2 hidden justify-between text-[10px] font-semibold text-muted sm:flex">
            {STEPS.map((item) => (
              <button
                key={item.number}
                type="button"
                onClick={() => item.number < step && goTo(item.number)}
                disabled={item.number > step}
                className={item.number === step ? "text-ink" : item.number < step ? "hover:text-ink" : ""}
              >
                {item.short}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[11px] text-muted">
          Koncept se automaticky ukládá v tomto prohlížeči. Nahrané soubory se
          do úložiště prohlížeče neukládají.
        </p>
      </div>

      {notice && (
        <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-muted">
          {notice}{" "}
          <button type="button" onClick={resetDraft} className="font-semibold text-accent underline underline-offset-4">
            Začít znovu
          </button>
        </div>
      )}

      {!gateOpen && (
        <div className="mt-4 rounded-2xl border border-amber-300/50 bg-amber-400/10 p-4 text-sm text-amber-100">
          {gateReason ?? "Publikování je dočasně pozastavené."} Průvodce si můžeš projít, ale odeslání bude až po dokončení zabezpečení.
        </div>
      )}

      {turnstileSiteKey && (
        <div className={step === 6 ? "mt-4 rounded-2xl border border-white/10 bg-bg/60 p-4" : "hidden"}>
          <div ref={turnstileRef} className="cf-turnstile" />
          <p className="mt-2 text-xs text-muted">Ochrana proti botům od Cloudflare.</p>
        </div>
      )}

      {step === 1 && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Co jsi vytvořil?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Každá skvělá aplikace začíná nápadem. Pochlub se tím svým!
          </p>

          <fieldset className="mt-6">
            <legend className="mb-2 text-sm font-semibold">Je to aplikace, nebo hra? *</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {([
                ["app", "Aplikace", "Nástroj, kalkulačka, kvíz nebo praktická pomůcka."],
                ["game", "Hra", "Hratelná hra, arkáda nebo interaktivní zábava."],
              ] as const).map(([value, label, hint]) => (
                <label key={value} className={`cursor-pointer rounded-2xl border p-4 transition ${state.kind === value ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"}`}>
                  <input type="radio" name="kind" value={value} checked={state.kind === value} onChange={() => set("kind", value)} className="sr-only" />
                  <span className="block font-semibold text-ink">{label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5">
            <label htmlFor="wizard-name" className="mb-1.5 flex items-baseline justify-between text-sm font-semibold">
              <span>Název *</span><span className="text-[11px] tabular-nums text-muted">{state.name.length}/80</span>
            </label>
            <input id="wizard-name" value={state.name} onChange={(event) => set("name", event.target.value)} maxLength={80} placeholder="Např. Pavouk turnaje" className={inputClass()} />
            {errors.name && <p className="mt-1.5 text-xs font-semibold text-rose-300">{errors.name}</p>}
          </div>

          <div className="mt-4">
            <label htmlFor="wizard-tagline" className="mb-1.5 flex items-baseline justify-between text-sm font-semibold">
              <span>Jedna věta, která to prodá *</span><span className="text-[11px] tabular-nums text-muted">{state.tagline.length}/160</span>
            </label>
            <textarea id="wizard-tagline" value={state.tagline} onChange={(event) => set("tagline", event.target.value)} maxLength={160} rows={2} placeholder="Vygeneruj pavouka pro 2–32 hráčů a klikáním posouvej vítěze." className={inputClass()} />
            {errors.tagline && <p className="mt-1.5 text-xs font-semibold text-rose-300">{errors.tagline}</p>}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted">
            Nevíš, jak začít? <Link href="/chatgpt" className="text-accent underline underline-offset-4">Vytvořit hru v ChatGPT</Link>
          </p>
        </section>
      )}

      {step === 2 && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-surface/60 p-5 text-center sm:p-8">
          <div className="text-4xl" aria-hidden="true">🔐</div>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Přihlas se a pokračuj</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">
            Tvůj nápad zůstane uložený. Po přihlášení budeš pokračovat tam, kde jsi skončil.
          </p>
          <div className="mx-auto mt-5 grid max-w-lg gap-2 text-left text-sm text-muted sm:grid-cols-2">
            {["Vlastní veřejný profil", "Správa vlastních výtvorů", "Uložení rozpracované aplikace", "První tři publikace zdarma", "Kontakt zůstane neveřejný"].map((item) => (
              <div key={item} className="flex gap-2"><span className="text-accent">✓</span>{item}</div>
            ))}
          </div>

          {authConfigured ? (
            <a
              href={`/api/auth/google/login?returnTo=${encodeURIComponent("/pridat?krok=3")}`}
              onClick={saveBeforeLogin}
              className="btn-primary mt-6 w-full text-base sm:w-auto"
            >
              Pokračovat přes Google
            </a>
          ) : (
            <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-amber-300/40 bg-amber-400/10 p-4 text-sm text-amber-100">
              Přihlášení zatím není nakonfigurované. Účty se otevírají až po
              dokončení Google OAuth a ochrany proti botům. Napiš nám na{" "}
              <a href="mailto:info@jetoai.cz" className="underline">info@jetoai.cz</a>.
              <div className="mt-4">
                <button type="button" onClick={() => goTo(3)} className="btn-ghost text-sm">
                  Prohlédnout si průvodce bez publikování
                </button>
              </div>
            </div>
          )}
          {errors.auth && <p className="mt-3 text-xs font-semibold text-rose-300">{errors.auth}</p>}
          {!user && authConfigured && (
            <p className="mt-3 text-xs text-muted">Přesměrujeme tě na Google. Název a popis zůstanou v tomto prohlížeči.</p>
          )}
        </section>
      )}

      {step === 3 && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">Kde tvoje aplikace běží?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Vyber, jak ji máme spustit. Nemusíš nic instalovat.</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className={`cursor-pointer rounded-2xl border p-4 transition ${state.appMode === "html" ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"}`}>
              <input type="radio" name="appMode" value="html" checked={state.appMode === "html"} onChange={() => set("appMode", "html")} className="sr-only" />
              <span className="text-2xl" aria-hidden="true">📄</span>
              <span className="mt-2 block font-semibold text-ink">Mám vlastní HTML soubor</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">Jediný index.html. Bezpečný hosting připravujeme, zatím jej nepřijímáme.</span>
              <span className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${htmlHostingEnabled ? "border-lime-300/40 bg-lime-400/10 text-lime-200" : "border-amber-300/40 bg-amber-400/10 text-amber-200"}`}>
                {htmlHostingEnabled ? "Připraveno" : "Připravujeme"}
              </span>
            </label>
            <label className={`cursor-pointer rounded-2xl border p-4 transition ${state.appMode === "external" ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"}`}>
              <input type="radio" name="appMode" value="external" checked={state.appMode === "external"} onChange={() => set("appMode", "external")} className="sr-only" />
              <span className="text-2xl" aria-hidden="true">🌐</span>
              <span className="mt-2 block font-semibold text-ink">Moje aplikace už běží na internetu</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">Veřejná https:// adresa. Otevřeme ji v nové kartě nebo bezpečném rámu.</span>
            </label>
          </div>

          {state.appMode === "html" ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-bg/60 p-4 text-sm leading-relaxed text-muted">
              {htmlHostingEnabled ? (
                <>
                  <label htmlFor="wizard-html" className="mb-1.5 block text-sm font-semibold text-ink">HTML soubor hry *</label>
                  <input id="wizard-html" type="file" accept=".html,text/html" onChange={(event) => setHtmlFile(event.target.files?.[0] ?? null)} className="sr-only" />
                  <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
                    <label htmlFor="wizard-html" className="cursor-pointer rounded-lg bg-accent/20 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-accent/30">Vybrat HTML</label>
                    <span className="min-w-0 truncate text-xs text-muted">{htmlFile ? `${htmlFile.name} (${Math.round(htmlFile.size / 1024)} kB)` : "Nevybráno"}</span>
                  </div>
                  <p className="mt-2 text-xs">Jeden samostatný soubor, max. 1 MB, UTF-8, bez externích knihoven, API a síťových požadavků. Spustí se v izolovaném sandboxu.</p>
                </>
              ) : (
                <p>Nahrávání HTML souborů je záměrně vypnuté, dokud nebude hotový izolovaný hosting na samostatné doméně.</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/navody/exportovat-html" className="text-accent underline underline-offset-4">Jak exportovat HTML</Link>
                <Link href="/chatgpt" className="text-accent underline underline-offset-4">ChatGPT návod</Link>
                <Link href="/app-standard" className="text-accent underline underline-offset-4">App Standard</Link>
              </div>
              <div className="mt-4"><CopyText text={EXPORT_PROMPT} label="Kopírovat exportní prompt" className="btn-ghost text-xs" /></div>
              {errors.appMode && <p className="mt-2 text-xs font-semibold text-rose-300">{errors.appMode}</p>}
            </div>
          ) : (
            <div className="mt-5">
              <label htmlFor="wizard-app-url" className="mb-1.5 block text-sm font-semibold">Veřejná adresa aplikace *</label>
              <input id="wizard-app-url" value={state.appUrl} onChange={(event) => set("appUrl", event.target.value)} type="url" placeholder="https://moje-aplikace.example.com" className={inputClass()} />
              <p className="mt-1.5 text-xs leading-relaxed text-muted">Musí začínat https:// a fungovat bez přihlášení. Pokud ji nelze bezpečně vložit, otevře se v nové kartě.</p>
              {errors.appUrl && <p className="mt-1.5 text-xs font-semibold text-rose-300">{errors.appUrl}</p>}
            </div>
          )}
          {errors.appMode && <p className="mt-2 text-xs font-semibold text-rose-300">{errors.appMode}</p>}
        </section>
      )}

      {step === 4 && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">Ukaž, jak to vypadá.</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            První dojem rozhoduje. Stačí poctivý screenshot a krátké video —
            nemusí to být profesionální.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="wizard-cover" className="mb-1.5 block text-sm font-semibold">Hlavní obrázek *</label>
              <input id="wizard-cover" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCover(event.target.files?.[0] ?? null)} className="sr-only" />
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
                <label htmlFor="wizard-cover" className="cursor-pointer rounded-lg bg-accent/20 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-accent/30">Vybrat obrázek</label>
                <span className="min-w-0 truncate text-xs text-muted">{cover?.name ?? "Nevybráno"}</span>
              </div>
              <p className="mt-1 text-xs text-muted">16:9, max. 2 MB. Náhled se zobrazí níže.</p>
              {errors.cover && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.cover}</p>}
            </div>
            <div>
              <label htmlFor="wizard-screens" className="mb-1.5 block text-sm font-semibold">Screenshoty</label>
              <input id="wizard-screens" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setScreenshots(Array.from(event.target.files ?? []).slice(0, 3))} className="sr-only" />
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
                <label htmlFor="wizard-screens" className="cursor-pointer rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-white/15">Vybrat soubory</label>
                <span className="min-w-0 truncate text-xs text-muted">{screenshots.length > 0 ? screenshots.map((file) => file.name).join(", ") : "Nevybráno"}</span>
              </div>
              <p className="mt-1 text-xs text-muted">Nepovinné, max. 3 soubory po 2 MB.</p>
              {errors.screenshots && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.screenshots}</p>}
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="wizard-gif" className="mb-1.5 block text-sm font-semibold">Animovaný GIF</label>
              <input id="wizard-gif" type="file" accept="image/gif" onChange={(event) => setGif(event.target.files?.[0] ?? null)} className="sr-only" />
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-bg p-2">
                <label htmlFor="wizard-gif" className="cursor-pointer rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-white/15">Vybrat GIF</label>
                <span className="min-w-0 truncate text-xs text-muted">{gif?.name ?? "Nevybráno"}</span>
              </div>
              <p className="mt-1 text-xs text-muted">Nepovinné, max. 5 MB. Celkem soubory do 4 MB.</p>
              {errors.gif && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.gif}</p>}
            </div>
            <div>
              <label htmlFor="wizard-video" className="mb-1.5 block text-sm font-semibold">YouTube video *</label>
              <input id="wizard-video" value={state.videoUrl} onChange={(event) => set("videoUrl", event.target.value)} type="url" placeholder="https://youtu.be/…" className={inputClass()} />
              <p className="mt-1 text-xs text-muted">30 s až 3 min. Stačí záznam obrazovky. <Link href="/navody/youtube-video" className="text-accent underline underline-offset-4">Jak na YouTube</Link></p>
              {errors.videoUrl && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.videoUrl}</p>}
            </div>
          </div>

          {(coverPreview || screenPreviews.length > 0 || youtube) && (
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {coverPreview && (
                <figure className="overflow-hidden rounded-2xl border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPreview} alt="Náhled hlavního obrázku" className="aspect-video w-full object-cover" />
                  <figcaption className="px-3 py-2 text-xs text-muted">Hlavní obrázek</figcaption>
                </figure>
              )}
              {screenPreviews.map((url, index) => (
                <figure key={url} className="overflow-hidden rounded-2xl border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Screenshot ${index + 1}`} className="aspect-video w-full object-cover" />
                  <figcaption className="px-3 py-2 text-xs text-muted">Screenshot {index + 1}</figcaption>
                </figure>
              ))}
              {youtube && (
                <figure className="overflow-hidden rounded-2xl border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={youtube.thumbnailUrl} alt="Náhled YouTube videa" className="aspect-video w-full object-cover" />
                  <figcaption className="px-3 py-2 text-xs text-muted">YouTube video</figcaption>
                </figure>
              )}
            </div>
          )}

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Soubory se neukládají do prohlížeče. Po obnovení stránky je budeš
            muset vybrat znovu; textové údaje zůstanou.
          </p>
        </section>
      )}

      {step === 5 && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">Ještě pár detailů.</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Pomůžou lidem najít tvůj výtvor a pochopit, co umí.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wizard-category" className="mb-1.5 block text-sm font-semibold">Kategorie *</label>
              <select id="wizard-category" value={state.category} onChange={(event) => set("category", event.target.value as WizardState["category"])} className={inputClass()}>
                <option value="">Vyber kategorii</option>
                {CATEGORIES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.category}</p>}
            </div>
            <div>
              <label htmlFor="wizard-tags" className="mb-1.5 block text-sm font-semibold">Štítky</label>
              <input id="wizard-tags" value={state.tags} onChange={(event) => set("tags", event.target.value)} placeholder="turnaj, škola, tisk" className={inputClass()} />
              <p className="mt-1 text-xs text-muted">Nepovinné, odděl čárkou.</p>
            </div>
          </div>

          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-semibold">Použité AI nástroje *</legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {AI_TOOLS.map((tool) => {
                const checked = state.aiTools.includes(tool.slug);
                return (
                  <label key={tool.slug} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${checked ? "border-accent/60 bg-accent/10 text-ink" : "border-white/10 bg-bg/60 text-muted hover:text-ink"}`}>
                    <input type="checkbox" checked={checked} onChange={() => toggleTool(tool.slug)} className="h-4 w-4 accent-[rgb(var(--accent-rgb))]" />
                    {tool.name}
                  </label>
                );
              })}
            </div>
            {errors.aiTools && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.aiTools}</p>}
          </fieldset>

          <div className="mt-4">
            <label htmlFor="wizard-description" className="mb-1.5 block text-sm font-semibold">Podrobný popis *</label>
            <textarea id="wizard-description" value={state.description} onChange={(event) => set("description", event.target.value)} maxLength={4000} rows={5} placeholder="Co aplikace umí, pro koho je a co všechno zvládne…" className={inputClass()} />
            {errors.description && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.description}</p>}
          </div>

          <div className="mt-4">
            <label htmlFor="wizard-howto" className="mb-1.5 block text-sm font-semibold">Návod k použití *</label>
            <textarea id="wizard-howto" value={state.howTo} onChange={(event) => set("howTo", event.target.value)} maxLength={2000} rows={4} placeholder={"Zadej jména hráčů.\nKlikni na Sestavit pavouka.\nKlikáním označ vítěze."} className={inputClass()} />
            <p className="mt-1 text-xs text-muted">Jeden krok na řádek. Stačí 3–6 kroků.</p>
            {errors.howTo && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.howTo}</p>}
          </div>

          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-semibold">Máš zájem o budoucí prodej?</legend>
            <div className="grid gap-2">
              {([
                ["ano", "Ano, chci aplikaci v budoucnu prodávat."],
                ["mozna", "Možná, rád si vyslechnu nabídku."],
                ["ne", "Ne, chci ji pouze sdílet."],
              ] as const).map(([value, label]) => (
                <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${state.interest === value ? "border-accent/60 bg-accent/10 text-ink" : "border-white/10 bg-bg/60 text-muted"}`}>
                  <input type="radio" name="interest" checked={state.interest === value} onChange={() => set("interest", value)} className="h-4 w-4 accent-[rgb(var(--accent-rgb))]" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Chceš si rozpracovat víc? <Link href="/moje/koncept" className="text-accent underline underline-offset-4">Uložit koncept do účtu</Link>.
          </p>
        </section>
      )}

      {step === 6 && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">Poslední kontrola.</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Takto bude tvůj výtvor vypadat v katalogu. Kdykoli se můžeš vrátit a něco změnit.</p>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
            <div className="card overflow-hidden !rounded-2xl">
              <div className="img-frame relative aspect-[16/9]">
                {coverPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverPreview} alt="Náhled katalogové karty" className="h-full w-full object-cover" />
                ) : category ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={category.image.desktop} alt={category.image.alt} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-sm text-muted">Hlavní obrázek</div>
                )}
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                  {state.kind === "game" ? "Hra" : "Aplikace"}
                </span>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {category?.icon} {category?.shortName ?? "Kategorie"} · {tools.join(" + ") || "AI nástroj"}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold">{state.name || "Název výtvoru"}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{state.tagline || "Krátký popis"}</p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
                <div className="text-xs font-bold uppercase tracking-widest text-muted">Aplikace</div>
                <div className="mt-1 break-all text-muted">{state.appUrl || "—"}</div>
                <div className="mt-2 text-xs text-muted">Video: {youtube ? "připraveno" : "chybí"}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-bg/60 p-4">
                <div className="text-xs font-bold uppercase tracking-widest text-muted">Jak to funguje</div>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted">{state.howTo.trim() || "—"}</p>
              </div>
              <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4 text-xs leading-relaxed text-muted">
                Po odeslání se výtvor dostane do karantény a čeká na ruční
                kontrolu. Veřejné obrázky se zobrazí až po schválení.
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {[
              [rights, setRights, "Mám práva k publikovanému obsahu.", "rights"],
              [rules, setRules, "Souhlasím s pravidly platformy a moderací.", "rules"],
              [consent, setConsent, "Souhlasím se zpracováním údajů pro moderaci.", "consent"],
            ].map(([checked, setter, label, key]) => (
              <label key={key as string} className="flex cursor-pointer items-start gap-3 text-sm text-muted">
                <input type="checkbox" checked={Boolean(checked)} onChange={(event) => (setter as (value: boolean) => void)(event.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-[rgb(var(--accent-rgb))]" />
                <span>
                  {label as string}
                  {errors[key as string] && <span className="mt-1 block text-xs font-semibold text-rose-300">{errors[key as string]}</span>}
                </span>
              </label>
            ))}
          </div>

          <form ref={formRef} onSubmit={submit} className="mt-6">
            {!gateOpen && (
              <p className="mb-3 rounded-2xl border border-amber-300/40 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
                {gateReason ?? "Publikování je dočasně zavřené."}
              </p>
            )}
            {errors.gate && <p className="mb-3 text-xs font-semibold text-rose-300">{errors.gate}</p>}
            <button
              type="submit"
              disabled={!gateOpen || !user || status === "sending"}
              className="btn-primary w-full text-base disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "sending" ? "Odesílám ke schválení…" : "Odeslat ke schválení"}
            </button>
          </form>
        </section>
      )}

      {message && status === "error" && (
        <div role="alert" className="mt-4 rounded-2xl border border-rose-400/50 bg-rose-500/12 px-4 py-3 text-sm text-rose-100">
          {message}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => goTo(step - 1)} disabled={step === 1} className="btn-ghost text-sm disabled:invisible">
          ← Zpět
        </button>
        {step < 6 && step !== 2 && (
          <button type="button" onClick={next} className="btn-primary text-sm">
            Pokračovat →
          </button>
        )}
        {step === 2 && user && (
          <button type="button" onClick={() => goTo(3)} className="btn-primary text-sm">Pokračovat →</button>
        )}
        {step === 6 && (
          <span className="text-xs text-muted">Odesláním potvrzuješ správnost údajů.</span>
        )}
      </div>
    </div>
  );
}
