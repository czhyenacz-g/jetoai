import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

describe("bezpečnostní hlavičky", () => {
  it("izoluje /apps sandboxem bez same-origin", async () => {
    const rules = await nextConfig.headers?.();
    const apps = rules?.find((rule) => rule.source === "/apps/:path*");
    expect(apps).toBeTruthy();
    const csp = apps?.headers.find((header) => header.key === "Content-Security-Policy")?.value;
    expect(csp).toContain("sandbox allow-scripts");
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain("form-action 'none'");
    expect(csp).not.toContain("allow-same-origin");
    const robots = apps?.headers.find((header) => header.key === "X-Robots-Tag")?.value;
    expect(robots).toContain("noindex");
  });

  it("má globální permissions policy a nosniff", async () => {
    const rules = await nextConfig.headers?.();
    const global = rules?.find((rule) => rule.source === "/:path*");
    expect(global).toBeTruthy();
    const permissions = global?.headers.find((header) => header.key === "Permissions-Policy")?.value;
    expect(permissions).toContain("camera=()");
    expect(permissions).toContain("microphone=()");
    expect(permissions).toContain("geolocation=()");
    const nosniff = global?.headers.find((header) => header.key === "X-Content-Type-Options")?.value;
    expect(nosniff).toBe("nosniff");
  });
});
