/**
 * JeToAI hosting — jediný sdílený Worker pro všechny aplikace.
 *
 *   <subdoména>.BASE_DOMAIN  → veřejné čtení aktivní verze aplikace z R2
 *   publish.BASE_DOMAIN      → interní gateway pro zápis (jen UCA, Bearer secret)
 *
 * Worker nic nerozhoduje: pravdu drží UCA a sem zapisuje „ukazatel“
 * sites/<subdoména>.json (stav, verze, manifest souborů). Soubory verzí jsou
 * neměnné pod apps/<app>/<verze>/. Viz docs/PUBLISHING_PLATFORM.md.
 */
import { errorPage } from "./pages.js";

const APP_FILE_KEY = /^apps\/app_[a-z0-9]{20}\/[1-9]\d{0,6}\/(?!.*(?:^|\/)\.{1,2}(?:\/|$))[^\\\x00-\x1f]{1,300}$/u;
const VERSION_PREFIX = /^apps\/app_[a-z0-9]{20}\/[1-9]\d{0,6}\/$/;
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const label = subdomainOf(url.hostname, env.BASE_DOMAIN);
    if (!label) return errorPage(404, env);

    try {
      if (label === env.GATEWAY_LABEL) return await gateway(request, url, env);
      return await serve(request, url, label, env, ctx);
    } catch (error) {
      console.error(JSON.stringify({ event: "worker_error", label, path: url.pathname, message: String(error?.message ?? error) }));
      return errorPage(503, env);
    }
  },
};

export function subdomainOf(hostname, baseDomain) {
  const suffix = `.${baseDomain}`;
  if (!hostname.endsWith(suffix)) return null;
  const label = hostname.slice(0, -suffix.length);
  return LABEL.test(label) ? label : null;
}

// ---------------------------------------------------------------- veřejná část

async function serve(request, url, label, env, ctx) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return errorPage(405, env, { Allow: "GET, HEAD" });
  }

  if (env.RATE_LIMITER) {
    const ip = request.headers.get("CF-Connecting-IP") ?? "local";
    const { success } = await env.RATE_LIMITER.limit({ key: `${label}|${ip}` });
    if (!success) return errorPage(429, env, { "Retry-After": "60" });
  }

  // Ukazatel se čte vždy z R2 (silná konzistence), aby deaktivace platila hned.
  const pointer = await env.BUCKET.get(`sites/${label}.json`);
  if (!pointer) return errorPage(404, env);
  const site = await pointer.json();
  if (site.status !== "active") return errorPage(410, env);

  const resolved = resolvePath(url.pathname, site.files);
  if (!resolved) return errorPage(404, env);
  if (resolved.redirect) {
    return new Response(null, { status: 308, headers: { Location: resolved.redirect + url.search, ...securityHeaders(env) } });
  }

  const file = site.files[resolved.path];
  const etag = `"${file.sha256}"`;
  const headers = new Headers({
    ...securityHeaders(env),
    "Content-Type": file.type,
    ETag: etag,
    "Accept-Ranges": "bytes",
    // Prohlížeč vždy ověří platnost (304); jinak by deaktivovaná verze žila v cache.
    "Cache-Control": "public, max-age=0, must-revalidate",
  });

  if (matchesEtag(request.headers.get("If-None-Match"), etag)) {
    return new Response(null, { status: 304, headers });
  }

  const key = `apps/${site.app}/${site.version}/${resolved.path}`;

  if (request.method === "HEAD") {
    headers.set("Content-Length", String(file.size));
    return new Response(null, { headers });
  }

  const range = parseRange(request.headers.get("Range"), file.size);
  if (range === "invalid") {
    headers.set("Content-Range", `bytes */${file.size}`);
    return new Response(null, { status: 416, headers });
  }
  if (range) {
    const part = await env.BUCKET.get(key, { range });
    if (!part) return missingFile(key, env);
    headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${file.size}`);
    headers.set("Content-Length", String(range.length));
    return new Response(part.body, { status: 206, headers });
  }

  // Obsah verze je neměnný, klíč obsahuje aplikaci i verzi → bezpečně cachovatelný.
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/__immutable/${encodeURI(key)}`);
  const cached = await cache.match(cacheKey);
  if (cached) return new Response(cached.body, { headers });

  const object = await env.BUCKET.get(key);
  if (!object) return missingFile(key, env);
  const [toClient, toCache] = object.body.tee();
  ctx.waitUntil(
    cache.put(cacheKey, new Response(toCache, { headers: { "Cache-Control": "public, max-age=604800", "Content-Length": String(file.size) } })),
  );
  return new Response(toClient, { headers });
}

function missingFile(key, env) {
  console.error(JSON.stringify({ event: "missing_object", key }));
  return errorPage(503, env);
}

