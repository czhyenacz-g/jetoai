"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS, SITE_NAME } from "@/app/config/site";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { AuthNav } from "./AuthNav";

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE_NAME} – domů`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent2 to-accent text-lg shadow-glow-sm transition-transform group-hover:scale-105">
        🤖
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
        JeTo<span className="text-gradient">AI</span>
        <span className="text-muted">.cz</span>
      </span>
      <span className="hidden whitespace-nowrap rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-accent 2xl:inline">
        katalog
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-bg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Logo />

        <nav className="ml-2 hidden items-center gap-0.5 lg:flex" aria-label="Hlavní navigace">
          {NAV_LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-accent/15 text-ink"
                    : "text-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/aplikace"
            className="hidden h-9 w-9 place-items-center rounded-full border border-white/10 text-muted transition hover:border-accent/50 hover:text-ink sm:grid"
            aria-label="Hledat v katalogu"
            title="Hledat v katalogu"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>
          <AuthNav />
          <div className="hidden md:block">
            <ThemeSwitcher />
          </div>
          <Link href="/pridat" className="btn-primary hidden whitespace-nowrap !px-4 !py-2 text-sm sm:inline-flex">
            <span aria-hidden="true">＋</span> Přidat výtvor
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-ink lg:hidden"
          >
            <span className="sr-only">{open ? "Zavřít menu" : "Otevřít menu"}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {open ? (
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-white/10 bg-bg px-4 pb-10 pt-4 lg:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobilní navigace">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/pridat"
              className="btn-primary mt-3 w-full text-base"
            >
              ＋ Přidat svůj výtvor
            </Link>
            <AuthNav mobile />
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-surface px-3 py-2.5">
              <span className="text-sm text-muted">Barevné téma</span>
              <ThemeSwitcher compact />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
