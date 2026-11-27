// Groups between three browsers: introductions, invitations while connected, content limits, sending while someone is away, and removal and ban
// shown to the person removed. Usage: node groups.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 412, h: 860, touch: true }), Cm = await S0.open({ name: 'Cam' }); all.push(A, B, Cm); const { E } = A;
    ok('the notice names 4,096 bytes as a message\'s limit', await E(() => /4,096 bytes/.test(ENGHONEST.join(' '))));
    const [ah, bh, ch] = await Promise.all([A, B, Cm].map(p => p.E(() => EN.me.hex)));
    const bid = await connect(A, B, 'Ada', 'Ben'); ok('Ben opens Ada\'s link, starts a chat, and they connect', await W(A, h => EN.me.transport.peers().includes(h), bh));
    const cid = await connect(A, Cm, 'Ada', 'Cam'); ok('Cam opens Ada\'s link, starts a chat, and they connect', await W(A, h => EN.me.transport.peers().includes(h), ch));
    // Under Prism ID a session checks itself (uor-comms host/prism.mjs), and Ben and Cam both meet on Ada's identity topic, so Ben may prove Cam before any introduction:
    // the check that he held no key for Cam yet was the device book's (trust.mjs, decision 20) and no longer applies. What must hold is that he holds nothing of Cam's chats
    ok('before any shared group, Ben holds no chat with Cam and none of Cam\'s chats with Ada', await B.E(h => !S.rooms.some(r => r.members.includes(EN.who.get(h)) || r.dm === EN.who.get(h)) && EN.me.engine.rooms().length === 1, ch));
    ok('Ada joined both direct chats', await E(() => S.rooms.filter(r => r.dm && !r.invite).length === 2));
    const t0 = await B.E(() => EN.me.transport.status);
    const gid = await group(A, [bid, cid], [B, Cm], 'Trio'); ok('Ada creates Trio and invites Ben and Cam; both join', await E(id => R(id).members.length === 3, gid));
    await E(() => makeRoom({ name: 'Second', topic: '', members: ['me'] })); await W(A, () => S.rooms.some(r => r.rname === 'Second')); await E(() => closeOverlay());
    ok('a second group is a room of its own', await E(() => { const a = S.rooms.find(r => r.rname === 'Trio'), b = S.rooms.find(r => r.rname === 'Second'); return a && b && a.eng !== b.eng; }));
    ok('Ben and Cam received the invitation while connected, with no transport restart', t0 === 'online' && await B.E(() => EN.me.transport.status === 'online') && await Cm.E(() => EN.me.transport.status === 'online'));
    ok('Ben learns Cam\'s key by introduction, and Cam Ben\'s, in the same session', await W(B, h => EN.me.book.devicesOf(EN.lib.ev.unhex(h)).length > 0, ch) && await W(Cm, h => EN.me.book.devicesOf(EN.lib.ev.unhex(h)).length > 0, bh));
    const say = (P, t) => P.E(t => { openRoom(S.rooms.find(r => r.rname === 'Trio').id); document.querySelector('#ta').value = t; send(); }, t);
    const got = (P, t, ms) => W(P, t => S.rooms.some(r => r.ev.some(e => e.body === t)), t, ms);
    await say(B, 'Ben to the group.'); await say(Cm, 'Cam to the group.');
    ok('Cam receives and checks Ben\'s message', await got(Cm, 'Ben to the group.', 120000)); ok('Ben receives Cam\'s message', await got(B, 'Cam to the group.', 120000));   // up to the minute a dropped stranger waits (uor-comms #51), when no member passes it on sooner
    ok('Ada receives both', await got(A, 'Ben to the group.') && await got(A, 'Cam to the group.'));
    ok('Ben\'s people list lists Cam, known through Trio', await B.E(h => { newChat(); const t = document.querySelector('#scrim').innerText; closeOverlay(); return t.includes(U[EN.who.get(h)].n); }, ch));
    await B.E(h => makeRoom({ name: 'Ben and Cam', topic: '', members: ['me', EN.who.get(h)] }), ch); await sleep(300); await B.E(() => closeOverlay());
    ok('Cam receives Ben\'s new group invitation', await W(Cm, () => S.rooms.some(r => !r.dm && r.invite), null, 120000));   // Ben and Cam first met as strangers on Ada's identity topic and were dropped (uor-comms #51); a dropped stranger's hellos go unanswered for a minute, so once they share Trio they connect directly only after about that long
    for (const n of [450, 1000, 4096]) { const t = 'x'.repeat(n - 4) + `${n}`.padStart(4, '-'); await say(A, t); ok(`a ${n}-byte message arrives whole at Ben and Cam`, await got(B, t) && await got(Cm, t)); }
    await E(() => { document.querySelector('#ta').value = 'y'.repeat(4097); send(); }); await sleep(200);
    ok('a 4,097-byte message is refused on the page, in plain words, text kept', /This message is too long/.test(await dlg(A)) && await E(() => document.querySelector('#ta').value.length === 4097)); await closeAll(A);
    await E(() => { document.querySelector('#ta').value = 'a\0b'; send(); }); await sleep(200);
    ok('a message with NUL is refused on the page', /a character the engine refuses/.test(await dlg(A))); await closeAll(A);
    await E(() => { document.querySelector('#ta').value = 'line one\r\nline two'; send(); }); ok('CRLF becomes LF: Ben receives line one, LF, line two', await got(B, 'line one\nline two'));
    const tk = (P, t) => P.E(t => { const e = R(S.cur).ev.find(x => x.body === t); return e && { status: e.status, tick: TICK[tickShown(STATE[e.status] || 0, KNOWS.delivery, KNOWS.read)], wait: !!e.wait }; }, t);
    ok('a message a connected peer holds: sent, tickShown one tick, KNOWS.delivery false', await W(A, () => !R(S.cur).ev.find(x => x.body === 'line one\nline two').wait) && JSON.stringify(await tk(A, 'line one\nline two')) === JSON.stringify({ status: 'sent', tick: 'one', wait: false }) && await E(() => KNOWS.delivery === false), await tk(A, 'line one\nline two'));
    await E(() => whyDlg(R(S.cur).ev.find(x => x.body === 'line one\nline two'), 'info')); await sleep(200);
    ok('its info says what sent means, and that two ticks show once someone has read it', /One tick/.test(await dlg(A)) && /Two ticks once someone has read it/.test(await dlg(A))); await closeAll(A);
    await Cm.E(() => EN.me.transport.stop()); ok('Ada sees Cam\'s browser gone', await W(A, h => !EN.me.transport.peers().includes(h), ch, 30000));
    await B.E(() => EN.me.transport.stop()); await W(A, h => !EN.me.transport.peers().includes(h), bh, 30000);
    await say(A, 'While you were away.');
    ok('nobody connected: Ada\'s message is sent, one tick, and in the outbox', await W(A, () => { const e = R(S.cur).ev.find(x => x.body === 'While you were away.'); return e && e.status === 'sent' && e.wait; }), await tk(A, 'While you were away.'));
    await E(() => whyDlg(R(S.cur).ev.find(x => x.body === 'While you were away.'), 'info')); await sleep(200);
    ok('its info: waiting for a browser to take it, why, and Try again', /waiting for a browser to take it/.test(await dlg(A)) && await E(() => !!document.querySelector('#wt')));
    await A.page.click('#wt'); await sleep(800); ok('Try again with nobody to take it: no refusal, still in the outbox', !/refused/.test(await dlg(A)) && await E(() => R(S.cur).ev.find(x => x.body === 'While you were away.').wait)); await closeAll(A);
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000); await Cm.page.reload(); await W(Cm, () => EN.ready === 1, null, 60000);
    ok('Cam back: the chats are restored after the reload', await Cm.E(() => S.rooms.some(r => r.rname === 'Trio')));
    ok('Cam receives the message written while away', await got(Cm, 'While you were away.', 30000));
    ok('once a browser holds it, it leaves the outbox, and the tick stays one', await W(A, () => !R(S.cur).ev.find(x => x.body === 'While you were away.').wait) && (await tk(A, 'While you were away.')).tick === 'one');
    await E(b => engAct('the ban', () => EN.me.engine.ban(R(S.cur).room, engId(b))), bid);
    ok('Ben\'s page: Trio stays, read-only, with the reason', await W(B, () => { const r = S.rooms.find(x => x.rname === 'Trio'); return r && r.ousted && r.ousted.kind === 4; }));
    ok('Ben is told by a toast', await W(B, () => [...document.querySelectorAll('.toast')].some(t => /You were banned/.test(t.textContent)), null, 10000));
    await B.E(() => openRoom(S.rooms.find(x => x.rname === 'Trio').id)); await sleep(200);
    ok('Ben\'s composer says he was banned, and there is no message box', await B.E(() => !document.querySelector('#ta') && /banned you from this room/.test(document.querySelector('#comp').innerText)));
    await say(A, 'After the ban.'); ok('Cam receives what follows the ban', await got(Cm, 'After the ban.'));
    await sleep(3000); ok('Ben receives nothing after the ban', !(await B.E(() => S.rooms.some(r => r.ev.some(e => e.body === 'After the ban.')))));
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
    ok('Ben reloads: still read-only, the messages before the ban still there', await B.E(() => { const r = S.rooms.find(x => x.rname === 'Trio'); return r && r.ousted && r.ev.some(e => e.body === 'Ben to the group.'); }));
    await E(c => engAct('the removal', () => EN.me.engine.kick(R(S.cur).room, engId(c))), cid);
    ok('Cam\'s page: removed, read-only, with the reason', await W(Cm, () => { const r = S.rooms.find(x => x.rname === 'Trio'); return r && r.ousted && r.ousted.kind === 3 && /removed you/.test(engOustedWhy(r)); }));
    await E(() => { setTab('you'); settings('about'); });
    ok('About: the pin, the ways a key arrives, sending, groups', await E(() => { const t = document.querySelector('#you').innerText; return t.includes(ENGV.version) && /Whose key is whose/.test(t) && /Sending and reading\./.test(t) && /Each new group is a room of its own/.test(t); }));
    await E(id => { setTab('chats'); openRoom(id); card('roles'); }, gid); ok('the roles card carries the one soft-fail line', await E(() => /may still show in that browser/.test(document.querySelector('#panel').innerText)));
    for (const [n, p] of [['A', A], ['B', B]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); }
    for (const [n, p] of [['A', A], ['B', B], ['C', Cm]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
