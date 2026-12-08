"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type MeResponse = {
  configured: boolean;
  user: {
    uuid: string;
    profile: { display_name: string; is_public: boolean } | null;
  } | null;
};

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "Můj účet";
}

export function AuthNav({ mobile = false }: { mobile?: boolean }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: MeResponse | null) => {
        if (!cancelled) setMe(payload);
      })
      .catch(() => {
        if (!cancelled) setMe({ configured: false, user: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/";
    } finally {
      setBusy(false);
    }
  }

  const user = me?.user ?? null;
  const name = user?.profile?.display_name ?? "Můj účet";

  if (mobile) {
    if (!me) {
      return <div className="mt-3 rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-muted">Načítám účet…</div>;
    }

    if (me.configured && user) {
      return (
        <div className="mt-3 rounded-2xl border border-white/10 bg-surface px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-accent2 to-accent font-display text-sm font-extrabold text-black">
              {initials(name)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-ink">{name}</div>
              <div className="text-xs text-muted">
                {user.profile?.is_public ? "Veřejný profil" : "Profil je zatím neveřejný"}
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-1">
            <Link href="/moje" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-white/5">
              Moje výtvory
            </Link>
            <Link href="/moje/profil" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-white/5">
              Můj profil
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={busy}
              className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-200 hover:bg-rose-400/10 disabled:opacity-60"
            >
              Odhlásit se
            </button>
          </div>
        </div>
      );
    }

    return (
      <Link href="/prihlaseni" className="mt-3 flex items-center justify-center rounded-xl border border-accent/40 bg-accent/10 px-3 py-3 text-sm font-bold text-ink">
        Přihlásit se
      </Link>
    );
  }

  if (!me) {
    return <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-surface text-xs text-muted" aria-hidden="true">…</span>;
  }

  if (!user) {
    return (
      <Link
        href="/prihlaseni"
        className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-muted transition hover:border-accent/50 hover:text-ink sm:flex sm:h-auto sm:w-auto sm:gap-2 sm:whitespace-nowrap sm:rounded-lg sm:px-2.5 sm:py-2 sm:text-sm sm:font-semibold"
        aria-label="Přihlásit se"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
          <path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">Přihlásit se</span>
      </Link>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="user-menu"
        className="flex items-center gap-2 rounded-full border border-white/10 bg-surface/80 p-1 pr-1 transition hover:border-accent/50 sm:pr-2.5"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-accent2 to-accent font-display text-[11px] font-extrabold text-black">
          {initials(name)}
        </span>
        <span className="hidden max-w-[100px] truncate text-sm font-semibold text-ink sm:inline">
          {firstName(name)}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`hidden text-muted transition sm:block ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div id="user-menu" role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-surface p-2 shadow-2xl">
          <div className="border-b border-white/10 px-3 pb-3 pt-2">
            <div className="truncate text-sm font-bold text-ink">{name}</div>
            <div className="mt-0.5 text-xs text-muted">
              {user.profile?.is_public ? "Veřejný profil" : "Profil je zatím neveřejný"}
            </div>
          </div>
          <div className="mt-2 grid">
            <Link href="/moje" role="menuitem" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-white/5">
              Moje výtvory
            </Link>
            <Link href="/moje/profil" role="menuitem" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-white/5">
              Můj profil
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              disabled={busy}
              className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-200 hover:bg-rose-400/10 disabled:opacity-60"
            >
              Odhlásit se
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
