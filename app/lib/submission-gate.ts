import "server-only";

import { isAuthConfigured } from "@/app/lib/auth";
import { isUcaConfigured } from "@/app/lib/uca";

export type SubmissionGate =
  | { open: true }
  | { open: false; reason: string };

/**
 * Veřejné nahrávání výtvorů je zapnuté jen tehdy, když je splněno vše:
 * - UCA je nakonfigurované (kam zapsat záznam a média),
 * - Turnstile je nakonfigurovaný na klientu i serveru,
 * - nikdo ho explicitně nevypnul.
 *
 * `SUBMISSIONS_OPEN=true` umí gate otevřít jen mimo produkci (lokální test).
 * V produkci bez Turnstile klíčů zůstává zavřeno — anonymní nahrávání bez
 * bot ochrany záměrně nepovolujeme.
 */
export function getSubmissionGate(): SubmissionGate {
  const forced = process.env.SUBMISSIONS_OPEN;
  if (forced === "false") {
    return { open: false, reason: "Přijímání výtvorů je dočasně pozastavené." };
  }

  if (!isUcaConfigured()) {
    return {
      open: false,
      reason: "Přijímání výtvorů se připravuje. Chybí úložiště obsahu.",
    };
  }

  const turnstileConfigured = Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY
  );

  if (process.env.NODE_ENV === "production" && !isAuthConfigured()) {
    return {
      open: false,
      reason:
        "Přijímání výtvorů se otevře po dokončení přihlášení tvůrců a ochrany proti botům.",
    };
  }

  if (turnstileConfigured) return { open: true };

  if (process.env.NODE_ENV !== "production" && forced === "true") {
    return { open: true };
  }

  return {
    open: false,
    reason:
      "Přijímání výtvorů je dočasně pozastavené, dokud nedokončíme ochranu proti botům.",
  };
}

export function isSubmissionGateOpen(): boolean {
  return getSubmissionGate().open;
}
