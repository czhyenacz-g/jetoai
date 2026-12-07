/**
 * Ověření Cloudflare Turnstile na serveru. Bez nakonfigurovaných klíčů
 * vrací `skipped`, aby se formulář dal používat v zaváděcím režimu.
 * Jakmile jsou klíče nastavené, je ověření povinné (fail closed).
 */
export async function verifyTurnstile(
  token: string,
  remoteIp?: string
): Promise<"ok" | "skipped" | "failed"> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "skipped";
  if (!token) return "failed";

  try {
    const body = new FormData();
    body.append("secret", secret);
    body.append("response", token);
    if (remoteIp) body.append("remoteip", remoteIp);

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body, signal: AbortSignal.timeout(8000) }
    );
    const payload = (await response.json()) as { success?: boolean };
    return payload.success ? "ok" : "failed";
  } catch {
    return "failed";
  }
}
