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

  it("přijme SVG jmenný prostor, ale ne skutečnou adresu na stejném webu", async () => {
    const svg = '<html><svg xmlns="http://www.w3.org/2000/svg"></svg><script>document.createElementNS(\'http://www.w3.org/2000/svg\', "path")</script></html>';
    expect((await inspectHtmlFile(file(svg))).ok).toBe(true);
    for (const html of [
      '<html><img src="http://www.w3.org/Icons/w3c_home.png"></html>',
      '<html><img src="http://www.w3.org/2000/svg/../x.png"></html>',
      '<html><svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/a.png"/></svg></html>',
      '<html><script src="http://www.w3.org/2000/svg"></script></html>',
    ]) {
      expect((await inspectHtmlFile(file(html))).ok, html).toBe(false);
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
