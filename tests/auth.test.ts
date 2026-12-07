import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildGoogleAuthUrl,
  createOAuthAttempt,
  googleRedirectUri,
  safeReturnTo,
  verifyOAuthState,
} from "@/app/lib/auth";
import { publicationUserKeyFromIdentity } from "@/app/lib/publication-limits";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Google OAuth helpers", () => {
  it("povolí jen interní returnTo", () => {
    expect(safeReturnTo("/moje/5")).toBe("/moje/5");
    expect(safeReturnTo("https://evil.example")).toBe("/moje");
    expect(safeReturnTo("//evil.example")).toBe("/moje");
    expect(safeReturnTo(null)).toBe("/moje");
  });

  it("sestaví Google URL se state a PKCE", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id");
    vi.stubEnv("SESSION_SECRET", "a".repeat(48));
    const attempt = createOAuthAttempt("/moje");
    expect(attempt).not.toBeNull();
    expect(attempt?.path).toContain("accounts.google.com/o/oauth2/v2/auth");
    expect(attempt?.path).toContain("code_challenge_method=S256");
    expect(attempt?.path).toContain(encodeURIComponent(googleRedirectUri()));
    expect(attempt?.cookie).toContain(".");
    expect(attempt?.challenge).not.toBe(attempt?.verifier);
  });

  it("odmítne OAuth bez session secretu", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id");
    vi.stubEnv("SESSION_SECRET", "");
    expect(createOAuthAttempt("/moje")).toBeNull();
  });

  it("ověří state a expiraci", () => {
    const attempt = {
      state: "state",
      verifier: "verifier",
      returnTo: "/moje",
      exp: Date.now() + 1000,
    };
    expect(verifyOAuthState(attempt, "state")).toBe(true);
    expect(verifyOAuthState(attempt, "other")).toBe(false);
    expect(verifyOAuthState({ ...attempt, exp: Date.now() - 1 }, "state")).toBe(false);
    expect(verifyOAuthState(null, "state")).toBe(false);
  });

  it("používá přesný redirect URI", () => {
    expect(googleRedirectUri()).toMatch(/^https:\/\/.+\/api\/auth\/google\/callback$/);
  });

  it("vytvoří stabilní identity klíč pro publikace", () => {
    const key = publicationUserKeyFromIdentity("identity-uuid");
    expect(key).toBe("identity:identity-uuid");
    expect(key).not.toContain("@");
  });
});
