import { describe, expect, it } from "vitest";
import { parseYouTubeUrl } from "@/app/lib/youtube";

const ID = "dQw4w9WgXcQ";

describe("parseYouTubeUrl", () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}&t=30s`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `youtu.be/${ID}`,
  ])("přijme %s", (url) => {
    const parsed = parseYouTubeUrl(url);
    expect(parsed?.id).toBe(ID);
    expect(parsed?.embedUrl).toBe(`https://www.youtube-nocookie.com/embed/${ID}`);
    expect(parsed?.watchUrl).toContain(ID);
  });

  it.each([
    "",
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch?v=short",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ<script>",
  ])("odmítne %s", (url) => {
    expect(parseYouTubeUrl(url)).toBeNull();
  });
});
