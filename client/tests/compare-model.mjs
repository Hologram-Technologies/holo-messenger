// Every built-in rule copy in client/index.html (a top-level `let name = ...` whose name the model defines) against the definition parsed
// from app/src/Messenger/*.lex.tex, over every input in a range taken from the definition's own numbers; and the page's key codes against
// the model's named keys. --plant changes one copy first (gapAfter's 24 to 25) and passes only if the difference is caught.
// Usage: node compare-model.mjs [--plant] [page]
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const plant = process.argv.includes("--plant"), pagePath = process.argv.slice(2).find((a) => !a.startsWith("--")) || join(repo, "client/index.html");

/** the model's definitions: name, parameters and body, from `definition{ ... }` blocks (braces matched) */
function definitions() {
  const defs = {}, dir = join(repo, "app/src/Messenger");
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".lex.tex") && !f.includes("Proofs"))) {
    const t = readFileSync(join(dir, f), "utf8"); let i = 0;
    while ((i = t.indexOf("definition{", i)) >= 0) { let d = 0, j = i + 10; do { if (t[j] === "{") d++; else if (t[j] === "}") d--; j++; } while (d > 0);
      const s = t.slice(i + 11, j - 1); i = j;
      const name = s.match(/name:\s*(\w+)/)[1], params = [...(s.match(/parameters:\s*\[([^\]]*)\]/)[1].matchAll(/(\w+)\s*:/g))].map((m) => m[1]), result = (s.match(/result:\s*(\w+)/) || [])[1];
      defs[name] = { name, params, result, body: s.slice(s.indexOf("body:") + 5).trim(), file: f }; } }
  return defs;
}
/** a body to JavaScript: if/then/else, =?, <=?, <?, + - * on Nat (subtraction stops at 0), applications of other definitions */
function compile(body, defs, params) {
  const toks = body.match(/\(|\)|<=\?|<\?|=\?|\+|-|\*|\d+|\w+/g); let k = 0;
  const peek = () => toks[k], take = (x) => { const t = toks[k++]; if (x && t !== x) throw new Error(`expected ${x}, read ${t} in ${body}`); return t; };
  const OPS = { "=?": [1, (a, b) => `(${a} === ${b})`], "<=?": [1, (a, b) => `(${a} <= ${b})`], "<?": [1, (a, b) => `(${a} < ${b})`], "+": [2, (a, b) => `(${a} + ${b})`], "-": [2, (a, b) => `Math.max(0, ${a} - ${b})`], "*": [3, (a, b) => `(${a} * ${b})`] };
  const expr = (min = 0) => { let a = primary(); while (OPS[peek()] && OPS[peek()][0] >= min) { const [p, f] = OPS[take()]; a = f(a, expr(p + 1)); } return a; };
  const atom = (t) => /^\d+$/.test(t) ? t : params.includes(t) ? t : defs[t] ? `M.${t}()` : (() => { throw new Error(`unknown name ${t}`); })();
  const primary = () => { const t = take(); if (t !== "(") return atom(t);
    let out; if (peek() === "if") { take("if"); const c = expr(); take("then"); const a = expr(); take("else"); const b = expr(); out = `(${c} ? ${a} : ${b})`; }
    else if (defs[peek()] && toks[k + 1] !== ")" && !OPS[toks[k + 1]]) { const f = take(), args = []; while (peek() !== ")") args.push(primary()); out = `M.${f}(${args.join(", ")})`; }
    else out = expr();
    take(")"); return out; };
  const js = expr(); if (k !== toks.length) throw new Error(`left over in ${body}`); return js;
}
const defs = definitions(), M = {};
for (const d of Object.values(defs)) M[d.name] = new Function("M", `return (${d.params.join(", ")}) => ${compile(d.body, defs, d.params)};`)(M);

let page = readFileSync(pagePath, "utf8");
if (plant) { const before = page; page = page.replace("let gapAfter = (nextStartsGroup, hasReactions) => hasReactions >= 1 ? 24", "let gapAfter = (nextStartsGroup, hasReactions) => hasReactions >= 1 ? 25"); if (page === before) throw new Error("the planted defect found no place"); }
const copies = [...page.matchAll(/\nlet (\w+) = ([\s\S]*?);[ \t]*(\/\/[^\n]*)?(?=\n)/g)].filter((m) => defs[m[1]]).map((m) => [m[1], m[2].replace(/\/\/[^\n]*\n/g, "\n")]);
const P = new Function(copies.map(([n, src]) => `var ${n} = ${src};`).join("\n") + `\nreturn {${copies.map(([n]) => n).join(",")}};`)();

