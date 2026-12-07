import { describe, expect, it } from "vitest";
import {
  buildInterestNotification,
  buildSubmissionNotification,
} from "@/app/lib/notify";

describe("notifikační e-maily", () => {
  it("nový příspěvek obsahuje moderaci a kontakt", () => {
    const mail = buildSubmissionNotification({
      recordId: 42,
      name: "Pavouk turnaje",
      kind: "app",
      category: "kancelar",
      authorName: "Test",
      authorEmail: "test@example.com",
      appUrl: "https://example.com/app",
      videoUrl: "https://youtu.be/dQw4w9WgXcQ",
      tags: ["turnaj"],
      remainingFree: 2,
    });
    expect(mail.subject).toContain("Pavouk turnaje");
    expect(mail.text).toContain("test@example.com");
    expect(mail.text).toContain("Zbývající bezplatné publikace: 2");
    expect(mail.text).toContain("ID 42");
    expect(mail.replyTo).toBe("test@example.com");
  });

  it("poptávka obsahuje typ, nabídku a kontakt", () => {
    const mail = buildInterestNotification({
      recordId: 7,
      appName: "Snake Neon",
      appSlug: "snake-neon",
      type: "licence",
      offer: "100 EUR",
      contact: "zajemce@example.com",
      message: "Mám zájem o licenci.",
    });
    expect(mail.subject).toContain("Snake Neon");
    expect(mail.text).toContain("licence");
    expect(mail.text).toContain("100 EUR");
    expect(mail.text).toContain("zajemce@example.com");
  });
});
