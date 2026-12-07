import "server-only";

import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FEATURES, SITE_URL } from "@/app/config/site";
import { getMe, isUcaConfigured, type UcaIdentity } from "@/app/lib/uca";

export const SESSION_COOKIE = "jetoai_session";
export const OAUTH_COOKIE = "jetoai_oauth";
const SESSION_DAYS = 30;
const OAUTH_MINUTES = 10;

type SessionPayload = { sub: string; exp: number };
type OAuthPayload = { state: string; verifier: string; returnTo: string; exp: number };

function secret(): string | null {
  const value = process.env.SESSION_SECRET ?? "";
  return value.length >= 32 ? value : null;
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

function sign(data: string, key: string): string {
  return createHmac("sha256", key).update(data).digest("base64url");
}

function encode(payload: object): string | null {
  const key = secret();
  if (!key) return null;
  const data = base64url(JSON.stringify(payload));
  return `${data}.${sign(data, key)}`;
}

function decode<T>(value: string | undefined): T | null {
  const key = secret();
  if (!key || !value) return null;
  const [data, signature] = value.split(".");
  if (!data || !signature) return null;

  const expected = sign(data, key);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T & {
      exp?: number;
    };
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isGoogleConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      secret() &&
      isUcaConfigured()
  );
}

/** Účty jsou zapnuté jen když je feature flag i reálná konfigurace. */
export function isAuthConfigured(): boolean {
  return FEATURES.accounts && isGoogleConfigured();
}

export function googleRedirectUri(): string {
  return `${SITE_URL.replace(/\/$/, "")}/api/auth/google/callback`;
}

export function buildGoogleAuthUrl(input: {
  state: string;
  codeChallenge: string;
}): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state: input.state,
    code_challenge: input.codeChallenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function createOAuthAttempt(returnTo: string): {
  state: string;
  verifier: string;
  challenge: string;
  cookie: string;
  path: string;
} | null {
  const key = secret();
  if (!key) return null;

  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHashBase64Url(verifier);
  const payload: OAuthPayload = {
    state,
    verifier,
    returnTo: safeReturnTo(returnTo),
    exp: Date.now() + OAUTH_MINUTES * 60 * 1000,
  };
  const cookie = encode(payload);
  if (!cookie) return null;

  return {
    state,
    verifier,
    challenge,
    cookie,
    path: buildGoogleAuthUrl({ state, codeChallenge: challenge }),
  };
}

function createHashBase64Url(value: string): string {
  return createHash("sha256").update(value).digest("base64url");
}

export async function readOAuthAttempt(): Promise<OAuthPayload | null> {
  return decode<OAuthPayload>((await cookies()).get(OAUTH_COOKIE)?.value);
}

export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/moje";
  return value.slice(0, 300);
}

export async function setSession(identityUuid: string): Promise<void> {
  const cookie = encode({
    sub: identityUuid,
    exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  } satisfies SessionPayload);

  if (!cookie) throw new Error("SESSION_SECRET není nakonfigurovaný.");

  (await cookies()).set(SESSION_COOKIE, cookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function sessionIdentityUuid(): Promise<string | null> {
  const payload = decode<SessionPayload>((await cookies()).get(SESSION_COOKIE)?.value);
  return payload?.sub ?? null;
}

export type CurrentUser = UcaIdentity;

export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isAuthConfigured()) return null;
  const identityUuid = await sessionIdentityUuid();
  if (!identityUuid) return null;

  try {
    return await getMe(identityUuid);
  } catch {
    return null;
  }
}

export async function requireUser(returnTo = "/moje"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/prihlaseni?returnTo=${encodeURIComponent(safeReturnTo(returnTo))}`);
  }
  return user;
}

export async function setOAuthCookie(value: string): Promise<void> {
  (await cookies()).set(OAUTH_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: OAUTH_MINUTES * 60,
  });
}

export async function clearOAuthCookie(): Promise<void> {
  (await cookies()).set(OAUTH_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 0,
  });
}

export function verifyOAuthState(attempt: OAuthPayload | null, state: string): boolean {
  return Boolean(attempt && attempt.state === state && attempt.exp > Date.now());
}