const range = (d) => { const nums = [...d.body.matchAll(/\b\d+\b/g)].map((m) => +m[0]), hi = Math.max(2, ...nums) + 2;
  const full = d.params.map(() => Array.from({ length: hi + 1 }, (_, i) => i)), size = full.reduce((a, r) => a * r.length, 1);
  if (size <= 300000) return full;
  const pts = [...new Set([0, 1, 2, ...nums.flatMap((n) => [n - 1, n, n + 1])])].filter((n) => n >= 0).sort((a, b) => a - b); return d.params.map(() => pts); };
const each = function* (rs, at = 0, acc = []) { if (at === rs.length) { yield acc; return; } for (const v of rs[at]) yield* each(rs, at + 1, [...acc, v]); };
// copies whose inputs are not the model's numbers: schemeAllowed takes an address, given here by its scheme class (as the page's schemeClass reads it);
// messageAction takes action names and yes or no, given here by the model's numbers: the seven actions it names, joined as status 2. A number past them names no action the page has
const URLS = ["https://a", "http://a", "mailto:a", "javascript:a", "data:a", "ftp://a"], ACTIONS = ["react", "reply", "edit", "copy", "remove", "retry", "pin", "thread"], ADAPT = { schemeAllowed: (f) => (c) => f(URLS[Math.min(c, 5)]),
  messageAction: (f) => Object.assign((action, own, status, mod, failed) => action < ACTIONS.length ? +!!f(ACTIONS[action], own >= 1, status === 2, mod >= 1, failed >= 1) : M.messageAction(action, own, status, mod, failed), { n: 5 }) };
const SKIP = {};
let inputs = 0, differ = 0; const skipped = [];
for (const [n] of copies) { const d = defs[n], f = ADAPT[n] ? ADAPT[n](P[n]) : P[n]; if (SKIP[n]) { skipped.push(`${n}: ${SKIP[n]}`); continue; }
  if ((f.n || f.length) !== d.params.length) { skipped.push(`${n}: the copy takes ${f.length} inputs, the model ${d.params.length}`); continue; }
  let k = 0, bad = 0, words = false;
  for (const args of each(range(d))) { const a = f(...args), b = M[n](...args); if (typeof a === "string" || Array.isArray(a)) { words = true; break; } k++; if (Number(a) !== Number(b)) { if (bad++ < 3) console.log(`  ${n}(${args}) copy ${a}, model ${b}`); } }
  if (words) { skipped.push(`${n}: the copy answers words; the holo check (205 answers) compares those`); continue; }
  inputs += k; differ += bad; console.log(`${n} (${d.file}): ${k} inputs, ${bad} differ`); }
const kc = new Function("return " + page.match(/const KEYCODE = (\{[^}]*\})/)[1])(), keyName = { ArrowUp: "keyUp", ArrowDown: "keyDown", Home: "keyHome", End: "keyEnd", Escape: "keyEscape", l: "keyL", ArrowLeft: "keyLeft", ArrowRight: "keyRight", Enter: "keyEnter", " ": "keySpace", Tab: "keyTab", s: "keyS" };
let kbad = 0; for (const [k, v] of Object.entries(kc)) if (M[keyName[k]]() !== v) { kbad++; console.log(`  key ${JSON.stringify(k)}: page ${v}, model ${M[keyName[k]]()}`); }
for (const s of skipped) console.log("skipped " + s);
console.log(`${copies.length - skipped.length} copies: ${inputs} inputs, ${differ} differ; key codes: ${Object.keys(kc).length} compared, ${kbad} differ`);
if (plant) { console.log(differ > 0 ? "the planted defect was caught" : "THE PLANTED DEFECT WAS NOT CAUGHT"); process.exitCode = differ > 0 ? 0 : 1; }
else process.exitCode = differ || kbad ? 1 : 0;
