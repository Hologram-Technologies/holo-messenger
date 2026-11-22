// Soft-fail (uor-comms #44): a message Ben writes as Ada bans him, citing the room before the ban, is admitted on every browser
// but marked softFailed by timeline(): the chat does not show it and the unread count leaves it out. Usage: node softfail.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }), Cm = await S0.open({ name: 'Cam' }); all.push(A, B, Cm);
    const bid = await connect(A, B, 'Ada', 'Ben'), cid = await connect(A, Cm, 'Ada', 'Cam'); await group(A, [bid, cid], [B, Cm], 'Trio');
    const say = (P, t) => P.E(t => { openRoom(S.rooms.find(r => !r.dm).id); document.querySelector('#ta').value = t; send(); }, t);
    const has = (P, t) => W(P, t => S.rooms.find(r => !r.dm).ev.some(e => e.body === t), t);
    await say(B, 'Before the ban.'); ok('Ben\'s message before the ban reaches Ada and Cam', await has(A, 'Before the ban.') && await has(Cm, 'Before the ban.'));
    await Cm.E(() => { S.cur = null; drawRoom(); });   // Cam has no chat open, so nothing new is marked read
    const bh = await B.E(() => EN.me.hex);
    await B.E(() => EN.me.transport.stop()); await W(A, h => !EN.me.transport.peers().includes(h), bh, 30000); await W(Cm, h => !EN.me.transport.peers().includes(h), bh, 30000);   // Ben's browser leaves the network
    await A.E(b => engAct('the ban', () => EN.me.engine.ban(S.rooms.find(r => !r.dm).room, engId(b))), bid);
    ok('the ban reaches Cam', await W(Cm, h => EN.me.engine.members(S.rooms.find(r => !r.dm).room).some(m => m.member === h && m.status === 4), bh));
    await say(B, 'Written as the ban was.'); await sleep(500);   // Ben has not heard the ban: his message cites the room before it
    const evs = await B.E(() => EN.me.engine.eventsOf(S.rooms.find(r => !r.dm).room).map(m => ({ address: [...m.address], bytes: [...m.bytes], signature: [...m.signature] })));
    const take = P => P.E(async evs => { const room = S.rooms.find(r => !r.dm).room, out = []; for (const m of evs) out.push((await EN.me.engine.receive({ address: Uint8Array.from(m.address), bytes: Uint8Array.from(m.bytes), signature: Uint8Array.from(m.signature) })).admitted); await engSync(); return out.filter(Boolean).length; }, evs);
    const before = await Cm.E(() => S.rooms.find(r => !r.dm).uc.count);
    console.log(`  admitted from Ben's store: Ada ${await take(A)}, Cam ${await take(Cm)}`);   // what the transport would carry once Ben is back, given to the engine directly (engine.receive)
    const state = P => P.E(() => { const r = S.rooms.find(x => !x.dm), tl = EN.me.engine.timeline(r.room, { limit: 1000 }).events; const sf = tl.filter(t => t.softFailed).map(t => EN.lib.ev.hex(t.address)); return { soft: sf.length, shown: r.ev.some(e => sf.includes(e.addr) || e.body === 'Written as the ban was.'), rows: r.ev.length, uc: r.uc && r.uc.count }; });
    for (const [n, P] of [['Ada', A], ['Cam', Cm]]) { const s = await state(P);
      ok(`${n}: the engine admits Ben's message and timeline() marks it softFailed`, s.soft === 1, s);
      ok(`${n}: the chat does not show it`, !s.shown, s); }
    const cs = await state(Cm); ok('Cam: the unread count leaves it out', cs.uc === before, { before, after: cs });
    ok('Ben\'s message from before the ban still shows', await A.E(() => S.rooms.find(r => !r.dm).ev.some(e => e.body === 'Before the ban.')));
    await say(A, 'After the ban.'); ok('a message from Ada after it shows on Cam\'s page and counts as unread', await has(Cm, 'After the ban.') && await W(Cm, n => S.rooms.find(r => !r.dm).uc.count === n + 1, before), await state(Cm));
    for (const [n, p] of [['A', A], ['C', Cm]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
