import { NextRequest, NextResponse } from "next/server";
import {
  clearOAuthCookie,
  googleRedirectUri,
  isAuthConfigured,
  readOAuthAttempt,
  setSession,
  verifyOAuthState,
} from "@/app/lib/auth";
import { upsertIdentity, UcaError } from "@/app/lib/uca";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleUserInfo = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
};

function fail(request: NextRequest) {
  return NextResponse.redirect(new URL("/prihlaseni?stav=chyba", request.url));
}

export async function GET(request: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.redirect(new URL("/prihlaseni?stav=nepripraveno", request.url));
  }

  const state = request.nextUrl.searchParams.get("state") ?? "";
  const code = request.nextUrl.searchParams.get("code") ?? "";
  const attempt = await readOAuthAttempt();

  if (!code || !verifyOAuthState(attempt, state) || !attempt) {
    await clearOAuthCookie();
    return fail(request);
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        code,
        code_verifier: attempt.verifier,
        grant_type: "authorization_code",
        redirect_uri: googleRedirectUri(),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const tokens = (await tokenResponse.json()) as GoogleTokenResponse;
    if (!tokenResponse.ok || !tokens.access_token) {
      throw new Error("Google token exchange failed");
    }

    const userResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      signal: AbortSignal.timeout(10_000),
    });
    const profile = (await userResponse.json()) as GoogleUserInfo;

    if (
      !userResponse.ok ||
      !profile.sub ||
      !profile.email ||
      profile.email_verified !== true
    ) {
      throw new Error("Google userinfo is not verified");
    }

    const identity = await upsertIdentity({
      provider: "google",
      providerUserId: profile.sub,
      email: profile.email,
      emailVerified: true,
      displayName: profile.name ?? null,
    });

    await setSession(identity.uuid);
    await clearOAuthCookie();

    return NextResponse.redirect(new URL(attempt.returnTo, request.url));
  } catch (error) {
    console.error(
      "Google OAuth callback failed",
      error instanceof UcaError ? `UCA ${error.status}` : error instanceof Error ? error.name : "unknown"
    );
    await clearOAuthCookie();
    return fail(request);
  }
}
