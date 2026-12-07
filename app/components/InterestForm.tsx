"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { INTEREST_TYPES, MARKETPLACE_COMMISSION_PERCENT } from "@/app/config/site";

export function InterestForm({
  appSlug,
  appName,
  turnstileSiteKey,
}: {
  appSlug: string;
  appName: string;
  turnstileSiteKey?: string;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!turnstileSiteKey) return;
    if (document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, [turnstileSiteKey]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setMessage("");
    setErrors({});
    const form = event.currentTarget;

    try {
      const response = await fetch("/api/interest", {
        method: "POST",
        body: new FormData(form),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        fields?: Record<string, string>;
      };
      if (!response.ok || !payload.ok) {
        setStatus("error");
        setMessage(payload.error ?? "Poptávku se nepodařilo odeslat.");
        if (payload.fields) setErrors(payload.fields);
        return;
      }
      setStatus("success");
      setMessage(payload.message ?? "Poptávku jsme přijali.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage("Spojení se nepodařilo. Zkus to znovu.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-lime-300/40 bg-lime-400/10 p-8 text-center">
        <div className="text-4xl" aria-hidden="true">🤝</div>
        <h2 className="mt-3 font-display text-2xl font-extrabold">Poptávka odeslána</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">{message}</p>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-muted">
          Kontakt ani nabídku nikomu nezveřejňujeme. Autor dostane jen informaci,
          že existuje vážný zájem, a další kroky domluvíme my.
        </p>
        <Link href={`/aplikace/${appSlug}`} className="btn-primary mt-6 text-sm">
          Zpět na aplikaci
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <input type="hidden" name="appSlug" value={appSlug} />
      <input type="hidden" name="appName" value={appName} />
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="interest-website">Nevyplňuj</label>
        <input id="interest-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {message && status === "error" && (
        <div role="alert" className="rounded-2xl border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {message}
        </div>
      )}

      <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm text-muted">
        <strong className="text-ink">{appName}</strong> · Poptávku předáme autorovi
        a budeme fungovat jako prostředník. Provize za úspěšné zprostředkování je{" "}
        {MARKETPLACE_COMMISSION_PERCENT} % a vždy se sjednává předem.
      </div>

      <div>
        <label htmlFor="type" className="mb-1.5 block text-sm font-semibold">Typ zájmu *</label>
        <select
          id="type"
          name="type"
          defaultValue=""
          className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent/60 focus:outline-none"
          required
        >
          <option value="">Vyber, o co máš zájem</option>
          {INTEREST_TYPES.map((type) => (
            <option key={type.slug} value={type.slug}>{type.label}</option>
          ))}
        </select>
        {errors.type && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.type}</p>}
      </div>

      <div>
        <label htmlFor="offer" className="mb-1.5 block text-sm font-semibold">Orientační nabídka</label>
        <input
          id="offer"
          name="offer"
          maxLength={60}
          placeholder="Např. 5 000 Kč nebo 200 EUR (nepovinné)"
          className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-semibold">Zpráva *</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={2000}
          placeholder="Co chceš získat, k čemu aplikaci použiješ a jak si představuješ další postup?"
          className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none"
          required
        />
        {errors.message && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.message}</p>}
      </div>

      <div>
        <label htmlFor="contact" className="mb-1.5 block text-sm font-semibold">Kontakt *</label>
        <input
          id="contact"
          name="contact"
          maxLength={190}
          placeholder="E-mail nebo telefon, na kterém tě zastihneme"
          className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/60 focus:outline-none"
          required
        />
        <p className="mt-1 text-xs text-muted">Kontakt se nikdy nezobrazí veřejně.</p>
        {errors.contact && <p className="mt-1 text-xs font-semibold text-rose-300">{errors.contact}</p>}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 flex-none accent-[rgb(var(--accent-rgb))]" />
        <span>
          Souhlasím se zpracováním poptávky a kontaktování ze strany JeToAI.cz.
          {errors.consent && <span className="mt-1 block text-xs font-semibold text-rose-300">{errors.consent}</span>}
        </span>
      </label>

      {turnstileSiteKey && <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="dark" />}

      <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60">
        {status === "sending" ? "Odesílám…" : "Odeslat poptávku"}
      </button>
      <p className="text-center text-xs leading-relaxed text-muted">
        Nejedná se o závaznou objednávku ani platbu. Ozveme se a domluvíme podmínky.
      </p>
    </form>
  );
}
