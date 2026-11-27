// The engine as the page relies on it, with real engines and kernels in Node: room settings, newer content, and the member relay.
// Usage: node unit-engine.mjs [engine dir]   (default: the page's pin, downloaded and checked)
import { load, counter } from "./lib/engines.mjs";
const E = await load(process.argv[2]), { ok, done } = counter(), { ct, hash, hex, why, text, T } = E;

{ // room settings
  const A = await E.person("Ada"), B = await E.person("Ben");
  const g = await A.engine.createRoom(); await A.engine.invite(g, B.id); await E.sync(); await B.engine.join(g); await E.sync();
  const s0 = await B.engine.state(g);
  ok("settings defaults: no name, description or picture; invited only; not direct", s0.name === null && s0.description === null && s0.picture === null && s0.open === false && s0.direct === false, s0);
  ok("settings defaults: invite and send 0; the rest 50", JSON.stringify(s0.power) === JSON.stringify({ invite: 0, kick: 50, ban: 50, unban: 50, send: 0, setPower: 50, redact: 50, settings: 50 }), s0.power);
  ok("mayChangeSetting name: the creator (100) yes, a power-0 member no", await A.engine.mayChangeSetting(g, "name", null) === true && await B.engine.mayChangeSetting(g, "name", null) === false);
  const asked = await A.engine.mayChangeSetting(g, "name", T("asked only"));
  ok("mayChangeSetting stores nothing: asking with bytes gives the same answer and leaves the store as it was", asked === true && !(await A.store.has(hash(T("asked only")))));
  ok("a power-0 member's change is refused: needs power", (await why(() => B.engine.changeSetting(g, "name", T("x")))) === "needs power");
  ok("a power above one's own is refused: not allowed", (await why(() => A.engine.changeSetting(g, "power.kick", 101))) === "not allowed");
  const pic = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5]);
  await A.engine.changeSetting(g, "name", T("Café ☕")); await A.engine.changeSetting(g, "description", T("about things")); await A.engine.changeSetting(g, "picture", pic); await E.sync();
  for (const [n, p] of [["Ada", A], ["Ben", B]]) { const s = await p.engine.state(g); ok(n + ": the name, description and picture addresses", hex(s.name) === hex(hash(T("Café ☕"))) && hex(s.description) === hex(hash(T("about things"))) && hex(s.picture) === hex(hash(pic))); }
  const s = await B.engine.state(g);
  ok("Ben gets the name bytes through content(), served by Ada", new TextDecoder().decode(await B.engine.content(s.name) || new Uint8Array()) === "Café ☕");
  ok("Ben gets the picture bytes through content()", ((await B.engine.content(s.picture)) || []).length === pic.length);
  ok("each change is an event of action 10 in the timeline", B.engine.timeline(g, { limit: 50 }).events.filter((e) => e.action === 10).length === 3);
  await A.engine.changeSetting(g, "power.kick", 0); await E.sync(); ok("a power change reaches Ben's state", (await B.engine.state(g)).power.kick === 0);
  const d = await A.engine.createDirect(B.id); await E.sync();
  ok("direct: the name may change", (await why(() => A.engine.changeSetting(d, "name", T("us")))) === "no refusal");
  ok("direct: open and powers are refused", (await why(() => A.engine.changeSetting(d, "open", true))) !== "no refusal" && (await why(() => A.engine.changeSetting(d, "power.kick", 0))) !== "no refusal");
}
{ // newer content: Ada's kernel is told to take version-2 content, as a newer engine's would; Ben's is the published one
  E.reset(); const A = await E.person("Ana"), B = await E.person("Bo");
  const g = await A.engine.createRoom(); await A.engine.invite(g, B.id); await E.sync(); await B.engine.join(g); await E.sync();
  const fut = ct.encodeContent({ text: "from the future", sent: Date.now() }); fut[0] = 2;
  const c0 = E.kernel.content; E.kernel.content = async (b) => b[0] === 2 ? "message" : c0(b);
  await A.engine.send(g, fut); E.kernel.content = c0; await E.sync();
  const t6 = B.engine.timeline(g, { limit: 50 }).events.filter((e) => e.action === 6).pop(); await B.engine.content(t6.content);
  ok("the kernel answers newer for version 2", (await E.kernel.content(fut)) === "newer");
  const u = (await B.engine.messages(g, { limit: 50 })).messages.find((m) => m.unknown);
  ok("messages() lists it as unknown, with version and kind, and no text", !!u && u.version === 2 && u.kind === 1 && u.text === undefined, u);
  ok("the published engine never sends it: send refuses with content", (await why(() => B.engine.send(g, fut))) === "content");
  ok("a version-1 message beside it reads as usual", (await why(() => B.engine.send(g, ct.encodeContent({ text: "now", sent: Date.now() })))) === "no refusal" && (await B.engine.messages(g, { limit: 50 })).messages.some((m) => m.text === "now"));
}
{ // the member relay: Ana and Cam reach only Ben (the fetch path stands in for transport.mjs at 909cba3; the real transport runs in relay.cjs)
  E.reset(); const A = await E.person("Ana"), B = await E.person("Ben"), C = await E.person("Cam"), D = await E.person("Dee");
  E.reach([[A, B], [B, C], [A, D]]);
  const g = await B.engine.createRoom(); await B.engine.invite(g, A.id); await B.engine.invite(g, C.id); await E.sync(); await A.engine.join(g); await C.engine.join(g); await E.sync();
  ok("relay setup: Ana, Ben and Cam joined; Ana and Cam have no direct path", A.engine.members(g).filter((m) => m.status === 2).length === 3);
  const send = async (p, t) => { const before = new Set(p.engine.eventsOf(g).map((e) => hex(e.address))); await p.engine.send(g, ct.encodeContent({ text: t, sent: Date.now() })); await E.sync();
    return E.ev.decode(p.engine.eventsOf(g).find((x) => !before.has(hex(x.address))).bytes).content; };
  const c1 = await send(C, "from Cam");
  ok("events cross through Ben: Ana holds Cam's message event", A.engine.timeline(g, { limit: 50 }).events.some((t) => hex(t.content) === hex(c1)));
  ok("Ben not forwarding: Ana cannot get the text", (await A.engine.content(c1)) == null);
  ok("mayForward: a joined member, consenting, no direct path: yes", await B.engine.mayForward(g, { consented: true, directPath: false }) === true);
  ok("mayForward: without consent, or with a direct path: no", await B.engine.mayForward(g, { consented: false, directPath: false }) === false && await B.engine.mayForward(g, { consented: true, directPath: true }) === false);
  ok("mayForward: someone who does not hold the room: no", await D.engine.mayForward(g, { consented: true, directPath: false }) === false);
  B.forwarding = true;
  ok("Ben forwarding: Ana gets Cam's text through him, checked against its address", text(await A.engine.content(c1)) === "from Cam");
  ok("forwarding kept no copy in Ben's store", !(await B.store.has(c1)));
  const a1 = await send(A, "from Ana"); ok("and the other way", text(await C.engine.content(a1)) === "from Ana" && !(await B.store.has(a1)));
  B.forwarding = false; const c2 = await send(C, "from Cam, stopped"); ok("Ben stops: Ana has the event, not the text", (await A.engine.content(c2)) == null);
}
{ // read receipts (uor-comms #41): markRead, readers, unread over the whole room, sendReceipts off
  E.reset(); const A = await E.person("Ana"), B = await E.person("Ben"), C = await E.person("Cam");
  const g = await A.engine.createRoom(); for (const p of [B, C]) await A.engine.invite(g, p.id); await E.sync(); await B.engine.join(g); await C.engine.join(g); await E.sync();
  const sendAll = async (p, n, t) => { for (let i = 0; i < n; i++) await p.engine.send(g, ct.encodeContent({ text: t + i, sent: Date.now() + i })); await E.sync();
    for (const q of E.people) for (const ev of q.engine.timeline(g, { limit: 1000 }).events) if (ev.action === 6) await q.engine.content(ev.content); };
  await sendAll(A, 1, "read me ");
  const last = (p) => p.engine.timeline(g, { limit: 1 }).events[0].address;
  ok("before anyone reads, readers is empty", A.engine.readers(g, last(A)).length === 0);
  ok("Ben marks read: true, and Ana learns it through the receipt (readers)", await B.engine.markRead(g, last(B)) === true && (await E.sync(), A.engine.readers(g, last(A)).join() === hex(B.id)));
  ok("a marker only moves forward: marking the same event again answers false", await B.engine.markRead(g, last(B)) === false);
  ok("Cam learns Ben's receipt too, relayed like events", C.engine.readers(g, last(C)).includes(hex(B.id)));
  ok("readers leaves the asker out", !A.engine.readers(g, last(A)).includes(hex(A.id)));
  await sendAll(A, 120, "many ");
  const u = await C.engine.unread(g);
  ok("unread over the whole room, past one page of 50: Cam has 121", u.count === 121 && u.missing === 0, u);
  await A.engine.send(g, ct.encodeContent({ text: "@Cam look", sent: Date.now(), mentions: [C.id] })); await E.sync(); for (const ev of C.engine.timeline(g, { limit: 5 }).events) if (ev.action === 6) await C.engine.content(ev.content);
  ok("a mention counts in mentions", (await C.engine.unread(g)).mentions === 1);
  await C.engine.markRead(g, last(C)); ok("Cam marks the newest read: 0 unread", (await C.engine.unread(g)).count === 0);
  B.engine.sendReceipts(false); await sendAll(A, 1, "quiet "); await B.engine.markRead(g, last(B)); await E.sync();
  ok("Ben with receipts off: his own count clears, Ana does not learn it", (await B.engine.unread(g)).count === 0 && !A.engine.readers(g, last(A)).includes(hex(B.id)));
  ok("unknown event and unknown room are refused", (await why(() => A.engine.markRead(g, new Uint8Array(32)))) === "unknown event" && (await why(() => A.engine.unread(new Uint8Array(32)))) === "unknown room");
}
{ // group previews and open rooms (uor-comms decision 23): engine.preview answers four fields only; an open room's events let a non-member join; an invite-only room does not
  E.reset(); const A = await E.person("Ada"), B = await E.person("Ben"), D = await E.person("Dan");
  {
    E.reach([[A, B]]); const g = await A.engine.createRoom(); await A.engine.invite(g, B.id); await E.sync(); await B.engine.join(g); await E.sync();
    await A.engine.changeSetting(g, "name", T("Open house")); await A.engine.changeSetting(g, "open", true); await A.engine.send(g, ct.encodeContent({ text: "for members", sent: Date.now() })); await E.sync();
    const p = await A.engine.preview(g);
    ok("preview: name, picture, members, open, and whether the room takes asks to join and whether it is a space (the engine's Phase 2 work); no messages, no member list", JSON.stringify(Object.keys(p).sort()) === JSON.stringify(["asking", "members", "name", "open", "picture", "space"]) && p.asking === false && p.space === false && new TextDecoder().decode(p.name) === "Open house" && p.members === 2 && p.open === true && p.picture === null, p);
    ok("preview of a room this device does not hold: null", await D.engine.preview(g) === null);
    ok("Dan, who does not hold the room, cannot join it: unknown room", (await why(() => D.engine.join(g))) === "unknown room");
    for (const m of A.engine.eventsOf(g)) await D.engine.receive(m);   // what transport.hold makes a peer share, for an open room only
    ok("holding an open room's events, Dan joins without an invitation", (await why(() => D.engine.join(g))) === "no refusal" && D.engine.members(g).some((m) => m.member === hex(D.id) && m.status === 2));
    const h = await A.engine.createRoom(); await A.engine.invite(h, B.id); await E.sync(); await B.engine.join(h); await E.sync();
    for (const m of A.engine.eventsOf(h)) await D.engine.receive(m);
    ok("even holding an invite-only room's events, Dan's join is refused: closed", (await why(() => D.engine.join(h))) === "closed");
    ok("an invite-only room's preview says it is not open", (await A.engine.preview(h)).open === false);
  } }
done();
