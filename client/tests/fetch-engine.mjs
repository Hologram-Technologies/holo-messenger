// Downloads a published uor-comms engine version and checks it as the page does: every file's BLAKE3 against
// the manifest, and the version as the BLAKE3 of the manifest's file list. Nothing unchecked is kept.
// Usage: node fetch-engine.mjs [version] [dir]   (version: the page's pin; dir: <OS temp>/holo-messenger-engine/<version>)
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), repo = join(here, "..", "..");
const { blake3Hex } = await import(pathToFileURL(join(repo, "try/vendor/prism-code/src/index.mjs")).href);
export const BASE = "https://uor-foundation.github.io/uor-comms/engine/";

/** The version and commit the page pins (ENGV in client/index.html). */
export async function pinned() {
  const page = await readFile(join(repo, "client/index.html"), "utf8"), m = page.match(/const ENGV = \{ version: "([0-9a-f]{64})", commit: "([0-9a-f]{40})"/);
  if (!m) throw new Error("client/index.html names no engine pin");
  return { version: m[1], commit: m[2] };
}

/** Checks a folder: every file against the manifest, the version against the file list. Returns the manifest. */
export async function check(dir, version) {
  const man = JSON.parse(await readFile(join(dir, "manifest.json"), "utf8")), names = Object.keys(man.files).sort();
  for (const n of names) if (blake3Hex(new Uint8Array(await readFile(join(dir, n)))) !== man.files[n]) throw new Error(`${n} does not match the manifest`);
  const v = blake3Hex(new TextEncoder().encode(names.map((n) => `${n} ${man.files[n]}\n`).join("")));
  if (v !== man.version || v !== version) throw new Error(`the version ${v} is not the one asked for, ${version}`);
  return man;
}

/** The engine folder for a version, downloaded and checked once; later calls check the copy again. */
export async function fetchEngine(version, dir = join(tmpdir(), "holo-messenger-engine", version)) {
  if (existsSync(join(dir, "manifest.json"))) { try { await check(dir, version); return dir; } catch { await rm(dir, { recursive: true, force: true }); } }
  await mkdir(dir, { recursive: true });
  const get = async (n) => { const r = await fetch(BASE + version + "/" + n, { cache: "no-store" }); if (!r.ok) throw new Error(`${n}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };
  const raw = await get("manifest.json"), man = JSON.parse(new TextDecoder().decode(raw));
  for (const n of Object.keys(man.files)) { if (!/^(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+$/.test(n) || n.includes("..")) throw new Error(`${n} is not a file name this script keeps`); await mkdir(dirname(join(dir, n)), { recursive: true }); await writeFile(join(dir, n), await get(n)); }   // a file, or a path of them (the vendored X-Wing under vendor/noble/)
  await writeFile(join(dir, "manifest.json"), raw);
  try { await check(dir, version); } catch (e) { await rm(dir, { recursive: true, force: true }); throw e; }
  return dir;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const version = process.argv[2] || (await pinned()).version, dir = await fetchEngine(version, process.argv[3]);
  const man = JSON.parse(await readFile(join(dir, "manifest.json"), "utf8"));
  console.log(`VERIFIED ${Object.keys(man.files).length} files, version ${man.version}, commit ${man.commit}\n${dir}`);
}
