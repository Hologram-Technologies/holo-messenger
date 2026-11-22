// Packs one Twemoji release's SVG files, unchanged, into shards named by their BLAKE3, and writes the index the page pins (docs/emoji.md, E-02).
// A shard holds a run of file names in sorted order, each with its own BLAKE3 and its bytes as text; the index names each shard's first
// file name and BLAKE3, so the page finds a file's shard without a full file list and fetches only that shard.
//   node client/emoji/pack.mjs <the release's assets/svg folder> <release, e.g. v17.0.3> <commit>
// Prints the index's BLAKE3, which the page pins as EMOJI_INDEX.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { blake3Hex } = await import(pathToFileURL(join(repo, "try/vendor/prism-code/src/index.mjs")).href);
const [svgDir, release, commit] = process.argv.slice(2);
if (!svgDir || !/^v\d+\.\d+\.\d+$/.test(release ?? "") || !/^[0-9a-f]{40}$/.test(commit ?? "")) throw new Error("usage: pack.mjs <svg folder> <vN.N.N> <commit>");
// About 160 KB of SVG per shard: one emoji shown costs one shard, about 30 KB as sent.
const TARGET = 160 * 1024, out = join(dirname(fileURLToPath(import.meta.url)), release), enc = new TextEncoder(), dec = new TextDecoder("utf-8", { fatal: true });

const names = readdirSync(svgDir).filter((f) => /^[0-9a-f]+(-[0-9a-f]+)*\.svg$/.test(f)).map((f) => f.slice(0, -4)).sort();
const shards = [];
let cur = null;
for (const name of names) {
  const bytes = new Uint8Array(readFileSync(join(svgDir, name + ".svg"))), text = dec.decode(bytes);
  // The page hashes the text it reads back as UTF-8, so the text must give back the file's exact bytes.
  if (blake3Hex(enc.encode(text)) !== blake3Hex(bytes)) throw new Error(`${name}.svg does not survive a UTF-8 round trip`);
  if (!cur || cur.size >= TARGET) shards.push((cur = { first: name, files: {}, size: 0 }));
  cur.files[name] = [blake3Hex(bytes), text];
  cur.size += bytes.length;
}
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const index = { release: `jdecked/twemoji ${release}`, commit, files: names.length, shards: [] };
for (const s of shards) {
  const bytes = enc.encode(JSON.stringify(s.files)), hash = blake3Hex(bytes);
  writeFileSync(join(out, hash + ".json"), bytes);
  index.shards.push([s.first, hash]);
}
const ib = enc.encode(JSON.stringify(index)), ih = blake3Hex(ib);
writeFileSync(join(out, ih + ".json"), ib);
console.log(`${names.length} files, ${shards.length} shards, index ${ih}`);
