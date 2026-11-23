// Read receipts (uor-comms #41) and reachability (#42) between three browsers, and a store kept across reloads with its read marker.
// Usage: node receipts.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect, group } = require('./lib/check.cjs');
const fs = require('fs'), path = require('path');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  const tk = (P, t) => P.E(t => { const r = S.rooms.find(x => x.ev.some(e => e.body === t)), e = r.ev.find(x => x.body === t), h = tick(e), d = document.createElement('div'); d.innerHTML = h; const s = d.querySelector('svg');
    return { rd: (e.rd || []).map(x => U[EN.who.get(x)].n), all: !!e.rdAll, tick: s ? s.getAttribute('aria-label') : '', hi: !!s && s.classList.contains('hi') }; }, t);   // the tick as tick() draws it
  const info = (P, t) => P.E(t => { const r = S.rooms.find(x => x.ev.some(e => e.body === t)); openRoom(r.id); whyDlg(r.ev.find(e => e.body === t), 'info'); const x = document.querySelector('#scrim').innerText; closeOverlay(); return x; }, t);
  const say = (P, room, t) => P.E(([room, t]) => { openRoom(S.rooms.find(room === 'dm' ? (r => r.dm) : (r => !r.dm)).id); document.querySelector('#ta').value = t; send(); }, [room, t]);
  const badge = (P, room) => P.E(room => { const r = S.rooms.find(room === 'dm' ? (x => x.dm) : (x => !x.dm)), b = document.querySelector(`#rooms .ri[data-room="${r.id}"] .badge:not(.dot)`); return b ? [b.textContent, b.getAttribute('aria-label')] : null; }, room);
  S0.block('A', 'C');
  try {
    const A = await S0.open({ name: 'Ada', label: 'A' }), B = await S0.open({ name: 'Ben', label: 'B' }), Cm = await S0.open({ name: 'Cam', label: 'C' }); all.push(A, B, Cm);
    ok('the pin is the one with receipts and reachability', await A.E(() => typeof EN.me.engine.markRead === 'function' && typeof EN.me.transport.reachability === 'function'));
    await connect(A, B, 'Ada', 'Ben'); const aid = await B.E(() => Object.keys(U).find(k => U[k].n === 'Ada')), cid = await connect(B, Cm, 'Ben', 'Cam');
    await group(B, [aid, cid], [A, Cm], 'Three');
    // a direct chat: Ben reads, Ada sees who has read it; tickShown with the engine's true inputs
    await B.E(() => { S.cur = null; drawRoom(); }); await say(A, 'dm', 'Read me, Ben.');
    await W(B, () => S.rooms.find(r => r.dm).ev.some(e => e.body === 'Read me, Ben.'));
    ok('before Ben looks, nobody has read it: one tick, delivery unknown', JSON.stringify(await tk(A, 'Read me, Ben.')) === JSON.stringify({ rd: [], all: false, tick: 'Sent', hi: false }), await tk(A, 'Read me, Ben.'));
    await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('Ben opens the chat with the message on screen: Ada learns he has read it (engine.readers)', await W(A, () => { const e = S.rooms.find(r => r.dm).ev.find(x => x.body === 'Read me, Ben.'); return e.rd && e.rd.length === 1 && e.rdAll; }), await tk(A, 'Read me, Ben.'));
    ok('read implies delivered: Ben has read it, so it shows read (tickShown(4, delivery known, read known)), the read colour', JSON.stringify(await tk(A, 'Read me, Ben.')) === JSON.stringify({ rd: ['Ben'], all: true, tick: 'Read', hi: true }) && await A.E(() => KNOWS.delivery === false && TICK[tickShown(4, 1, 1)] === 'accent' && TICK[tickShown(2, KNOWS.delivery, KNOWS.read)] === 'one'), await tk(A, 'Read me, Ben.'));
    const ia = await info(A, 'Read me, Ben.'); ok('Message info lists Ben, by the name Ada gave, and says the engine gives no time', /Read by\s*B?\s*Ben/.test(ia) && /does not say when/.test(ia), ia);
    ok('the chat-list preview shows the same tick on the last message (RoomList.previewTicks)', await A.E(() => { const r = S.rooms.find(x => x.dm), row = document.querySelector(`#rooms .ri[data-room="${r.id}"] .p .tk`); return !!row && row.classList.contains('hi'); }));
    // a group: some readers, then all
    await Cm.E(() => { S.cur = null; drawRoom(); }); await B.E(() => { S.cur = null; drawRoom(); }); await say(A, 'grp', 'Group, read this.');
    await W(B, () => S.rooms.find(r => !r.dm).ev.some(e => e.body === 'Group, read this.')); await W(Cm, () => S.rooms.find(r => !r.dm).ev.some(e => e.body === 'Group, read this.'), null, 30000);
    await B.E(() => openRoom(S.rooms.find(r => !r.dm).id));
    ok('a group: Ben has read it, Cam not yet: Ada\'s info lists Ben only, and it is not read by all', await W(A, () => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Group, read this.'); return e.rd && e.rd.length === 1 && !e.rdAll; }) && !/Cam/.test((await info(A, 'Group, read this.')).split('Read by')[1] || ''), await tk(A, 'Group, read this.'));
    ok('some but not all have read it: two ticks (delivered to Ben), no read colour', JSON.stringify(await tk(A, 'Group, read this.')) === JSON.stringify({ rd: ['Ben'], all: false, tick: 'Delivered', hi: false }), await tk(A, 'Group, read this.'));
    await Cm.E(() => openRoom(S.rooms.find(r => !r.dm).id));
    ok('Cam reads it too: read by all, through Ben (Ana and Cam have no direct path; Ada has not named Cam): the read colour', await W(A, () => S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Group, read this.').rdAll) && (x => x.rd.length === 2 && x.rd.includes('Ben') && x.all && x.tick === 'Read' && x.hi)(await tk(A, 'Group, read this.')), await tk(A, 'Group, read this.'));
    // unread counts from engine.unread over the whole room, past one window
    await A.E(() => { S.cur = null; drawRoom(); drawList(); });
    await B.E(async () => { const r = S.rooms.find(x => x.dm), e = EN.me.engine; for (let i = 0; i < 60; i++) await engOp(() => e.send(r.room, EN.lib.ct.encodeContent({ text: `Count #${i}.`, sent: Date.now() + i }))); });
    ok('60 unread in the direct chat: the badge says 60 exactly, no plus (RoomList.badgeNumber, badgePlus over engine.unread)', await W(A, () => { const r = S.rooms.find(x => x.dm), b = document.querySelector(`#rooms .ri[data-room="${r.id}"] .badge:not(.dot)`); return b && b.textContent === '60' && !/or more/.test(b.getAttribute('aria-label')); }, null, 60000), await badge(A, 'dm'));
    await say(B, 'grp', '@Ada look here'); await A.E(() => { S.cur = null; drawRoom(); });
    ok('a mention from the engine\'s count marks the group with @', await W(A, () => { const r = S.rooms.find(x => !x.dm); return r.uc && r.uc.mentions >= 1 && /@/.test(document.querySelector(`#rooms .ri[data-room="${r.id}"] .badge`).textContent); }), await badge(A, 'grp'));
    await A.E(() => { const r = S.rooms.find(x => !x.dm); chatMenu([r], 10, 10); }); await sleep(200);
    ok('the chat menu offers Mark as read, and no Mark as unread (a marker only moves forward)', await A.E(() => !!document.querySelector('#menu [data-c="read"]') && !/Mark as unread/.test(document.querySelector('#menu').innerText)));
    await A.page.click('#menu [data-c="read"]'); ok('Mark as read: the engine count goes to 0 without opening the chat', await W(A, () => { const r = S.rooms.find(x => !x.dm); return r.uc.count === 0 && !document.querySelector(`#rooms .ri[data-room="${r.id}"] .badge:not(.dot)`); }));
    await A.E(() => openRoom(S.rooms.find(r => r.dm).id)); await A.E(() => drawTimeline(true));
    ok('opening the direct chat at its newest messages marks it read: 0', await W(A, () => S.rooms.find(x => x.dm).uc.count === 0));
    await A.page.reload(); await W(A, () => EN.ready === 1, null, 60000); await sleep(1000);
    ok('after a reload the marker is kept: still 0 unread in both chats', await A.E(() => S.rooms.every(r => !r.uc || r.uc.count === 0)));
    // Send read receipts off
    await B.E(() => { setTab('you'); settings('privacy'); }); await sleep(300);
    ok('Privacy: Send read receipts, on by default, saying that off also hides others\' receipts from you and leaves unread counts', await B.E(() => { const t = document.querySelector('#you').innerText; return /Send read receipts/.test(t) && /nobody sees when you have read/.test(t) && /you do not see when others have read yours/.test(t) && /Unread counts stay/.test(t) && S.set.rcSend === true; }));
    await B.page.click('#you [data-sw2="rcSend"]'); await B.E(() => { setTab('chats'); S.cur = null; drawRoom(); });
    await say(A, 'dm', 'Quietly read.'); await W(B, () => S.rooms.find(r => r.dm).ev.some(e => e.body === 'Quietly read.')); await B.E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(4000);
    ok('Ben reads with receipts off: Ada does not learn it, and her tick stays one tick, not read', (await tk(A, 'Quietly read.')).rd.length === 0 && !/Read/.test((await tk(A, 'Quietly read.')).tick) && !(await tk(A, 'Quietly read.')).hi, await tk(A, 'Quietly read.'));
    ok('Ben\'s own count still clears on his device', await W(B, () => S.rooms.find(r => r.dm).uc.count === 0));
    await say(B, 'dm', 'Ben with receipts off.'); await A.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('the engine still reports Ada\'s marker on Ben\'s message', await W(B, () => { const e = S.rooms.find(r => r.dm).ev.find(x => x.body === 'Ben with receipts off.'); return e.rd && e.rd.length === 1; }));
    await sleep(500); const off = await tk(B, 'Ben with receipts off.');
    ok('HM-FEA-072: with his receipts off Ben sees no read tick from Ada', !/Read/.test(off.tick) && !off.hi, off);
    const io = await info(B, 'Ben with receipts off.');
    ok('and Message info shows no Read by, saying his receipts are off', !/Read by/.test(io) && /read receipts are off/.test(io), io);
    ok('his unread counts do not change with it', await B.E(() => S.rooms.find(r => r.dm).uc.count === 0));
    await B.E(() => { S.set.rcSend = true; applySet(); }); await sleep(500);
    ok('turned back on, at once with no reload: Ben sees Ada\'s read tick again', /Read/.test((await tk(B, 'Ben with receipts off.')).tick), await tk(B, 'Ben with receipts off.'));
    const ion = await info(B, 'Ben with receipts off.');
    ok('and Read by lists Ada again', /Read by\s*A?\s*Ada/.test(ion), ion);
    await say(A, 'dm', 'Read again.'); await W(B, () => S.rooms.find(r => r.dm).ev.some(e => e.body === 'Read again.')); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('and Ada sees Ben\'s read tick again on what he reads now', await W(A, () => { const e = S.rooms.find(r => r.dm).ev.find(x => x.body === 'Read again.'); return e && e.rd && e.rd.length === 1; }, null, 20000) && /Read/.test((await tk(A, 'Read again.')).tick), await tk(A, 'Read again.'));
    // reachability, per member
    await A.E(() => openRoom(S.rooms.find(r => !r.dm).id)); await sleep(1500);
    const line = () => A.E(() => document.querySelector('#banner').hidden ? '' : document.querySelector('#bannerText').textContent);
    ok('reachability: Ben direct, Cam only through members', await A.E(() => { const m = EN.me.transport.reachability(R(S.cur).room); return Object.values(m).sort().join() === 'direct,members'; }));
    ok('the line says some people are reachable only through other members, without promising they are reached', /not connected to this browser/.test(await line()) && /if that member reaches them/.test(await line()), await line());
    await A.E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(300);
    ok('everyone in the direct chat reachable directly: no line', await line() === '', await line());
    await B.E(() => EN.me.transport.stop()); await A.E(() => openRoom(S.rooms.find(r => !r.dm).id));
    ok('nobody connected: "Nobody in this chat is connected right now: messages wait until someone is"', await W(A, () => !document.querySelector('#banner').hidden && /Nobody in this chat is connected right now: messages wait until someone is/.test(document.querySelector('#bannerText').textContent), null, 30000), await line());
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000); ok('Ben back: the line changes again', await W(A, () => /not connected to this browser/.test(document.querySelector('#bannerText').textContent), null, 30000), await line());
    for (const [n, p] of [['A', A], ['B', B], ['C', Cm]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); ok(`${n}: no console errors`, !p.errors.length, p.errors); }
    for (const p of all.splice(0)) await p.ctx.close();
    // a store made under the Prism ID keeps its chats and a read marker across a reload (a store from before Prism ID starts fresh: prism.cjs)
    const O = await S0.open({ name: 'Old' }); all.push(O);
    await O.E(async () => { const e = EN.me.engine, g = await e.createRoom(); for (let i = 0; i < 5; i++) await e.send(g, EN.lib.ct.encodeContent({ text: 'Kept ' + i, sent: Date.now() })); });
    await O.page.reload(); await W(O, () => EN.ready === 1, null, 60000); await sleep(800);
    const up = await O.E(() => ({ kept: S.rooms[0] && S.rooms[0].ev.filter(e => /^Kept /.test(e.body)).length, name: U.me.n }));
    ok('a reload keeps every chat, message and the name', up.kept === 5 && up.name === 'Old', up);
    await O.E(() => { openRoom(S.rooms[0].id); drawTimeline(true); }); await sleep(800); await O.page.reload(); await W(O, () => EN.ready === 1, null, 60000);
    ok('the store keeps a read marker across a reload', await O.E(async () => (await EN.me.kept.marks()).length === 1));
    ok('no console errors through the reloads', !O.errors.length, O.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
