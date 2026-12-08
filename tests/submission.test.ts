import { describe, expect, it } from "vitest";
import {
  isEmail,
  isSafePublicUrl,
  isValidSlug,
  parseTags,
  slugify,
  validateInterest,
  validateSubmission,
  type SubmissionPayload,
} from "@/app/lib/submission";

function payload(overrides: Partial<SubmissionPayload> = {}): SubmissionPayload {
  return {
    kind: "app",
    name: "Pavouk turnaje",
    tagline: "Vygeneruj pavouka pro 2–32 hráčů a klikáním posouvej vítěze.",
    description:
      "Pavouk turnaje je nástroj pro školní turnaje a firemní soutěže. Vložíš jména a aplikace sestaví pavouka včetně volných losů.",
    howTo: "Zadej jména hráčů.\nKlikni na Sestavit pavouka.\nKlikáním označ vítěze.",
    category: "kancelar",
    aiTools: ["claude", "chatgpt"],
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    appUrl: "https://example.com/aplikace",
    interest: "mozna",
    authorName: "Test Tvůrce",
    authorEmail: "test@example.com",
    authorHandle: "test-tvurce",
    authorBio: "Tvořím malé nástroje.",
    tags: "turnaj, škola",
    rights: true,
    rules: true,
    consent: true,
    website: "",
    ...overrides,
  };
}

describe("validateSubmission", () => {
  it("přijme platný payload a vyčistí hodnoty", () => {
    const result = validateSubmission(payload({ name: "  Pavouk turnaje  " }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe("Pavouk turnaje");
      expect(result.value.authorEmail).toBe("test@example.com");
      expect(result.value.aiTools).toEqual(["claude", "chatgpt"]);
    }
  });

  it("odmítne krátký popis a neplatný e-mail", () => {
    const result = validateSubmission(payload({ tagline: "Krátké", authorEmail: "neni-email" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.tagline).toBeTruthy();
      expect(result.errors.authorEmail).toBeTruthy();
    }
  });

  it("odmítne neplatné AI nástroje a kategorii", () => {
    const result = validateSubmission(
      payload({ aiTools: ["neexistuje"], category: "nesmysl" })
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.aiTools).toBeTruthy();
      expect(result.errors.category).toBeTruthy();
    }
  });

  it("odmítne HTTP, localhost a privátní adresy", () => {
    for (const appUrl of [
      "http://example.com",
      "https://localhost/a",
      "https://127.0.0.1/a",
      "https://10.0.0.5/a",
      "https://192.168.1.5/a",
      "https://172.16.0.5/a",
      "https://user:pass@example.com/a",
    ]) {
      const result = validateSubmission(payload({ appUrl }));
      expect(result.ok, appUrl).toBe(false);
    }
  });

  it("povolí HTML bez appUrl a odmítne neplatný playKind", () => {
    const html = validateSubmission(payload({ playKind: "html", appUrl: "" }));
    expect(html.ok).toBe(true);
    const bad = validateSubmission(payload({ playKind: "pdf" }));
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.playKind).toBeTruthy();
  });

  it("povolí publikaci bez YouTube videa", () => {
    const result = validateSubmission(payload({ videoUrl: "" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.videoUrl).toBe("");
  });

  it("odmítne odkazy, které nejsou YouTube", () => {
    const result = validateSubmission(payload({ videoUrl: "https://vimeo.com/123" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.videoUrl).toBeTruthy();
  });

  it("vyžaduje potvrzení práv, pravidel a souhlasu", () => {
    const result = validateSubmission(
      payload({ rights: false, rules: false, consent: false })
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.rights).toBeTruthy();
      expect(result.errors.rules).toBeTruthy();
      expect(result.errors.consent).toBeTruthy();
    }
  });

  it("odmítne vyplněný honeypot", () => {
    const result = validateSubmission(payload({ website: "https://spam.example" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.website).toBeTruthy();
  });
});

describe("pomocné validátory", () => {
  it("slugify zvládne diakritiku", () => {
    expect(slugify("Příliš žluťoučký kůň")).toBe("prilis-zlutoucky-kun");
    expect(isValidSlug("pavouk-turnaje")).toBe(true);
    expect(isValidSlug("-pavouk-")).toBe(false);
  });

  it("pozná e-mail", () => {
    expect(isEmail("a@b.cz")).toBe(true);
    expect(isEmail("a@b")).toBe(false);
    expect(isEmail("a b@c.cz")).toBe(false);
  });

  it("bezpečná URL vyžaduje https", () => {
    expect(isSafePublicUrl("https://example.com/a")).toBe(true);
    expect(isSafePublicUrl("http://example.com/a")).toBe(false);
    expect(isSafePublicUrl("https://example.com/a?x=1")).toBe(true);
  });

  it("štítky očistí a omezí", () => {
    expect(parseTags("Turnaj, škola;  turnaj  ")).toEqual(["turnaj", "škola"]);
    expect(parseTags("a, b, c, d, e, f, g, h, i, j").length).toBeLessThanOrEqual(8);
  });
});

describe("validateInterest", () => {
  it("přijme platnou poptávku", () => {
    const result = validateInterest({
      appSlug: "pavouk-turnaje",
      appName: "Pavouk turnaje",
      type: "licence",
      offer: "5 000 Kč",
      message: "Mám zájem o licenci pro firemní použití v rámci interních turnajů.",
      contact: "zajemce@example.com",
      consent: true,
      website: "",
    });
    expect(result.ok).toBe(true);
  });

  it("odmítne krátkou zprávu bez souhlasu", () => {
    const result = validateInterest({
      appSlug: "pavouk-turnaje",
      appName: "Pavouk turnaje",
      type: "licence",
      offer: "",
      message: "Chci",
      contact: "x",
      consent: false,
      website: "",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.message).toBeTruthy();
      expect(result.errors.contact).toBeTruthy();
      expect(result.errors.consent).toBeTruthy();
    }
  });
});
