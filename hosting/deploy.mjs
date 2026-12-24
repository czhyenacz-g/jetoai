#!/usr/bin/env node
/**
 * Produkční nasazení hostingu jedním příkazem: `node hosting/deploy.mjs`
 *
 * Potřebuje jen ~/.config/jetoai/cloudflare.env s CLOUDFLARE_API_TOKEN=…
 * Skript je bezpečné spouštět opakovaně; pokračuje tam, kde to minule šlo.
 * Nikdy nemění nameservery, DNSSEC ani záznamy u Wedosu a nevypisuje tajné hodnoty.
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve4, resolveMx } from "node:dns/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DOMAIN = "jetoai.cz";
const BUCKET = "jetoai-hosting";
const VPS = "sokujici-vps";
const UCA = "/var/www/universal-content-api";
const HERE = import.meta.dirname;
const CONFIG = join(homedir(), ".config/jetoai");

/**
 * Porovná záznamy ve Wedosu s Cloudflare. Vše stávající musí zůstat „DNS only“:
 * s proxy by web převzal Worker (trasa *.jetoai.cz) nebo by se rozbil Vercel.
 */
export function planDns(current, cloudflare) {
  const create = [];
  const unproxy = [];
  const wanted = current.map(({ name, type, value }) => {
    const mx = type === "MX" ? /^(\d+)\s+(.+?)\.?$/.exec(value) : null;
    return {
      name: name === "@" || name === "" ? DOMAIN : `${name}.${DOMAIN}`,
      type,
      content: mx ? mx[2] : value,
      ...(mx ? { priority: Number(mx[1]) } : {}),
      ttl: 300,
      proxied: false,
    };
  });
  const plain = (content) => content.replace(/^"|"$/g, "").replace(/\.$/, "");
  for (const record of wanted) {
    const found = cloudflare.find((r) => r.name === record.name && r.type === record.type && plain(r.content) === plain(record.content));
    if (!found) create.push(record);
    else if (found.proxied) unproxy.push(found);
  }
  // Cokoliv jiného s proxy (kromě našeho wildcardu) by Worker taky zachytil.
  for (const record of cloudflare) {
    if (record.proxied && record.name !== `*.${DOMAIN}` && !unproxy.includes(record)) unproxy.push(record);
  }
  if (!cloudflare.some((r) => r.name === `*.${DOMAIN}`)) {
    create.push({ name: `*.${DOMAIN}`, type: "AAAA", content: "100::", ttl: 1, proxied: true });
  }
  return { create, unproxy };
}

