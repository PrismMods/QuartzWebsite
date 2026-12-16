#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `Usage: node tools/build-demo-lang.mjs [path/to/Quartz]

Regenerates src/public/assets/demo/lang.js, the translation table of the
settings demo. It reads Quartz/Resource/Export/Lang/*.json and
Quartz/Features/*/Lang/*.json from the mod repo (default: ../Quartz next to
this repo), keeps only the keys whose English text appears in
src/public/demo.js, and writes their translations per language.
Re-run it after every release that touches the Lang files.`;

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(HELP);
  process.exit(0);
}

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = resolve(process.argv[2] || join(site, "..", "Quartz"));
const core = join(mod, "Quartz", "Resource", "Export", "Lang");
if (!existsSync(core)) {
  console.error(`No Lang folder at ${core}\n\n${HELP}`);
  process.exit(1);
}
const features = join(mod, "Quartz", "Features");
const dirs = [core, ...readdirSync(features).map((f) => join(features, f, "Lang")).filter(existsSync)];
const langs = readdirSync(core).filter((f) => /^[a-z]{2}-[A-Z]{2}\.json$/.test(f)).map((f) => f.slice(0, -5)).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
const PINNED = { OVERLAYER: "the brand stays Quartz; translator files may still say Overlayer" };

const tables = {};
for (const lang of langs) {
  tables[lang] = {};
  for (const dir of dirs) {
    const file = join(dir, `${lang}.json`);
    if (!existsSync(file)) continue;
    const block = JSON.parse(readFileSync(file, "utf8"))[lang] || {};
    for (const [k, v] of Object.entries(block)) if (typeof v === "string" && !(k in tables[lang])) tables[lang][k] = v;
  }
}
const en = tables["en-US"];

const src = readFileSync(join(site, "src", "public", "demo.js"), "utf8");
const literals = new Set();
const templates = [];
const escape = (s) => s.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) {
  if (m[1] != null) literals.add(JSON.parse(`"${m[1]}"`));
  else {
    const parts = m[2].split(/\$\{[^}]*\}/);
    literals.add(parts.join("1"));
    if (parts.length > 1 && parts.join("").replace(/[^\p{L}]/gu, "").length >= 3) templates.push(new RegExp(`^${parts.map(escape).join(".+")}$`, "s"));
  }
}

const byText = new Map();
for (const [k, v] of Object.entries(en)) if (!k.startsWith("0") && !byText.has(v)) byText.set(v, k);
const letters = (s) => s.replace(/\{\d+\}/g, "").replace(/[^\p{L}]/gu, "").length;
const patterns = [...byText].filter(([v]) => /\{\d+\}/.test(v) && letters(v) >= 3).map(([v, k]) => [new RegExp(`^${v.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{\d+\\?\}/g, "(.+)")}$`, "s"), k]);

const keys = {};
const queue = [...literals, ...[...byText.keys()].filter((v) => templates.some((re) => re.test(v)))];
for (let i = 0; i < queue.length; i++) {
  const text = queue[i];
  if (!text || keys[text]) continue;
  if (byText.has(text)) {
    keys[text] = byText.get(text);
    continue;
  }
  for (const [re, k] of patterns) {
    const m = re.exec(text);
    if (!m) continue;
    keys[en[k]] = k;
    queue.push(...m.slice(1));
  }
}

const out = { langs: langs.map((l) => [l, tables[l]["0NATIVELANG"] || l]), keys };
for (const lang of langs) {
  if (lang === "en-US") continue;
  out[lang] = {};
  for (const k of Object.values(keys).sort()) if (tables[lang][k] != null && !PINNED[k]) out[lang][k] = tables[lang][k];
}
const file = join(site, "src", "public", "assets", "demo", "lang.js");
writeFileSync(file, `window.QZ_LANG = ${JSON.stringify(out)};\n`);
console.log(`${Object.keys(keys).length} keys -> ${file}`);
for (const lang of langs) if (out[lang]) console.log(`  ${lang}: ${Object.keys(out[lang]).length}`);
