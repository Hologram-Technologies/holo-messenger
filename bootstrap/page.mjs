// The page as it is published: client/index.html with its comments taken out, so what a browser downloads is
// smaller while client/ keeps every comment that says why. Scripts go through Terser (the version package-lock.json
// pins) with nothing compressed or renamed, so only comments and whitespace change and strings, addresses and regular
// expressions stay as written; style comments outside strings and HTML comments are dropped. pages.yml publishes this
// copy at /messenger/, bootstrap/view.mjs puts it in the holo, and the client tests serve it, so the bytes checked are
// the bytes shipped. Run as `node bootstrap/page.mjs <out>`, it writes the copy and refuses one over the first-load
// budget (Budget.firstLoadBytes), measured on that copy as sent: gzip, Node's default level.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const OPTS = { compress: false, mangle: false, module: false, format: { comments: false } };

const css = (t) => { let out = "", q = null;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { out += c; if (c === "\\") out += t[++i] ?? ""; else if (c === q) q = null; }
    else if (c === '"' || c === "'") { q = c; out += c; }
    else if (c === "/" && t[i + 1] === "*") { const j = t.indexOf("*/", i + 2); if (j < 0) throw new Error("a style comment is not closed"); i = j + 1; }
    else out += c; }
  return out.replace(/[ \t]+$/gm, "").replace(/\n{2,}/g, "\n"); };

/** the published copy of a page: minify is Terser's, passed in where the caller found it */
export async function servedPage(html, minify) {
  minify ??= (await import("terser")).minify;
  const parts = html.split(/(<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>)/);
  for (let i = 0; i < parts.length; i++) { const p = parts[i];
    if (p.startsWith("<script>")) { const src = p.slice(8, -9), a = (await minify(src, OPTS)).code, b = (await minify(a, OPTS)).code;
      if (!a || a !== b) throw new Error("Terser does not give the same script twice; the page is published as written only after this is understood");   // a printer that changed its own output would not be keeping the script's meaning
      parts[i] = "<script>\n" + a + "\n</script>"; }
    else if (p.startsWith("<style>")) parts[i] = "<style>" + css(p.slice(7, -8)) + "</style>";
    else parts[i] = p.replace(/<!--[\s\S]*?-->/g, ""); }
  return parts.join("");
}

export const firstLoadBytes = () => +/name: firstLoadBytes,[^}]*body: (\d+)/.exec(readFileSync(root + "app/src/Messenger/Budget.lex.tex", "utf8"))[1];
export const sentBytes = (text) => gzipSync(Buffer.from(text)).length;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = process.argv[2]; if (!out) throw new Error("usage: node bootstrap/page.mjs <out>");
  const src = readFileSync(root + "client/index.html", "utf8"), page = await servedPage(src), budget = firstLoadBytes(), sent = sentBytes(page);
  writeFileSync(out, page);
  console.log(`client/index.html ${Buffer.byteLength(src)} bytes, ${sentBytes(src)} sent; published ${Buffer.byteLength(page)} bytes, ${sent} sent; budget ${budget}`);
  if (sent > budget) { console.error(`the published page is ${sent} bytes as sent, over the first-load budget of ${budget} (Budget.firstLoadBytes)`); process.exit(1); }
}
