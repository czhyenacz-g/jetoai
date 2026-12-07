import { afterEach, describe, expect, it, vi } from "vitest";

const { authConfigured } = vi.hoisted(() => ({ authConfigured: { value: true } }));

vi.mock("@/app/lib/uca", () => ({
  isUcaConfigured: () => true,
}));

vi.mock("@/app/lib/auth", () => ({
  isAuthConfigured: () => authConfigured.value,
}));

import { getSubmissionGate } from "@/app/lib/submission-gate";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSubmissionGate", () => {
  it("je zavřený bez Turnstile klíčů", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SUBMISSIONS_OPEN", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    const gate = getSubmissionGate();
    expect(gate.open).toBe(false);
    if (!gate.open) expect(gate.reason).toContain("botům");
  });

  it("je otevřený, když jsou oba Turnstile klíče a účty", () => {
    authConfigured.value = true;
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site");
    expect(getSubmissionGate().open).toBe(true);
  });

  it("v produkci se neotevře bez auth i s Turnstile", () => {
    authConfigured.value = false;
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site");
    expect(getSubmissionGate().open).toBe(false);
    authConfigured.value = true;
  });

  it("explicitní false zavře i s klíči", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site");
    vi.stubEnv("SUBMISSIONS_OPEN", "false");
    expect(getSubmissionGate().open).toBe(false);
  });

  it("v produkci nepovolí obejít Turnstile přes SUBMISSIONS_OPEN=true", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SUBMISSIONS_OPEN", "true");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    expect(getSubmissionGate().open).toBe(false);
  });

  it("v developmentu umožní explicitní otevření pro testy", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("SUBMISSIONS_OPEN", "true");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    expect(getSubmissionGate().open).toBe(true);
  });

});
