import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { collectFiles, createZip } from "../cli.mjs";
import { planDns } from "../deploy.mjs";

const WEDOS = [
  { name: "@", type: "A", value: "76.76.21.21" },
  { name: "@", type: "MX", value: "1 mxredir.wedos.net" },
  { name: "@", type: "TXT", value: "google-site-verification=abc" },
  { name: "sandbox", type: "A", value: "178.104.20.225" },
];

test("DNS plán doplní chybějící záznamy bez proxy a jediný wildcard s proxy", () => {
  const { create, unproxy } = planDns(WEDOS, []);
  assert.equal(create.length, 5);
  assert.deepEqual(create.filter((r) => r.proxied).map((r) => r.name), ["*.jetoai.cz"]);
  assert.deepEqual(create.find((r) => r.type === "MX"), { name: "jetoai.cz", type: "MX", content: "mxredir.wedos.net", priority: 1, ttl: 300, proxied: false });
  assert.deepEqual(unproxy, []);
});

test("DNS plán vypne proxy u importovaných záznamů a podruhé nic nemění", () => {
  const imported = [
    { id: "1", name: "jetoai.cz", type: "A", content: "76.76.21.21", proxied: true },
    { id: "2", name: "jetoai.cz", type: "MX", content: "mxredir.wedos.net", proxied: false },
    { id: "3", name: "jetoai.cz", type: "TXT", content: '"google-site-verification=abc"', proxied: false },
    { id: "4", name: "sandbox.jetoai.cz", type: "A", content: "178.104.20.225", proxied: true },
    { id: "5", name: "*.jetoai.cz", type: "AAAA", content: "100::", proxied: true },
    { id: "6", name: "cizi.jetoai.cz", type: "A", content: "1.2.3.4", proxied: true },
  ];
  const plan = planDns(WEDOS, imported);
  assert.deepEqual(plan.create, []);
  assert.deepEqual(plan.unproxy.map((r) => r.id).sort(), ["1", "4", "6"]);
  const fixed = imported.map((r) => (r.id === "5" ? r : { ...r, proxied: false }));
  assert.deepEqual(planDns(WEDOS, fixed), { create: [], unproxy: [] });
});

test("sběr souborů vynechá skryté soubory a odmítne odkazy", async () => {
  const root = await mkdtemp(join(tmpdir(), "hosting-"));
  try {
    await mkdir(join(root, "js"));
    await mkdir(join(root, ".git"));
    await Promise.all(["index.html", "js/a.js", ".env", ".git/config"].map((f) => writeFile(join(root, f), "x")));
    assert.deepEqual((await collectFiles(root)).map((f) => f.path), ["index.html", "js/a.js"]);
    await symlink("/etc/passwd", join(root, "p.txt"));
    await assert.rejects(collectFiles(root), /speciální/);
  } finally {
    await rm(root, { recursive: true });
  }
});

test("ZIP je deterministický", () => {
  const files = [{ path: "index.html", data: Buffer.from("ahoj") }];
  assert.deepEqual(createZip(files), createZip(files));
});
