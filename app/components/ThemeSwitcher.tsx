"use client";

import { THEMES } from "@/app/config/site";
import { useTheme } from "./ThemeProvider";

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, auto, setTheme, enableAuto } = useTheme();

  return (
    <div
      className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur"
      role="group"
      aria-label="Barevné téma webu"
    >
      {THEMES.map((item) => {
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setTheme(item.id)}
            aria-pressed={active}
            title={`${item.label} – ${item.hint}`}
            className={`group relative grid h-7 w-7 place-items-center rounded-full transition-transform hover:scale-110 ${
              active ? "ring-2 ring-white/80 ring-offset-2 ring-offset-[color:var(--surface)]" : "opacity-70"
            }`}
          >
            <span
              className="block h-4 w-4 rounded-full"
              style={{
                background: `linear-gradient(135deg, ${item.swatch}, ${item.swatch}99)`,
                boxShadow: `0 0 12px ${item.swatch}`,
              }}
            />
            <span className="sr-only">{item.label}</span>
          </button>
        );
      })}
      {!compact && (
        <button
          type="button"
          onClick={enableAuto}
          aria-pressed={auto}
          title="Automatické střídání témat každých 30 sekund"
          className={`ml-0.5 grid h-7 w-7 place-items-center rounded-full border text-[11px] font-bold transition ${
            auto
              ? "border-accent/60 bg-accent/20 text-ink"
              : "border-white/10 bg-transparent text-muted hover:text-ink"
          }`}
        >
          ∞<span className="sr-only">Automatické střídání témat</span>
        </button>
      )}
    </div>
  );
}
