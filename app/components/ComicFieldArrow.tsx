"use client";

import { useEffect, useState } from "react";

function countLabel(value: number): string {
  if (value === 1) return "1 znak";
  if (value >= 2 && value <= 4) return `${value} znaky`;
  return `${value} znaků`;
}

type ArrowPosition = {
  left: number;
  top: number;
  rotation: number;
  label: string;
  remaining: number;
  tag: string;
  control: boolean;
};

/**
 * Velká komiksová neonová šipka ukazuje na první povinné textové pole
 * nebo select, které ještě nemá potřebnou hodnotu. Po doplnění se posune dál.
 * Je čistě vizuální; validační pravidla zůstávají na formuláři a serveru.
 */
export function ComicFieldArrow({
  refreshKey,
  scopeSelector = "[data-comic-form]",
}: {
  refreshKey?: string | number;
  scopeSelector?: string;
}) {
  const [position, setPosition] = useState<ArrowPosition | null>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scope = document.querySelector<HTMLElement>(scopeSelector);
        if (!scope) {
          setPosition(null);
          return;
        }

        const fields = Array.from(
          scope.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
            "[data-required-text][data-min-length], [data-required-control]"
          )
        );
        const target = fields.find((field) => {
          if (field.disabled || field.offsetParent === null) return false;
          const style = window.getComputedStyle(field);
          if (style.display === "none" || style.visibility === "hidden") return false;
          if (field.hasAttribute("data-required-control")) return field.value.trim().length === 0;
          const min = Number(field.dataset.minLength ?? 0);
          return field.value.trim().length < min;
        });

        fields.forEach((field) => field.removeAttribute("data-comic-target"));
        if (!target) {
          setPosition(null);
          return;
        }
        target.setAttribute("data-comic-target", "true");

        const rect = target.getBoundingClientRect();
        const isControl = target.hasAttribute("data-required-control");
        const min = Number(target.dataset.minLength ?? 0);
        const label = target.dataset.label ?? "povinné pole";
        const remaining = isControl ? 0 : Math.max(0, min - target.value.trim().length);
        const width = 154;
        const height = 112;
        const left = Math.min(
          Math.max(rect.left + rect.width / 2 - width / 2, 8),
          window.innerWidth - width - 8
        );
        let top = rect.top - height - 8;
        let rotation = 0;

        if (rect.bottom < 0) {
          // Pole je nad viewportem — šipka u horního okraje ukazuje nahoru.
          top = 12;
          rotation = 180;
        } else if (rect.top > window.innerHeight) {
          // Pole je pod viewportem — šipka u spodního okraje ukazuje dolů.
          top = window.innerHeight - height - 12;
          rotation = 0;
        } else if (top < 8) {
          top = Math.min(rect.bottom + 10, window.innerHeight - height - 8);
          rotation = 180;
        }

        setPosition({
          left,
          top,
          rotation,
          label,
          remaining,
          tag: isControl ? `VYBER · ${label.toUpperCase()}` : `DOPLŇ · ${countLabel(remaining)}`,
          control: isControl,
        });
      });
    };

    update();
    const scope = document.querySelector<HTMLElement>(scopeSelector);
    scope?.addEventListener("input", update, true);
    scope?.addEventListener("change", update, true);
    scope?.addEventListener("focusin", update, true);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      scope?.removeEventListener("input", update, true);
      scope?.removeEventListener("change", update, true);
      scope?.removeEventListener("focusin", update, true);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.querySelectorAll("[data-comic-target]").forEach((field) => field.removeAttribute("data-comic-target"));
    };
  }, [refreshKey, scopeSelector]);

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {position
          ? position.control
            ? `Vyber hodnotu v poli ${position.label}.`
            : `Doplň ještě ${countLabel(position.remaining)} do pole ${position.label}.`
          : ""}
      </span>
      {position && (
        <div
          aria-hidden="true"
          className="comic-field-arrow"
          style={{ left: position.left, top: position.top }}
        >
          <div style={{ transform: `rotate(${position.rotation}deg)` }}>
            <div className="comic-arrow-tag">{position.tag}</div>
            <div className="comic-arrow-bob">
              <svg width="154" height="112" viewBox="0 0 154 112" fill="none">
                <defs>
                  <linearGradient id="comic-arrow-gradient" x1="20" y1="8" x2="136" y2="104" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ff4dff" />
                    <stop offset="0.52" stopColor="#b15cff" />
                    <stop offset="1" stopColor="#22d3ee" />
                  </linearGradient>
                  <filter id="comic-arrow-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <g filter="url(#comic-arrow-glow)">
                  <path
                    d="M59 5H95V49H130L77 104L24 49H59V5Z"
                    fill="#08050f"
                    stroke="#08050f"
                    strokeWidth="18"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M59 5H95V49H130L77 104L24 49H59V5Z"
                    fill="url(#comic-arrow-gradient)"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <path d="M66 15H88V59H110L77 91L44 59H66V15Z" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinejoin="round" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
