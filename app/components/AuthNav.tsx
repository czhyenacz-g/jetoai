"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type MeResponse = {
  configured: boolean;
  user: {
    uuid: string;
    email: string | null;
    profile: { display_name: string } | null;
  } | null;
};

export function AuthNav({ mobile = false }: { mobile?: boolean }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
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

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.reload();
    } finally {
      setBusy(false);
    }
  }

  if (!me) return null;
  if (!me.configured) return null;

  if (!me.user) {
    return (
      <Link
        href="/prihlaseni"
        className={mobile ? "rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-white/5" : "hidden rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:text-ink sm:block"}
      >
        Přihlásit
      </Link>
    );
  }

  const name = me.user.profile?.display_name ?? "Můj účet";

  if (mobile) {
    return (
      <div className="mt-3 rounded-xl border border-white/10 bg-surface px-3 py-3">
        <div className="text-sm font-semibold text-ink">{name}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href="/moje" className="chip !border-accent/40 !bg-accent/10 !text-ink">Moje výtvory</Link>
          <Link href="/moje/profil" className="chip">Profil</Link>
          <button type="button" onClick={logout} disabled={busy} className="chip">Odhlásit</button>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-1 sm:flex">
      <Link href="/moje" className="hidden max-w-[90px] truncate whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-muted hover:text-ink xl:block">
        {name}
      </Link>
      <Link href="/moje" className="rounded-lg px-2 py-2 text-sm font-semibold text-muted hover:text-ink xl:hidden">
        Moje
      </Link>
      <button type="button" onClick={logout} disabled={busy} className="whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold text-muted hover:text-ink">
        Odhlásit
      </button>
    </div>
  );
}
