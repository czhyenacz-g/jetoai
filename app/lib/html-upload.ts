import "server-only";

import { PUBLISHING } from "@/app/config/site";

export type HtmlInspection =
  | { ok: true; html: string }
  | { ok: false; error: string };

const FORBIDDEN = [
  /<script[^>]+\bsrc\s*=/i,
  /<link[^>]+\bhref\s*=/i,
  /@import\s/i,
  /\bfetch\s*\(/i,
  /XMLHttpRequest/i,
  /WebSocket/i,
  /EventSource/i,
  /sendBeacon/i,
  /<iframe/i,
  /<object/i,
  /<embed/i,
  /<form/i,
  /\bwindow\.open\s*\(/i,
  /(?:top|parent)\.location/i,
  /document\.cookie/i,
  /\beval\s*\(/i,
  /https?:\/\//i,
];

/**
 * Identifikátory jmenných prostorů (SVG, MathML…) vypadají jako adresy, ale
 * prohlížeč z nich nic nestahuje. AI nástroje je do kódu píšou běžně.
 */
const NAMESPACES =
  /(["'])http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xhtml|1999\/xlink|1998\/Math\/MathML|XML\/1998\/namespace|2000\/xmlns\/)\1/g;

/**
 * Statická předkontrola HTML artefaktu. Nenahrazuje sandbox ani CSP;
 * je to jen včasné odmítnutí zjevně nepovolených závislostí.
 */
export async function inspectHtmlFile(file: File): Promise<HtmlInspection> {
  if (file.size === 0) return { ok: false, error: "HTML soubor je prázdný." };
  if (file.size > PUBLISHING.maxHtmlBytes) {
    return { ok: false, error: "HTML soubor může mít nejvýš 1 MB." };
  }

  let html: string;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    html = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return { ok: false, error: "Soubor musí být platné UTF-8." };
  }

  const lower = html.toLowerCase();
  if (!lower.includes("<html") && !lower.includes("<!doctype html")) {
    return { ok: false, error: "Soubor nevypadá jako HTML dokument." };
  }
  const checked = html.replace(NAMESPACES, '""');
  if (FORBIDDEN.some((pattern) => pattern.test(checked))) {
    return {
      ok: false,
      error:
        "HTML obsahuje externí zdroj, síťový požadavek nebo nebezpečný prvek. Aplikace musí být plně samostatná.",
    };
  }

  return { ok: true, html };
}
