// Phase 2 items the page had before Phase 2, checked here between two browsers (HM-CAP-059, HM-FEA-253, HM-CAP-220, HM-FEA-090, HM-SUR-095,
// HM-CAP-162): the chips over the chat list and its sort, recently opened chats first in Find a chat, selecting several messages with the bar's
// count and Cancel, and the sound for a message while the page is open. Usage: node lists.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    const bid = await connect(A, B, 'Ada', 'Ben');
    const team = await group(A, [bid], [B], 'Team');
    const dm = await A.E(() => S.rooms.find(r => r.dm).id);
    await A.E(t => openRoom(t), team);
    await B.E(() => { openRoom(S.rooms.find(r => r.dm).id); document.querySelector('#ta').value = 'Unread for Ada'; send(); });
    await W(A, id => { const r = S.rooms.find(x => x.id === id); return r.ev.some(e => e.body === 'Unread for Ada') && unread(r) > 0; }, dm, 60000);
    const shown = (f, v) => A.E(([f, v]) => { f === 's' ? setSort(v) : setFlt(v); return [...document.querySelectorAll('#rooms .ri[data-room]')].map(b => b.dataset.room); }, [f, v]);
    const names = ['All', 'Unread', 'Favourites', 'Groups'];
    ok('the chips over the list are All, Unread, Favourites and Groups', await A.E(() => CHIPS.join()) === names.join());
    ok('Unread shows only the chat with an unread message', (await shown('f', 1)).join() === dm, await shown('f', 1));
    ok('Groups shows only the group', (await shown('f', 3)).join() === team);
    ok('Favourites shows none until one is marked, then that one', (await shown('f', 2)).length === 0 && (await A.E(t => { R(t).fav = true; return 1; }, team), (await shown('f', 2)).join() === team));
    ok('All shows both', (await shown('f', 0)).length === 2);
    ok('sorted by name, Ben comes before Team', (await shown('s', 'name')).join() === [dm, team].join());
    await A.E(t => { R(t).fav = false; }, team); await shown('s', 'recent');

    // recently opened chats come first in Find a chat
    const recent = () => A.E(async () => { switcher(); await new Promise(f => setTimeout(f, 200)); const l = [...document.querySelectorAll('#qr [data-pick]')].map(b => b.dataset.pick); closeOverlay(); return l; });
    await A.E(id => openRoom(id), dm); await A.E(id => openRoom(id), team);
    ok('Find a chat lists the chat opened last first', (await recent())[0] === team && /Recent/.test(await A.E(async () => { switcher(); await new Promise(f => setTimeout(f, 200)); const t = document.querySelector('#qr').innerText; closeOverlay(); return t; })));
    await A.E(id => openRoom(id), dm);
    ok('opening the other moves it first', (await recent())[0] === dm);
    await A.page.reload(); await W(A, () => typeof S !== 'undefined' && S.rooms.length >= 2, null, 60000); await sleep(1500);
    ok('the order is kept after a reload', (await recent())[0] === dm);

    // selecting several messages
    await A.E(id => openRoom(id), dm);
    await A.E(() => { document.querySelector('#ta').value = 'One more'; send(); }); await sleep(300);
    await A.E(() => { const r = S.rooms.find(x => x.id === S.cur); for (const e of r.ev.filter(e => e.t === 'm').slice(-2)) selMsg(e.id); });
    const bar = await A.E(() => ({ n: document.querySelector('#rbar h2').textContent, cancel: !!document.querySelector('#rbar [data-msel="x"]'), fwd: !!document.querySelector('#rbar [data-msel="fwd"]'), sel: document.querySelectorAll('#tl .msg.sel').length }));
    ok('two selected: the bar shows 2, Cancel and Forward, and both rows are marked', bar.n === '2' && bar.cancel && bar.fwd && bar.sel === 2, bar);
    await A.E(() => document.querySelector('#rbar [data-msel="x"]').click()); await sleep(200);
    ok('Cancel clears the selection and the bar is the chat\'s again', await A.E(() => MSEL.size === 0 && !document.querySelector('#rbar [data-msel]') && document.querySelectorAll('#tl .msg.sel').length === 0));

    // a sound for a message while the page is open, only with Play a sound on
    await A.E(t => { openRoom(t); window._beeps = 0; beep = () => window._beeps++; S.set.sound = false; }, team);
    await B.E(() => { document.querySelector('#ta').value = 'Quiet one'; send(); });
    await W(A, () => S.rooms.some(r => r.ev.some(e => e.body === 'Quiet one')), null, 60000); await sleep(300);
    ok('with Play a sound off, a message makes no sound', await A.E(() => window._beeps) === 0);
    await A.E(() => { S.set.sound = true; });
    await B.E(() => { document.querySelector('#ta').value = 'Loud one'; send(); });
    await W(A, () => S.rooms.some(r => r.ev.some(e => e.body === 'Loud one')), null, 60000); await sleep(300);
    ok('with it on, a message in a chat you are not viewing plays one sound', await A.E(() => window._beeps) === 1, await A.E(() => window._beeps));
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
