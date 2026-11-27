// Edits, reactions and deleting through the engine (messages(), redact, mayRedact) between three browsers in one group. Usage: node messages.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  const views = (ps, body) => Promise.all(ps.map(p => p.E(b => { const r = S.rooms.find(x => !x.dm), e = r && r.ev.find(x => x.body === b || x.was === b); return e ? { body: e.body, edited: !!e.edited, gone: !!e.gone, rx: Object.fromEntries(Object.entries(e.rx).map(([k, v]) => [k, v.length])) } : null; }, body)));
  const mark = (ps, body) => Promise.all(ps.map(p => p.E(b => { const e = S.rooms.find(x => !x.dm).ev.find(x => x.body === b); if (e) e.was = b; }, body)));   // the same row, found again once its text is gone
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 412, h: 860, touch: true }), Cm = await S0.open({ name: 'Cam' }), P3 = [A, B, Cm]; all.push(A, B, Cm);
    const bid = await connect(A, B, 'Ada', 'Ben'), cid = await connect(A, Cm, 'Ada', 'Cam'), gid = await group(A, [bid, cid], [B, Cm], 'Trio');
    ok('Ada, Ben and Cam are in Trio', await A.E(id => R(id).members.length === 3, gid));
    const say = (P, t) => P.E(t => { openRoom(S.rooms.find(r => !r.dm).id); document.querySelector('#ta').value = t; send(); }, t);
    await say(A, 'Hello from Ada.'); await say(B, 'Hello group.'); await say(Cm, 'Cam here.'); await say(A, 'Ada again.');
    const SLOW = 120000;   // Ben and Cam first met as strangers on Ada's identity topic and were dropped; a dropped stranger's hellos go unanswered for a minute (uor-comms #51), so in the group's first minute what only the two of them can give each other may wait that long
    const has = (P, t) => W(P, t => S.rooms.find(r => !r.dm).ev.some(e => e.body === t), t, SLOW);
    ok('every browser shows the four messages', (await Promise.all(P3.map(async p => (await Promise.all(['Hello from Ada.', 'Hello group.', 'Cam here.', 'Ada again.'].map(t => has(p, t)))).every(Boolean)))).every(Boolean));
    // a reaction key the engine accepts (1 to 32 bytes, no whitespace) but that is HTML: nothing runs, and it is not drawn (review of 1e0bfc9, item 2)
    const BAD = '<img/src/onerror=window.pwned=1>';
    await Cm.E(([t, k]) => { const r = S.rooms.find(x => !x.dm), e = r.ev.find(x => x.body === t), L = EN.lib; return EN.me.engine.send(r.room, L.ct.encodeContent({ kind: L.ct.KIND.reaction, sent: Date.now(), relates: L.ev.unhex(e.addr), key: k })); }, ['Hello from Ada.', BAD]);
    await sleep(3000); await A.E(() => { const r = S.rooms.find(x => !x.dm); openRoom(r.id); drawTimeline(true); }); await sleep(500);
    const xss = await A.E(([t, k]) => { const e = S.rooms.find(x => !x.dm).ev.find(x => x.body === t); try { whoReacted(e); } catch (er) {} const html = document.body.innerHTML; try { closeOverlay(); } catch (er) {} return { pwned: !!window.pwned, img: !!document.querySelector('#tl img[src=""], #tl img:not([src]), #tl img[onerror]'), raw: html.includes(k), keys: Object.keys(e.rx) }; }, ['Hello from Ada.', BAD]);
    ok('a peer\'s HTML reaction key runs nothing and is drawn nowhere: only emoji keys are kept', !xss.pwned && !xss.img && !xss.raw && !xss.keys.includes(BAD), xss);
    // HM-SUR-318: the round reaction button beside a bubble, on a computer only
    const rxb = await A.E(() => { const box = t => { const m = [...document.querySelectorAll('#tl .msg')].find(x => x.querySelector('.body') && x.querySelector('.body').textContent.includes(t)), b = m && m.querySelector('[data-rxb]'), u = m && m.querySelector('.bub'); if (!b || !u) return null; const r = b.getBoundingClientRect(), q = u.getBoundingClientRect(); return { w: r.width, h: r.height, right: r.left >= q.right, left: r.right <= q.left, hidden: getComputedStyle(b).opacity === '0' }; }; return { got: box('Hello group.'), mine: box('Ada again.') }; });
    ok('a 32 px button beside each bubble, right of a received one and left of your own, hidden until hover', rxb.got && rxb.mine && [rxb.got, rxb.mine].every(x => x.w === 32 && x.h === 32 && x.hidden) && rxb.got.right && rxb.mine.left, rxb);
    await A.page.hover('#tl .msg:has(.body) >> nth=1'); await sleep(250);
    ok('hovering a message shows its button', await A.E(() => [...document.querySelectorAll('#tl .msg')].some(m => m.matches(':hover') && m.querySelector('[data-rxb]') && getComputedStyle(m.querySelector('[data-rxb]')).opacity === '1')));
    await A.E(() => [...document.querySelectorAll('#tl .msg')].find(m => m.querySelector('.body') && m.querySelector('.body').textContent.includes('Hello group.')).querySelector('[data-rxb]').click()); await sleep(300);
    ok('it opens the six quick reactions, more emoji and the actions', await A.E(() => { const m = document.querySelector('#menu'); return !!m && m.querySelectorAll('.emo [data-q]').length === 7 && [...m.querySelectorAll('button')].some(b => /Reply/.test(b.textContent)); }));
    await A.E(() => closeOverlay());
    ok('on a touch phone the button never shows', await B.E(() => [...document.querySelectorAll('#tl [data-rxb]')].every(b => getComputedStyle(b).display === 'none')));
    await B.E(() => { const e = R(S.cur).ev.find(x => x.body === 'Hello group.'); startEdit(e.id); document.querySelector('#ta').value = 'Hello group, edited.'; saveEdit(); });
    ok('Ben edits his message: every browser shows the new text, marked edited', (await Promise.all(P3.map(p => W(p, () => S.rooms.find(r => !r.dm).ev.some(e => e.body === 'Hello group, edited.' && e.edited))))).every(Boolean), await views(P3, 'Hello group, edited.'));
    ok('the edit is the text everywhere a preview shows it: no browser keeps the old text', await Cm.E(() => { const r = S.rooms.find(x => !x.dm); return !r.ev.some(e => e.t === 'm' && e.body === 'Hello group.'); }));
    const rx = (P, k) => P.E(k => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Hello group, edited.'); react(e, k); }, k);
    const count = (P, n) => W(P, n => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Hello group, edited.'); return (e.rx['👍'] || []).length === n; }, n, SLOW);
    await rx(Cm, '👍'); ok('Cam reacts: every browser shows one 👍', (await Promise.all(P3.map(p => count(p, 1)))).every(Boolean));
    await rx(A, '👍'); ok('Ada reacts too: 👍 counts two', (await Promise.all(P3.map(p => count(p, 2)))).every(Boolean));
    ok('Cam\'s view marks his own reaction as his', await Cm.E(() => S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Hello group, edited.').rx['👍'].includes('me')));
    await rx(Cm, '👍'); ok('Cam takes his back (a redaction of his reaction): 👍 counts one, Ada\'s', (await Promise.all(P3.map(p => count(p, 1)))).every(Boolean) && await A.E(() => S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Hello group, edited.').rx['👍'].includes('me')));
    ok('no row for the edit, the reactions or the redaction', await A.E(() => S.rooms.find(r => !r.dm).ev.filter(e => e.t === 'm').length === 4));
    // one reaction per member (uor-comms #45): messages() keeps a member's newest; mine lists every reaction event of mine on the message, so changing or taking back redacts them all
    const rxOf = P => P.E(() => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Hello group, edited.'); return { rx: Object.fromEntries(Object.entries(e.rx).map(([k, v]) => [k, v.length])), mine: Object.values(e.mine || {}).flat().length }; });
    const only = (P, want) => W(P, w => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.body === 'Hello group, edited.'), got = Object.fromEntries(Object.entries(e.rx).map(([k, v]) => [k, v.length])); return JSON.stringify(got) === JSON.stringify(w); }, want);
    await rx(A, '❤️'); ok('Ada changes 👍 to ❤️: every browser shows ❤️ once and no 👍', (await Promise.all(P3.map(p => only(p, { '❤️': 1 })))).every(Boolean), await Promise.all(P3.map(rxOf)));
    ok('Ada\'s own reaction events on it: one, the ❤️ (the 👍 was taken back first)', (await rxOf(A)).mine === 1, await rxOf(A));
    const raw = (P, k) => P.E(k => { const r = S.rooms.find(x => !x.dm), e = r.ev.find(x => x.body === 'Hello group, edited.'), L = EN.lib; return engAct('adding the reaction', () => EN.me.engine.send(r.room, L.ct.encodeContent({ kind: L.ct.KIND.reaction, sent: Date.now(), relates: L.ev.unhex(e.addr), key: k }))); }, k);
    await raw(B, '😮'); await only(B, { '❤️': 1, '😮': 1 }); await raw(B, '🎉');   // two reaction events from Ben, the first never taken back: as two of his devices could send
    ok('Ben sends two reactions without taking the first back: every browser shows his newest only, 🎉, beside Ada\'s ❤️', (await Promise.all(P3.map(p => only(p, { '❤️': 1, '🎉': 1 })))).every(Boolean), await Promise.all(P3.map(rxOf)));
    ok('Ben\'s mine lists both of his reaction events, under 🎉', (await rxOf(B)).mine === 2, await rxOf(B));
    await rx(B, '👏'); ok('Ben picks 👏: both earlier events are redacted, so 👏 replaces them and neither returns', (await Promise.all(P3.map(p => only(p, { '❤️': 1, '👏': 1 })))).every(Boolean) && (await rxOf(B)).mine === 1, await Promise.all(P3.map(rxOf)));
    await rx(B, '👏'); ok('Ben taps 👏 again: his reaction is taken back on every browser', (await Promise.all(P3.map(p => only(p, { '❤️': 1 })))).every(Boolean), await Promise.all(P3.map(rxOf)));
    await W(B, () => { const e = R(S.cur).ev.find(x => x.body === 'Hello group, edited.'); return e && EN.may.get(e.addr) === true; }); await W(Cm, () => R(S.cur).ev.some(x => x.body === 'Ada again.'));
    ok('Delete from mayRedact: Ben is offered it on his own message, Cam (power 0) not on Ada\'s', await B.E(() => !!msgActs([R(S.cur).ev.find(x => x.body === 'Hello group, edited.')]).remove) && await Cm.E(() => !msgActs([R(S.cur).ev.find(x => x.body === 'Ada again.')]).remove));
    await mark(P3, 'Hello group, edited.'); await mark(P3, 'Ada again.');
    const hold = (P, t) => P.E(async t => { const r = S.rooms.find(x => !x.dm), e = r.ev.find(x => x.was === t); const tl = EN.me.engine.timeline(r.room, { limit: 50 }).events.find(x => EN.lib.ev.hex(x.address) === e.addr); return tl ? EN.me.store.has(tl.content) : null; }, t);
    ok('before the delete every browser holds its text', (await Promise.all(P3.map(p => hold(p, 'Hello group, edited.')))).every(x => x === true));
    await B.E(() => deleteDlg(R(S.cur), [R(S.cur).ev.find(x => x.body === 'Hello group, edited.')])); await sleep(200);
    ok('the delete dialog: removed for everyone, each browser deletes its copy, anyone who opened it may have read it', /removed for everyone/.test(await dlg(B)) && /deletes its copy/.test(await dlg(B)) && /already opened it/.test(await dlg(B)), await dlg(B));
    await B.page.click('#ok');
    const gone = (P, t) => W(P, t => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.was === t); return e && e.gone && !e.body; }, t);
    ok('Ben deletes his own: every browser shows "Message deleted", never the text', (await Promise.all(P3.map(p => gone(p, 'Hello group, edited.')))).every(Boolean));
    await sleep(1000); ok('after the deletion reaches them, no browser\'s store holds the text', (await Promise.all(P3.map(p => hold(p, 'Hello group, edited.')))).every(x => x === false));
    ok('the line reads Message deleted on Cam\'s page', await Cm.E(() => { openRoom(S.rooms.find(r => !r.dm).id); return /Message deleted/.test(document.querySelector('#tl').innerText); }));
    await A.E(b => engAct('a role', () => EN.me.engine.setPower(R(S.cur).room, engId(b), 50)), bid); await sleep(800);
    ok('as moderator Ben is offered Delete on Ada\'s message', await W(B, () => { const e = R(S.cur).ev.find(x => x.was === 'Ada again.'); return e && EN.may.get(e.addr) === true; }));
    await Cm.E(() => EN.me.transport.stop()); await W(A, h => !EN.me.transport.peers().includes(h), await Cm.E(() => EN.me.hex), 30000);   // Cam's browser leaves the network
    await B.E(() => engAct('deleting the message', () => EN.me.engine.redact(R(S.cur).room, EN.lib.ev.unhex(R(S.cur).ev.find(x => x.was === 'Ada again.').addr))));
    ok('the moderator deletes a message of Ada: Ada and Ben show it deleted', await gone(A, 'Ada again.') && await gone(B, 'Ada again.'));
    const aa = await Cm.E(() => S.rooms.find(r => !r.dm).ev.find(x => x.was === 'Ada again.').addr);   // a reload forgets the page's marks; the address stays
    ok('Cam, away during that delete, still shows the message', await Cm.E(() => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.was === 'Ada again.'); return !!e && !e.gone; }));
    await Cm.page.reload(); await W(Cm, () => EN.ready === 1, null, 60000);   // Cam comes back: a reload starts the transport again, on the store kept
    ok('Cam, back, sees it deleted on return', await W(Cm, a => { const e = S.rooms.find(r => !r.dm).ev.find(x => x.addr === a); return !!e && e.gone && !e.body; }, aa));
    for (const P of [A, B, Cm]) { await P.page.reload(); await W(P, () => EN.ready === 1, null, 60000); await P.E(() => openRoom(S.rooms.find(r => !r.dm).id)); } await sleep(1500);
    ok('after every browser reloads: Ben\'s own delete and the moderator\'s stay deleted, and the text is not back', (await Promise.all([A, B, Cm].map(p => W(p, () => { const r = S.rooms.find(x => !x.dm); return r.ev.filter(e => e.gone).length === 2 && !r.ev.some(e => /Hello group, edited\.|Ada again\./.test(e.body)); }, null, SLOW)))).every(Boolean));
    ok('after every browser reloads: Cam\'s message and Ada\'s first stay', (await Promise.all([A, B, Cm].map(p => p.E(() => ['Cam here.', 'Hello from Ada.'].every(t => S.rooms.find(x => !x.dm).ev.some(e => e.body === t)))))).every(Boolean));
    await A.E(() => { setTab('you'); settings('about'); });
    ok('About: edits, reactions and deleting go through the engine, the store copy said', await A.E(() => { const t = document.querySelector('#you').innerText; return /Edits, reactions and deleting go through the engine/.test(t) && /deletes its copy from its store/.test(t); }));
    for (const [n, p] of [['A', A], ['B', B]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); ok(`${n}: no console errors`, !p.errors.length, p.errors); }
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
