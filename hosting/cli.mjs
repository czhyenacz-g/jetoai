#!/usr/bin/env node
/**
 * Publikování statických aplikací na <subdoména>.jetoai.cz.
 *
 *   node hosting/cli.mjs publish <soubor.html | složka | archiv.zip> <subdoména> [--name "Název"]
 *   node hosting/cli.mjs check|status|rollback|activate|deactivate <subdoména> [--version N]
 *   node hosting/cli.mjs list
 *
 * Token: JETOAI_PUBLISH_TOKEN, nebo soubor ~/.config/jetoai/publish-token.
 * Opakované spuštění je bezpečné: stejný obsah se podruhé nenahrává.
 */
import { lstat, readFile, readdir } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { crc32, deflateRawSync } from "node:zlib";

const SKIPPED = new Set(["node_modules", "Thumbs.db", "desktop.ini"]);

export async function collectFiles(root, folder = "") {
  const files = [];
  for (const entry of (await readdir(join(root, folder), { withFileTypes: true })).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    // Skryté soubory (.env, .git) nikdy neopustí počítač.
    if (entry.name.startsWith(".") || SKIPPED.has(entry.name)) continue;
    const path = folder ? `${folder}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...(await collectFiles(root, path)));
    else if (entry.isFile()) files.push({ path, data: await readFile(join(root, path)) });
    else throw new Error(`Odkazy a speciální soubory nejde publikovat: ${path}`);
  }
  return files;
}

/** Minimální ZIP (deflate, UTF-8 názvy, pevné datum → stejný vstup dá stejný archiv). */
export function createZip(files) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const { path, data } of files) {
    const name = Buffer.from(path, "utf8");
    const packed = deflateRawSync(data);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); // potřebná verze
    common.writeUInt16LE(0x0800, 2); // UTF-8
    common.writeUInt16LE(8, 4); // deflate
    common.writeUInt16LE(0, 6);
    common.writeUInt16LE(0x21, 8); // 1. 1. 1980
    common.writeUInt32LE(crc32(data), 10);
    common.writeUInt32LE(packed.length, 14);
    common.writeUInt32LE(data.length, 18);
    common.writeUInt16LE(name.length, 22);
    parts.push(Buffer.from("PK\x03\x04", "latin1"), common, name, packed);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    directory.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), common, tail, name);
    offset += 30 + name.length + packed.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", 0, "latin1");
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, central, end]);
}

export async function loadBundle(input) {
  const path = resolve(input);
  const info = await lstat(path).catch(() => null);
  if (!info) throw new Error(`Soubor nebo složka neexistuje: ${input}`);
  if (info.isFile()) return new File([await readFile(path)], basename(path));
  if (!info.isDirectory()) throw new Error("Publikovat jde jen soubor nebo složku.");
  const files = await collectFiles(path);
  if (!files.some((file) => file.path === "index.html")) {
    const built = (await readdir(path)).find((name) => ["dist", "build", "out"].includes(name));
    throw new Error(`Ve složce chybí index.html.${built ? ` Nemá se publikovat složka ${join(input, built)}?` : ""}`);
  }
  return new File([createZip(files)], "app.zip");
}

async function loadToken() {
  const token = process.env.JETOAI_PUBLISH_TOKEN ?? (await readFile(join(homedir(), ".config/jetoai/publish-token"), "utf8").catch(() => ""));
  if (!token.trim()) throw new Error("Chybí publikační token (JETOAI_PUBLISH_TOKEN nebo ~/.config/jetoai/publish-token).");
  return token.trim();
}

export async function api(method, path, body) {
  const base = process.env.JETOAI_PUBLISH_API ?? "https://content-api.darbujan.com";
  const response = await fetch(`${base}/api/v1/hosting${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${await loadToken()}`,
      Accept: "application/json",
      ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    },
    body: body instanceof FormData ? body : body && JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.error ? `${result.error.message} (${result.error.code})` : `API vrátilo HTTP ${response.status}.`);
  }
  return result;
}

const show = (app) => console.log(`${app.status === "active" ? "✔" : "–"} ${app.url}  stav: ${app.status}, verze: ${app.active_version ?? "žádná"}`);

async function main() {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: { name: { type: "string" }, version: { type: "string" } } });
  const [command, ...args] = positionals;
  const app = (name) => `/apps/${encodeURIComponent(name)}`;
  const needsName = { check: 1, status: 1, rollback: 1, activate: 1, deactivate: 1, publish: 2 }[command];

  if (command === "list") {
    for (let page = 1, last = 1; page <= last; page++) {
      const result = await api("GET", `/apps?page=${page}`);
      last = result.meta.last_page;
      result.data.forEach(show);
    }
    return;
  }
  if (!needsName || args.length !== needsName) {
    throw new Error("Použití: publish <cesta> <subdoména> | check | status | rollback | activate | deactivate <subdoména> | list");
  }

  if (command === "publish") {
    const form = new FormData();
    form.set("bundle", await loadBundle(args[0]));
    const { data } = await api("POST", "/apps", { subdomain: args[1], name: values.name });
    const result = await api("POST", `${app(data.subdomain)}/publish`, form);
    result.warnings.forEach((warning) => console.warn(`⚠ ${warning}`));
    if (!result.changed) console.log("Obsah se nezměnil, nic se nenahrávalo.");
    show(result.data);
  } else if (command === "check") {
    const { data } = await api("GET", `/subdomains/${encodeURIComponent(args[0])}`);
    console.log(data.available ? `✔ ${data.subdomain} je volná` : `✘ ${data.subdomain}: ${data.message}`);
    if (!data.available) process.exitCode = 2;
  } else if (command === "status") {
    const { data } = await api("GET", app(args[0]));
    show(data);
    data.versions.forEach((v) => console.log(`  v${v.number}  ${v.status}  ${v.files} souborů, ${(v.size_bytes / 1024).toFixed(1)} kB  ${v.created_at}${v.error ? `  ${v.error}` : ""}`));
  } else {
    show((await api("POST", `${app(args[0])}/${command}`, command === "activate" && values.version ? { version: Number(values.version) } : {})).data);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(`✘ ${error.message}`);
    process.exitCode = 1;
  });
}