const step = (text) => console.log(`\n▸ ${text}`);
const stop = (text) => {
  console.log(`\n■ ${text}`);
  process.exit(3);
};
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function main() {
  const envFile = join(CONFIG, "cloudflare.env");
  const token = process.env.CLOUDFLARE_API_TOKEN ?? (existsSync(envFile) ? /^CLOUDFLARE_API_TOKEN=["']?([^"'\s]+)/m.exec(readFileSync(envFile, "utf8"))?.[1] : null);
  if (!token) stop(`Chybí token. Uložte ho do ${envFile} jako CLOUDFLARE_API_TOKEN=… (chmod 600).`);

  const cf = async (method, path, body) => {
    const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const result = await response.json();
    if (!result.success) throw new Error(`Cloudflare ${method} ${path.split("?")[0]}: ${result.errors?.map((e) => e.message).join("; ")}`);
    return result.result;
  };

  step("Zóna v Cloudflare");
  const [zone] = await cf("GET", `/zones?name=${DOMAIN}`);
  if (!zone) stop(`Doména ${DOMAIN} v Cloudflare není, nebo k ní token nemá Zone:Read. Přidejte ji (tarif Free).`);
  console.log(`${DOMAIN}: ${zone.status}`);
  const wrangler = (args, options = {}) =>
    execFileSync("npx", ["wrangler", ...args], {
      cwd: join(HERE, "worker"),
      encoding: "utf8",
      stdio: ["pipe", "pipe", "inherit"],
      ...options,
      env: { ...process.env, CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: zone.account.id },
    });

  step("DNS záznamy");
  const records = await cf("GET", `/zones/${zone.id}/dns_records?per_page=100`);
  // Po přepnutí nameserverů je zdrojem pravdy Cloudflare; Wedos už se nekopíruje.
  const current = zone.status === "active" ? [] : JSON.parse(execFileSync(join(homedir(), "bin/vedos-dns"), ["list", DOMAIN, "--json"], { encoding: "utf8" }));
  const source = Array.isArray(current) ? current : current.records;
  const plan = planDns(source.map((r) => ({ name: r.name, type: r.type, value: r.value })).filter((r) => r.type !== "NS" && r.type !== "SOA"), records);
  for (const record of plan.create) {
    await cf("POST", `/zones/${zone.id}/dns_records`, record);
    console.log(`+ ${record.type} ${record.name}`);
  }
  for (const record of plan.unproxy) {
    await cf("PATCH", `/zones/${zone.id}/dns_records/${record.id}`, { proxied: false });
    console.log(`~ ${record.type} ${record.name} → DNS only`);
  }
  console.log("Záznamy v Cloudflare odpovídají.");

  if (zone.status !== "active") {
    const signed = await fetch(`https://cloudflare-dns.com/dns-query?name=${DOMAIN}&type=DS`, { headers: { Accept: "application/dns-json" } })
      .then((r) => r.json())
      .then((r) => (r.Answer ?? []).some((a) => a.type === 43));
    if (signed) stop(`Doména má zapnutý DNSSEC. Nejdřív ho u Wedosu vypněte a počkejte, až zmizí záznam DS (hodiny). NAMESERVERY ZATÍM NEMĚŇTE, web by přestal fungovat. Pak spusťte tento příkaz znovu.`);
    stop(`Teď u Wedosu změňte nameservery na: ${zone.name_servers.join(", ")}\n  Po e-mailu od Cloudflare spusťte tento příkaz znovu.`);
  }

  step("Úložiště R2");
  let buckets;
  try {
    buckets = await cf("GET", `/accounts/${zone.account.id}/r2/buckets`);
  } catch (error) {
    stop(`${error.message}\n  Aktivujte R2 v Cloudflare (Storage & databases → R2) a zkontrolujte oprávnění tokenu.`);
  }
  if (!buckets.buckets.some((b) => b.name === BUCKET)) await cf("POST", `/accounts/${zone.account.id}/r2/buckets`, { name: BUCKET, locationHint: "eeur" });
  console.log(`Bucket ${BUCKET} je připravený.`);

  step("Worker");
  const secretFile = join(CONFIG, "hosting-gateway-token");
  if (!existsSync(secretFile)) {
    mkdirSync(CONFIG, { recursive: true, mode: 0o700 });
    writeFileSync(secretFile, randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  const secret = readFileSync(secretFile, "utf8").trim();
  if (!existsSync(join(HERE, "worker/node_modules"))) execFileSync("npm", ["ci"], { cwd: join(HERE, "worker"), stdio: "inherit" });
  execFileSync("npm", ["test"], { cwd: join(HERE, "worker"), stdio: ["ignore", "ignore", "inherit"] });
  wrangler(["deploy", "--env", "production"]);
  wrangler(["secret", "put", "GATEWAY_TOKEN", "--env", "production"], { input: secret });

  const gateway = `https://publish.${DOMAIN}`;
  let ready = false;
  for (let i = 0; i < 20 && !ready; i++) {
    ready = await fetch(`${gateway}/health`, { headers: { Authorization: `Bearer ${secret}` } }).then((r) => r.ok, () => false);
    if (!ready) await sleep(3000);
  }
  if (!ready) stop("Gateway zatím neodpovídá, nejspíš se vystavuje certifikát (až 24 h). Spusťte příkaz znovu později.");
  console.log("Gateway odpovídá.");

  step("Universal Content API");
  // Hodnoty jdou přes stdin, ne v argumentech (nebyly by vidět ve výpisu procesů).
  const remote = `set -euo pipefail
cd ${UCA}
read -r SECRET
set_env() { sudo sed -i "/^$1=/d" .env; printf '%s=%s\\n' "$1" "$2" | sudo tee -a .env >/dev/null; }
sudo cp -p .env .env.before-hosting
[ -z "$(sudo tail -c1 .env)" ] || echo | sudo tee -a .env >/dev/null
set_env HOSTING_ENABLED true
set_env HOSTING_ALLOW_USER_IDENTITIES false
set_env HOSTING_GATEWAY_URL ${gateway}
set_env HOSTING_GATEWAY_TOKEN "$SECRET"
[ ! -f bootstrap/cache/config.php ] || sudo -u ucapi php8.4 artisan config:cache >/dev/null
sudo systemctl reload php8.4-fpm
sudo -u ucapi php8.4 artisan hosting status >&2`;
  execFileSync("ssh", ["-o", "BatchMode=yes", VPS, remote], { input: `${secret}\n`, stdio: ["pipe", "inherit", "inherit"] });

  const publishTokenFile = join(CONFIG, "publish-token");
  if (!existsSync(publishTokenFile)) {
    const publishToken = execFileSync("ssh", ["-o", "BatchMode=yes", VPS, `cd ${UCA} && sudo -u ucapi php8.4 artisan api-token:create jetoai hosting-cli --scope=hosting:read --scope=hosting:manage --plain-only`], { encoding: "utf8" }).trim();
    if (!/^uca_\w{40}$/.test(publishToken)) throw new Error("Nepodařilo se vytvořit publikační token.");
    writeFileSync(publishTokenFile, publishToken, { mode: 0o600 });
  }

  step("Testovací aplikace");
  for (const [folder, name] of [["rozdel-ucet", "Rozděl účet"], ["trefa", "Trefa"]]) {
    execFileSync("node", [join(HERE, "cli.mjs"), "publish", join(HERE, "examples", folder), folder, "--name", name], { stdio: "inherit" });
    const response = await fetch(`https://${folder}.${DOMAIN}/`);
    if (response.status !== 200 || !response.headers.get("content-security-policy")?.startsWith("sandbox ")) throw new Error(`${folder}: neočekávaná odpověď ${response.status}`);
  }

  step("Kontrola stávajícího webu");
  for (const host of [DOMAIN, `www.${DOMAIN}`]) {
    if (!(await resolve4(host)).includes("76.76.21.21")) throw new Error(`${host} už nemíří na Vercel!`);
  }
  if (!(await resolve4(`sandbox.${DOMAIN}`)).includes("178.104.20.225")) throw new Error("sandbox nemíří na VPS!");
  if (!(await resolveMx(DOMAIN)).length) throw new Error("Chybí MX záznam!");
  if ((await fetch(`https://${DOMAIN}/aplikace`)).status !== 200) throw new Error("Katalog neodpovídá!");
  console.log("\n✔ Hotovo. Hosting běží.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(`\n✘ ${error.message}`);
    process.exitCode = 1;
  });
}
