// Real uor-comms engines and kernels in Node, for the unit checks: people who reach each other as the test says, events passed on by hand
// as the transport relays what it admits, and content served only where engine.carries says so (transport.mjs "get").
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const P = await import(pathToFileURL(join(repo, "try/vendor/prism-code/src/index.mjs")).href);
const FE = await import(pathToFileURL(join(repo, "client/tests/fetch-engine.mjs")).href);

export async function load(dir) {
  dir = dir || await FE.fetchEngine((await FE.pinned()).version);
  const mod = (n) => import(pathToFileURL(join(dir, n)).href);
  const [ev, ct, kn, st, tr, en] = await Promise.all(["event.mjs", "content.mjs", "kernel.mjs", "store.mjs", "trust.mjs", "engine.mjs"].map(mod));
  const app = await P.loadArchive(new Uint8Array(await readFile(join(dir, "room-kernel.holo"))));
  if (!app.identities?.verified) throw new Error("the room kernel holo did not verify");
  const kernel = kn.kernel((q) => app.dispatch(q)), hash = (b) => P.blake3(b), hex = ev.hex;
  const people = [], link = new Map();
  /** a person with a real engine; fetch asks the people it reaches, and with relay a forwarding peer may fetch one hop on (transport.mjs at 909cba3) */
  async function person(name, { kernelFor = kernel } = {}) {
    const own = { identity: crypto.getRandomValues(new Uint8Array(32)), ...(await tr.newDeviceKey()) }, book = tr.deviceBook({ hash, own }), store = st.memoryStore(hash);
    const p = { name, own, book, store, id: own.identity, out: [], rc: [], seen: new Set(), forwarding: false };
    const held = async (q, a) => q.engine.rooms().some((r) => q.engine.carries(r, a)) ? q.store.get(a) : null;
    const get = async (q, a, relay) => { let b = await held(q, a); const room = q.engine.rooms().find((r) => q.engine.carries(r, a));
      if (!b && relay && room && q.forwarding && await q.engine.mayForward(room, { consented: true, directPath: false })) for (const x of link.get(q) || []) if (x !== p && !b) b = await get(x, a, false);
      return b && hex(hash(b)) === hex(a) ? b : null; };
    p.fetch = async (a) => { for (const relay of [false, true]) for (const q of link.get(p) || []) { const b = await get(q, a, relay); if (b) return b; } return null; };
    p.engine = en.open({ identity: own.identity, device: book.device, kernel: kernelFor, hash, store, signer: book, verdict: book.verdict, transport: { announce: async (m) => { p.out.push(m); }, fetch: (a) => p.fetch(a), receipt: (r) => p.rc.push(r) } });
    people.push(p); for (const x of people) for (const y of people) if (x !== y) x.book.introduce(hex(y.own.identity), hex(y.own.rawKey));
    return p;
  }
  /** who reaches whom, both ways; everyone reaches everyone unless set */
  const reach = (pairs) => { link.clear(); for (const [a, b] of pairs) { link.set(a, [...(link.get(a) || []), b]); link.set(b, [...(link.get(b) || []), a]); } };
  const all = () => { if (!link.size) for (const x of people) link.set(x, people.filter((y) => y !== x)); };
  /** passes every announced event to the people each reaches, and on, as members relay what they admit */
  const sync = async () => { all(); for (let i = 0; i < 6; i++) for (const x of people) for (const m of x.out.splice(0)) for (const y of link.get(x) || []) {
    const r = await y.engine.receive(m); if (r.admitted && !y.seen.has(hex(m.address))) { y.seen.add(hex(m.address)); y.out.push(m); } }
    for (let i = 0; i < 4; i++) for (const x of people) for (const r of x.rc.splice(0)) for (const y of link.get(x) || []) if (await y.engine.receiveReceipt(r)) y.rc.push(r); };   // receipts travel like events, relayed when they moved a marker
  const why = async (f) => { try { await f(); return "no refusal"; } catch (e) { return e.reason || "THREW " + e.message; } };
  const text = (b) => b && (ct.decodeContent(b) || {}).text;
  return { ev, ct, kernel, hash, hex, person, reach, sync, why, text, reset: () => { people.length = 0; link.clear(); }, T: (t) => new TextEncoder().encode(t), people };
}

export function counter() { let pass = 0, fail = 0;
  return { ok: (n, c, x) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + n + (x !== undefined && !c ? "  " + JSON.stringify(x) : "")); return !!c; },
    done: () => { console.log(`${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0; } }; }
