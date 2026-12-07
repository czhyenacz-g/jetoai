"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME,
  THEMES,
  THEME_ROTATION_MS,
  type ThemeId,
} from "@/app/config/site";

type ThemeContextValue = {
  theme: ThemeId;
  auto: boolean;
  setTheme: (theme: ThemeId) => void;
  enableAuto: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const VALID = new Set<string>(THEMES.map((theme) => theme.id));

function isThemeId(value: string | null | undefined): value is ThemeId {
  return Boolean(value && VALID.has(value));
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem("jetoai-theme");
    } catch {
      stored = null;
    }
    if (isThemeId(stored)) {
      setThemeState(stored);
      document.documentElement.dataset.theme = stored;
    } else {
      document.documentElement.dataset.theme = DEFAULT_THEME;
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("jetoai-theme", theme);
    } catch {
      /* Soukromý režim bez úložiště — téma prostě vydrží jen tuto stránku. */
    }
  }, [theme]);

  useEffect(() => {
    if (!auto) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const timer = window.setInterval(() => {
      setThemeState((current) => {
        const index = THEMES.findIndex((item) => item.id === current);
        return THEMES[(index + 1) % THEMES.length].id;
      });
    }, THEME_ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [auto]);

  const setTheme = useCallback((next: ThemeId) => {
    setAuto(false);
    setThemeState(next);
  }, []);

  const enableAuto = useCallback(() => {
    setAuto(true);
  }, []);

  const value = useMemo(
    () => ({ theme, auto, setTheme, enableAuto }),
    [theme, auto, setTheme, enableAuto]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: DEFAULT_THEME,
      auto: true,
      setTheme: () => undefined,
      enableAuto: () => undefined,
    };
  }
  return context;
}
