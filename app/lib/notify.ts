import "server-only";

import { SITE_URL } from "@/app/config/site";

export type AdminNotification = {
  subject: string;
  text: string;
  replyTo?: string;
};

const DEFAULT_FROM = "JeToAI.cz <jetoai@gembl.cz>";
const DEFAULT_TO = "hynek@darbujan.com";

function adminUrl(): string {
  return (
    process.env.UCA_ADMIN_URL?.replace(/\/$/, "") ??
    "https://content-api.darbujan.com/admin"
  );
}

export function buildSubmissionNotification(input: {
  recordId: number;
  name: string;
  kind: string;
  category: string;
  authorName: string;
  authorEmail: string;
  appUrl: string;
  videoUrl: string;
  tags?: string[];
  remainingFree?: number;
}): AdminNotification {
  return {
    subject: `[JeToAI] Nový výtvor ke kontrole: ${input.name}`,
    replyTo: input.authorEmail,
    text: [
      "Nový výtvor čeká na kontrolu v UCA.",
      "",
      `Název: ${input.name}`,
      `Typ: ${input.kind === "game" ? "hra" : "aplikace"}`,
      `Kategorie: ${input.category}`,
      `Autor: ${input.authorName}`,
      `Kontakt: ${input.authorEmail}`,
      `Aplikace: ${input.appUrl}`,
      `Video: ${input.videoUrl}`,
      input.tags && input.tags.length > 0 ? `Štítky: ${input.tags.join(", ")}` : null,
      typeof input.remainingFree === "number"
        ? `Zbývající bezplatné publikace: ${input.remainingFree}`
        : null,
      "",
      `Záznam: ${adminUrl()} (ID ${input.recordId})`,
      "",
      "Po schválení se výtvor objeví v katalogu nejpozději do 60 sekund.",
      "JeToAI.cz",
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
  };
}

export function buildInterestNotification(input: {
  recordId: number;
  appName: string;
  appSlug: string;
  type: string;
  offer: string;
  contact: string;
  message: string;
}): AdminNotification {
  return {
    subject: `[JeToAI] Obchodní poptávka: ${input.appName}`,
    text: [
      "Přišla nová obchodní poptávka.",
      "",
      `Aplikace: ${input.appName} (${input.appSlug})`,
      `Typ zájmu: ${input.type}`,
      input.offer ? `Orientační nabídka: ${input.offer}` : null,
      `Kontakt: ${input.contact}`,
      "",
      "Zpráva:",
      input.message.slice(0, 1500),
      "",
      `Záznam: ${adminUrl()} (ID ${input.recordId})`,
      "Kontakt nepředávej autorovi bez souhlasu zájemce.",
      "JeToAI.cz",
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
  };
}

/**
 * Odešle interní notifikaci přes Resend. Nikdy neposílá nic uživatelům.
 * Pokud klíč chybí nebo Resend selže, vrátí false a zaloguje jen druh chyby.
 */
export function buildStatusNotification(input: {
  recordId: number;
  name: string;
  status: "approved" | "rejected";
}): AdminNotification {
  const approved = input.status === "approved";
  return {
    subject: approved
      ? `[JeToAI] Tvůj výtvor byl schválen: ${input.name}`
      : `[JeToAI] Výtvor potřebuje úpravu: ${input.name}`,
    text: [
      approved
        ? "Tvůj výtvor byl schválen a je v katalogu."
        : "Tvůj výtvor byl vrácen k úpravě.",
      "",
      `Název: ${input.name}`,
      approved
        ? `Podívej se na něj: ${SITE_URL}/moje`
        : `Uprav ho a odešli znovu: ${SITE_URL}/moje/${input.recordId}/upravit`,
      "",
      approved
        ? "Veřejná stránka se objeví v katalogu do několika sekund po nasazení."
        : "Po úpravě ho znovu odešli ke kontrole. Publikace se tím znovu zařadí do fronty.",
      "JeToAI.cz",
    ].join("\n"),
  };
}

/** Odešle e-mail přes Resend. Vrací false při chybě nebo chybějícím klíči. */
export async function sendEmail(input: {
  to: string | string[];
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.NOTIFY_EMAIL_FROM || DEFAULT_FROM;
  const recipients = (Array.isArray(input.to) ? input.to : [input.to])
    .map((value) => value.trim())
    .filter((value) => /^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(value))
    .slice(0, 5);

  if (recipients.length === 0) return false;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: input.subject,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error(`Notification failed: Resend HTTP ${response.status}`);
      return false;
    }
    return true;
  } catch {
    console.error("Notification failed: Resend unreachable");
    return false;
  }
}

export async function sendAdminNotification(
  notification: AdminNotification
): Promise<boolean> {
  return sendEmail({
    to: (process.env.NOTIFY_EMAIL_TO || DEFAULT_TO)
      .split(",")
      .map((value) => value.trim()),
    subject: notification.subject,
    text: notification.text,
    replyTo: notification.replyTo,
  });
}