export function resolvePath(pathname, files) {
  let path;
  try {
    path = decodeURIComponent(pathname).normalize("NFC").replace(/^\//, "");
  } catch {
    return null;
  }
  const has = (candidate) => Object.hasOwn(files, candidate);
  if (path === "" || path.endsWith("/")) {
    return has(`${path}index.html`) ? { path: `${path}index.html` } : null;
  }
  if (has(path)) return { path };
  if (has(`${path}.html`)) return { path: `${path}.html` };
  if (has(`${path}/index.html`)) {
    // Přesměrování jen na cestu, která v manifestu opravdu existuje.
    return { redirect: `/${path.split("/").map(encodeURIComponent).join("/")}/` };
  }
  return null;
}

export function parseRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === "" && match[2] === "")) return null;
  let start;
  let end;
  if (match[1] === "") {
    if (Number(match[2]) === 0) return "invalid";
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (start >= size || start > end) return "invalid";
  return { offset: start, length: end - start + 1 };
}

function matchesEtag(header, etag) {
  return (header ?? "").split(",").some((value) => value.trim().replace(/^W\//, "") === etag);
}

/**
 * Izolace nedůvěryhodného kódu. `sandbox` BEZ `allow-same-origin` dá každému
 * dokumentu neprůhledný origin: žádné cookies jetoai.cz, žádné úložiště,
 * žádný service worker a pro SameSite cookies jde o cizí site.
 */
export function securityHeaders(env) {
  return {
    "Content-Security-Policy": [
      "sandbox allow-scripts allow-forms allow-modals allow-pointer-lock",
      "default-src 'self' data: blob:",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:",
      "style-src 'self' 'unsafe-inline'",
      "connect-src 'self' data: blob:",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
      "frame-src 'none'",
      `frame-ancestors ${env.FRAME_ANCESTORS}`,
    ].join("; "),
    // Neprůhledný origin potřebuje CORS i pro vlastní moduly, fonty a JSON.
    // Obsah je veřejný a bez cookies, hvězdička proto nic neprozrazuje.
    "Access-Control-Allow-Origin": "*",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  };
}

// ------------------------------------------------------------ interní gateway

async function gateway(request, url, env) {
  if (!env.GATEWAY_TOKEN || env.GATEWAY_TOKEN.length < 32) return json(503, { error: "gateway_not_configured" });
  if (!(await authorized(request, env.GATEWAY_TOKEN))) return json(401, { error: "unauthorized" });

  const { method } = request;
  if (method === "GET" && url.pathname === "/health") {
    await env.BUCKET.head("health");
    return json(200, { ok: true });
  }

  if (method === "PUT" && url.pathname.startsWith("/sites/")) {
    const label = url.pathname.slice("/sites/".length);
    if (!LABEL.test(label) || label === env.GATEWAY_LABEL) return json(422, { error: "invalid_label" });
    const site = await request.json().catch(() => null);
    if (!isValidPointer(site)) return json(422, { error: "invalid_pointer" });
    await env.BUCKET.put(`sites/${label}.json`, JSON.stringify(site), { httpMetadata: { contentType: "application/json" } });
    return json(200, { ok: true });
  }

  if (method === "PUT" && url.pathname === "/objects") {
    const key = url.searchParams.get("key") ?? "";
    const sha256 = request.headers.get("X-Content-Sha256") ?? "";
    const length = Number(request.headers.get("Content-Length") ?? NaN);
    if (!APP_FILE_KEY.test(key) || !/^[a-f0-9]{64}$/.test(sha256)) return json(422, { error: "invalid_object" });
    if (!Number.isInteger(length)) return json(411, { error: "length_required" });
    if (length > Number(env.MAX_OBJECT_BYTES)) return json(413, { error: "too_large" });
    // R2 sám odmítne tělo, které neodpovídá otisku → poškozený upload neprojde.
    await env.BUCKET.put(key, length === 0 ? "" : request.body, { sha256 });
    return json(200, { ok: true });
  }

  if (method === "DELETE" && url.pathname === "/objects") {
    const prefix = url.searchParams.get("prefix") ?? "";
    if (!VERSION_PREFIX.test(prefix)) return json(422, { error: "invalid_prefix" });
    const page = await env.BUCKET.list({ prefix, limit: 1000 });
    if (page.objects.length) await env.BUCKET.delete(page.objects.map((object) => object.key));
    return json(200, { ok: true, deleted: page.objects.length, done: !page.truncated });
  }

  return json(404, { error: "not_found" });
}

function isValidPointer(site) {
  if (!site || typeof site !== "object" || !/^app_[a-z0-9]{20}$/.test(site.app ?? "")) return false;
  if (site.status === "inactive") return true;
  if (site.status !== "active" || !Number.isInteger(site.version) || site.version < 1) return false;
  if (!site.files || typeof site.files !== "object" || !Object.hasOwn(site.files, "index.html")) return false;
  return Object.values(site.files).every(
    (file) => Number.isInteger(file?.size) && /^[a-f0-9]{64}$/.test(file.sha256 ?? "") && /^[a-z0-9.+/-]+(; charset=utf-8)?$/.test(file.type ?? ""),
  );
}

async function authorized(request, secret) {
  const given = (request.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([given, secret].map((value) => crypto.subtle.digest("SHA-256", encoder.encode(value))));
  return crypto.subtle.timingSafeEqual(a, b);
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
