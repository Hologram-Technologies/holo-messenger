// Typing notices (uor-comms #33) and content of a newer version or kind, between three browsers. Usage: node typing.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 412, h: 860, touch: true }), Cm = await S0.open({ name: 'Cam' }); all.push(A, B, Cm); const { page, E } = A;
    const bid = await connect(A, B, 'Ada', 'Ben'), cid = await connect(A, Cm, 'Ada', 'Cam'), gid = await group(A, [bid, cid], [B, Cm], 'Crew'), did = await E(b => S.rooms.find(r => r.dm === b).id, bid);
    await E(id => openRoom(id), gid); await sleep(500);
    const sub = () => E(() => document.querySelector('#sub').textContent), row = id => E(id => (document.querySelector(`#rooms .ri[data-room="${id}"] .ty`) || {}).textContent || '', id);
    const empty = P => P.E(() => { const t = document.querySelector('#ta'); t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); });
    await B.E(() => openRoom(S.rooms.find(r => !r.dm).id)); await B.page.type('#ta', 'Hel');
    ok('Ben types: Ada sees "Ben is typing…" under the name, with the name she gave', await W(A, () => document.querySelector('#sub').textContent === 'Ben is typing…', null, 10000), await sub());
    ok('and in the group\'s row of her list, in place of the preview', await row(gid) === 'Ben is typing…', await row(gid));
    ok('Ben\'s own page never says he is typing', await B.E(() => !/typing/.test(document.querySelector('#sub').textContent)));
    await Cm.E(() => openRoom(S.rooms.find(r => !r.dm).id)); await Cm.page.type('#ta', 'Hi');
    ok('Cam types too: two names (Layout.headerLine)', await W(A, () => /^(Ben and Cam|Cam and Ben) are typing…$/.test(document.querySelector('#sub').textContent), null, 10000), await sub());
    await E(() => { S.set.tyShow = false; applySet(); drawSub(); drawList(); }); ok('Show typing notices off: the count, never names', await sub() === '3 people' && await row(gid) === '');
    await E(() => { S.set.tyShow = true; applySet(); drawSub(); });
    await Cm.E(() => { document.querySelector('#ta').value = 'Hi all'; send(); });
    ok('Cam sends: his notice is off at once, Ben\'s stays', await W(A, () => document.querySelector('#sub').textContent === 'Ben is typing…', null, 5000), await sub());
    const t0 = Date.now();
    ok('Ben stops typing: the notice runs out after about 6 seconds', await W(A, () => document.querySelector('#sub').textContent === '3 people', null, 12000) && Date.now() - t0 > 2000, [await sub(), Date.now() - t0]);
    await B.page.type('#ta', 'lo'); await W(A, () => /Ben is typing/.test(document.querySelector('#sub').textContent), null, 8000);
    let renew = true; for (let i = 0; i < 4; i++) { await B.page.type('#ta', 'o'); await sleep(2000); if (!/Ben is typing/.test(await sub())) renew = false; }
    ok('a notice renewed while he keeps typing stays past 6 seconds', renew, await sub());
    await empty(B); ok('Ben empties the box: the notice goes off at once', await W(A, () => document.querySelector('#sub').textContent === '3 people', null, 3000), await sub());
    await B.E(() => { S.set.tySend = false; applySet(); }); await B.page.type('#ta', 'quiet'); await sleep(2500);
    ok('Send typing notices off: Ben types and Ada sees nothing', await sub() === '3 people', await sub());
    await B.E(() => { S.set.tySend = true; applySet(); }); await empty(B);
    await E(id => openRoom(id), did); await B.E(() => openRoom(S.rooms.find(r => r.dm).id)); await B.page.type('#ta', 'x');
    ok('in a direct chat: "typing…" with no name', await W(A, () => document.querySelector('#sub').textContent === 'typing…', null, 8000), await sub());
    ok('nothing is stored: no event for typing', await E(id => !EN.me.engine.eventsOf(R(id).room).some(m => EN.lib.ev.decode(m.bytes).action > 10), did)); await empty(B);
    // a newer peer's message: Ben's kernel is told to take version-2 content, as a newer engine's would; Ada's engine lists it as unknown
    const sent = await B.E(async () => { const r = S.rooms.find(x => !x.dm), k = EN.lib.kernel, c0 = k.content, b = EN.lib.ct.encodeContent({ text: 'from the future', sent: Date.now() }); b[0] = 2;
      k.content = async x => x[0] === 2 ? 'message' : c0(x); try { await EN.me.engine.send(r.room, b); return 'sent'; } catch (e) { return e.reason || String(e); } finally { k.content = c0; } });
    ok('setup: a newer peer\'s message is in the group', sent === 'sent', sent); await E(id => openRoom(id), gid);
    ok('Ada draws it as the placeholder (Timeline.unsupportedShown), never its text', await W(A, () => { const e = R(S.cur).ev.find(x => x.unk && x.addr); if (!e) return false; const b = document.querySelector(`.msg[data-id="${e.id}"] .bub`); return !!b && b.classList.contains('uns') && /cannot be shown/.test(b.innerText) && !/from the future/.test(document.querySelector('#tl').innerText); }, null, 20000));
    ok('its row in the list says it cannot be shown', /Message cannot be shown/.test(await E(id => document.querySelector(`#rooms .ri[data-room="${id}"]`).innerText, gid)));
    const ref = await E(async () => { const b = EN.lib.ct.encodeContent({ text: 'x', sent: Date.now() }); b[0] = 2; try { await EN.me.engine.send(R(S.cur).room, b); return 'sent'; } catch (e) { return [e.reason, engSay(e)[0]]; } });
    ok('this engine never sends such content: send refuses it with "content", in plain words', Array.isArray(ref) && ref[0] === 'content' && /refused the message's content/.test(ref[1]), ref);
    await page.reload(); await W(A, () => EN.ready === 1, null, 60000); await E(id => openRoom(id), gid); await sleep(500);
    ok('after a reload the placeholder is still there', await E(() => R(S.cur).ev.some(x => x.unk && x.addr)));
    for (const [nm, P] of [['A', A], ['B', B]]) { const x = await P.nox(); ok(`${nm}: no sideways scroll`, !x.length, x); }
    ok('no console errors', !A.errors.length && !B.errors.length && !Cm.errors.length, [A.errors, B.errors, Cm.errors]);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
