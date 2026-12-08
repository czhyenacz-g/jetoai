"use client";

import Link from "next/link";
import { useState } from "react";

export type PlayMode = "external" | "html";

type Props = {
  htmlEnabled: boolean;
  defaultMode: PlayMode;
  appUrl: string;
  hasHtml: boolean;
};

export function HtmlPlayFields({ htmlEnabled, defaultMode, appUrl, hasHtml }: Props) {
  const [mode, setMode] = useState<PlayMode>(htmlEnabled ? defaultMode : "external");

  return (
    <fieldset className="rounded-2xl border border-white/10 bg-bg/60 p-4">
      <legend className="px-1 text-sm font-semibold text-ink">Jak se má výtvor spustit?</legend>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Vyber, jestli má hra běžet z vlastního HTML souboru v bezpečném sandboxu,
        nebo z veřejné adresy na internetu.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {htmlEnabled && (
          <label className={`cursor-pointer rounded-2xl border p-4 transition ${mode === "html" ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"}`}>
            <input
              type="radio"
              name="playMode"
              value="html"
              checked={mode === "html"}
              onChange={() => setMode("html")}
              className="sr-only"
            />
            <span className="text-xl" aria-hidden="true">📄</span>
            <span className="mt-1.5 block text-sm font-semibold text-ink">Vlastní HTML hra</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted">
              Jeden samostatný soubor. Spustí se v izolovaném sandboxu.
            </span>
            <span className="mt-2 inline-block rounded-full border border-lime-300/40 bg-lime-400/10 px-2 py-0.5 text-[10px] font-bold text-lime-200">
              Připraveno
            </span>
          </label>
        )}

        <label className={`cursor-pointer rounded-2xl border p-4 transition ${mode === "external" ? "border-accent/60 bg-accent/10" : "border-white/10 bg-bg/60 hover:border-white/25"}`}>
          <input
            type="radio"
            name="playMode"
            value="external"
            checked={mode === "external"}
            onChange={() => setMode("external")}
            className="sr-only"
          />
          <span className="text-xl" aria-hidden="true">🌐</span>
          <span className="mt-1.5 block text-sm font-semibold text-ink">Externí adresa</span>
          <span className="mt-1 block text-xs leading-relaxed text-muted">
            Hra už běží na vlastní veřejné https:// adrese.
          </span>
          <span className="mt-2 inline-block rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-muted">
            Odkaz
          </span>
        </label>
      </div>

      {mode === "html" ? (
        <div className="mt-4 rounded-xl border border-white/10 bg-bg p-3.5">
          <label htmlFor="htmlFile" className="mb-1.5 block text-sm font-semibold text-ink">
            HTML soubor hry {hasHtml ? "(nová verze)" : "*"}
          </label>
          <input
            id="htmlFile"
            name="htmlFile"
            type="file"
            accept=".html,text/html"
            className="block w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-bg px-3 py-3 text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
          />
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {hasHtml
              ? "Aktuální HTML soubor je uložený. Bez výběru nového souboru zůstane beze změny."
              : "HTML soubor zatím není nahraný. Vyber ho před odesláním ke kontrole."}
            {" "}Max. 1 MB, UTF-8, bez externích knihoven, API a síťových
            požadavků. Nová verze se zveřejní až po schválení.
          </p>
          <p className="mt-2 text-xs">
            <Link href="/navody/exportovat-html" className="text-accent underline underline-offset-4">
              Jak exportovat HTML hru
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor="appUrl" className="mb-1.5 block text-sm font-semibold">
            Veřejná adresa aplikace
          </label>
          <input
            id="appUrl"
            name="appUrl"
            type="url"
            defaultValue={appUrl}
            placeholder="https://moje-aplikace.example.com"
            className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink"
          />
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Musí začínat https:// a fungovat bez přihlášení.
          </p>
        </div>
      )}
    </fieldset>
  );
}
