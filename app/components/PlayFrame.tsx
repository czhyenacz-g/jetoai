"use client";

import { useCallback, useRef, useState } from "react";

export function PlayFrame({
  src,
  name,
  sandboxSameOrigin = false,
  allowFullscreen = true,
  note,
}: {
  src: string;
  name: string;
  /** U externích aplikací je potřeba allow-same-origin pro jejich vlastní běh. */
  sandboxSameOrigin?: boolean;
  allowFullscreen?: boolean;
  note?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [nonce, setNonce] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const sandbox = sandboxSameOrigin
    ? "allow-scripts allow-same-origin allow-forms"
    : "allow-scripts";

  const start = useCallback(() => setLoaded(true), []);

  const fullscreen = useCallback(() => {
    const element = wrapperRef.current;
    if (!element) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void element.requestFullscreen?.();
    }
  }, []);

  return (
    <div>
      <div
        ref={wrapperRef}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-black"
      >
        {!loaded ? (
          <div className="relative flex aspect-video w-full flex-col items-center justify-center gap-4 bg-[radial-gradient(700px_300px_at_50%_10%,rgb(var(--accent-rgb)/0.22),transparent_70%),var(--surface)] px-6 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-accent/40 bg-accent/15 text-3xl shadow-glow-sm" aria-hidden="true">
              ▶
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-ink">{name}</h3>
              <p className="mt-1 max-w-md text-sm text-muted">
                Aplikace se nespustí sama. Klikni níže a otevře se v bezpečném
                izolovaném rámu.
              </p>
            </div>
            <button type="button" onClick={start} className="btn-primary text-base">
              Spustit aplikaci
            </button>
            {note && <p className="max-w-md text-xs leading-relaxed text-muted">{note}</p>}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-surface px-3 py-2">
              <span className="truncate text-xs font-semibold text-muted">
                {name} · izolované spuštění
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setNonce((value) => value + 1)}
                  className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink"
                >
                  Restart
                </button>
                {allowFullscreen && (
                  <button
                    type="button"
                    onClick={fullscreen}
                    className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink"
                  >
                    Celá obrazovka
                  </button>
                )}
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink"
                >
                  Nová karta
                </a>
              </div>
            </div>
            <iframe
              key={nonce}
              src={src}
              title={name}
              sandbox={sandbox}
              allow="fullscreen"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-[62vh] max-h-[760px] min-h-[420px] w-full bg-black"
            />
          </>
        )}
      </div>
      {loaded && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Aplikace běží v sandboxu bez přístupu k účtům a datům JeToAI.cz.
          Pokud ji otevřeš v nové kartě, platí stejná izolace.
        </p>
      )}
    </div>
  );
}
