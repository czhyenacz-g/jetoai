import { describe, expect, it } from "vitest";
import { inspectHtmlFile } from "@/app/lib/html-upload";

function file(content: string, name = "index.html", type = "text/html") {
  return new File([content], name, { type });
}

describe("inspectHtmlFile", () => {
  it("přijme samostatné HTML", async () => {
    const result = await inspectHtmlFile(
      file('<!doctype html><html><body><h1>Hra</h1><script>document.title="x"</script></body></html>')
    );
    expect(result.ok).toBe(true);
  });

  it("odmítne externí síť a knihovny", async () => {
    for (const html of [
      '<html><script src="https://cdn.example/x.js"></script></html>',
      '<html><img src="https://example.com/a.png"></html>',
      '<html><script>fetch("/api")</script></html>',
      '<html><iframe src="https://example.com"></iframe></html>',
      '<html><form action="/x"></form></html>',
    ]) {
      const result = await inspectHtmlFile(file(html));
      expect(result.ok, html).toBe(false);
    }
  });

  it("odmítne ne-HTML a prázdný soubor", async () => {
    expect((await inspectHtmlFile(file("jen text"))).ok).toBe(false);
    expect((await inspectHtmlFile(file(""))).ok).toBe(false);
  });

  it("odmítne soubor nad 1 MB", async () => {
    const result = await inspectHtmlFile(file("a".repeat(1024 * 1024 + 1)));
    expect(result.ok).toBe(false);
  });
});
