import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { after, before, test } from "node:test";
import { unstable_startWorker } from "wrangler";

const TOKEN = "test-gateway-token-0123456789abcdef0123";
const APP = "app_" + "a".repeat(20);
const OTHER = "app_" + "b".repeat(20);
let worker;

const sha = (body) => createHash("sha256").update(body).digest("hex");
const call = (label, path = "/", init = {}) => worker.fetch(`http://${label}.jetoai.localhost${path}`, { redirect: "manual", ...init });
const admin = (path, init = {}) => call("publish", path, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, ...init.headers } });
const put = (key, body, hash = sha(body)) => admin(`/objects?key=${encodeURIComponent(key)}`, { method: "PUT", body, headers: { "X-Content-Sha256": hash } });

const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", png: "image/png" };
async function publish(label, app, version, files) {
  const manifest = {};
  for (const [path, body] of Object.entries(files)) {
    assert.equal((await put(`apps/${app}/${version}/${path}`, body)).status, 200);
    manifest[path] = { size: Buffer.byteLength(body), sha256: sha(body), type: TYPES[path.split(".").pop()] };
  }
  const response = await admin(`/sites/${label}`, { method: "PUT", body: JSON.stringify({ app, status: "active", version, files: manifest }) });
  assert.equal(response.status, 200);
}

before(async () => {
  worker = await unstable_startWorker({
    config: new URL("../wrangler.jsonc", import.meta.url).pathname,
    bindings: { GATEWAY_TOKEN: { type: "secret_text", value: TOKEN } },
    dev: { persist: false, server: { port: 0 }, inspector: false, logLevel: "error" },
  });
  await publish("hra", APP, 1, {
    "index.html": "<!doctype html><title>v1</title>",
    "js/app.js": "console.log(1)",
    "návod/index.html": "<!doctype html>navod",
    "o-hre.html": "<!doctype html>o hre",
  });
  await publish("jina", OTHER, 1, { "index.html": "<!doctype html>jina", "tajne.js": "1" });
});
after(() => worker?.dispose());

test("servíruje index, soubory a správné MIME", async () => {
  const index = await call("hra");
  assert.equal(index.status, 200);
  assert.equal(index.headers.get("content-type"), "text/html; charset=utf-8");
  assert.match(await index.text(), /v1/);
  const js = await call("hra", "/js/app.js");
  assert.equal(js.headers.get("content-type"), "text/javascript; charset=utf-8");
  assert.equal(await js.text(), "console.log(1)");
  // druhé čtení jde z cache a musí být shodné
  assert.equal(await (await call("hra", "/js/app.js")).text(), "console.log(1)");
});

test("izolační hlavičky na každé odpovědi aplikace", async () => {
  for (const path of ["/", "/js/app.js"]) {
    const { headers } = await call("hra", path);
    const csp = headers.get("content-security-policy");
    assert.match(csp, /^sandbox allow-scripts/);
    assert.doesNotMatch(csp, /allow-same-origin|allow-top-navigation|allow-popups/);
    assert.match(csp, /form-action 'none'/);
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(headers.get("set-cookie"), null);
  }
});

test("cesty: podsložka, .html, diakritika, neexistující a prototype", async () => {
  const redirect = await call("hra", "/n%C3%A1vod");
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get("location"), "/n%C3%A1vod/");
  assert.equal(await (await call("hra", "/n%C3%A1vod/")).text(), "<!doctype html>navod");
  assert.equal(await (await call("hra", "/o-hre")).text(), "<!doctype html>o hre");
  for (const path of ["/nic", "/constructor", "/__proto__", "/%E0%A4%A", "/..%2f..%2fsites%2fhra.json", "//evil.example/", `/__immutable/apps/${APP}/1/index.html`]) {
    assert.equal((await call("hra", path)).status, 404, path);
  }
});

test("aplikace nevidí soubory jiné aplikace", async () => {
  assert.equal((await call("hra", "/tajne.js")).status, 404);
  assert.equal((await call("hra", `/..%2F..%2F${OTHER}%2F1%2Ftajne.js`)).status, 404);
  assert.match(await (await call("jina")).text(), /jina/);
});

test("ETag, HEAD, Range a metody", async () => {
  const etag = (await call("hra")).headers.get("etag");
  assert.equal((await call("hra", "/", { headers: { "If-None-Match": etag } })).status, 304);
  const head = await call("hra", "/js/app.js", { method: "HEAD" });
  assert.equal(head.status, 200);
  const part = await call("hra", "/js/app.js", { headers: { Range: "bytes=0-6" } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-range"), "bytes 0-6/14");
  assert.equal(await part.text(), "console");
  assert.equal((await call("hra", "/js/app.js", { headers: { Range: "bytes=99-" } })).status, 416);
  assert.equal((await call("hra", "/", { method: "POST", body: "x" })).status, 405);
});

test("neznámá subdoména a cizí host", async () => {
  assert.equal((await call("neexistuje")).status, 404);
  assert.equal((await worker.fetch("http://a.b.jetoai.localhost/")).status, 404);
  assert.equal((await worker.fetch("http://jetoai.localhost/")).status, 404);
  assert.equal((await worker.fetch("http://evil.example/")).status, 404);
});

test("gateway odmítne neautorizované a neplatné požadavky", async () => {
  assert.equal((await call("publish", "/health")).status, 401);
  assert.equal((await call("publish", "/health", { headers: { Authorization: "Bearer spatny" } })).status, 401);
  assert.equal((await admin("/health")).status, 200);
  for (const key of ["sites/hra.json", `apps/${APP}/1/../../x`, `apps/${APP}/1/a/../b`, `apps/${APP}/0/x`, "apps/neco/1/x", `apps/${APP}/1/`]) {
    assert.equal((await put(key, "x")).status, 422, key);
  }
  assert.equal((await admin("/objects?prefix=apps/", { method: "DELETE" })).status, 422);
  assert.equal((await admin("/sites/publish", { method: "PUT", body: "{}" })).status, 422);
  assert.equal((await admin("/sites/hra", { method: "PUT", body: "{}" })).status, 422);
});

test("poškozený upload neprojde kontrolou otisku", async () => {
  assert.equal((await put(`apps/${APP}/9/x.js`, "jine", sha("neco"))).status, 503);
});

test("nová verze, návrat, deaktivace a smazání verze", async () => {
  await publish("verze", APP, 2, { "index.html": "<!doctype html>dva" });
  assert.match(await (await call("verze")).text(), /dva/);
  await publish("verze", APP, 3, { "index.html": "<!doctype html>tri" });
  assert.match(await (await call("verze")).text(), /tri/);
  await admin("/sites/verze", { method: "PUT", body: JSON.stringify({ app: APP, status: "inactive" }) });
  const off = await call("verze");
  assert.equal(off.status, 410);
  assert.doesNotMatch(await off.text(), /tri/);
  assert.equal((await call("verze", "/index.html")).status, 410);
  const removed = await admin(`/objects?prefix=apps/${APP}/3/`, { method: "DELETE" });
  assert.deepEqual(await removed.json(), { ok: true, deleted: 1, done: true });
  assert.match(await (await call("hra")).text(), /v1/);
});
