// Threads between two browsers (HM-CAP-143, HM-CAP-144, HM-FEA-163, HM-FEA-164, HM-FEA-165, HM-JRN-059, HM-SUR-177, HM-SUR-178, HM-SUR-179,
// HM-SUR-180): a thread message (uor-comms kind 5) names its thread's first message; messages(room, { thread }) lists them. Usage: node threads.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    const has = (P, t) => W(P, t => S.rooms.find(r => r.dm).ev.some(e => e.body === t && e.addr), t, 60000);
    const say = (P, t) => P.E(t => { openRoom(S.rooms.find(r => r.dm).id); document.querySelector('#ta').value = t; send(); }, t);
    const panel = P => P.E(() => { const p = document.querySelector('#panel'); return p && !p.hidden ? p.innerText.replace(/\s+/g, ' ') : ''; });

    await A.E(() => card('threads')); await sleep(300);
    ok('before any thread, the list says what a thread is', /A thread is a conversation under one message/.test(await panel(A)), await panel(A));
    await A.E(() => { S.panel = false; R(S.cur).ph = []; drawPanel(); });
    await say(A, 'Root message'); await has(B, 'Root message');
    const root = await A.E(() => S.rooms.find(r => r.dm).ev.find(e => e.body === 'Root message').addr);
    ok('a message offers Reply in thread', await B.E(() => msgActs([S.rooms.find(r => r.dm).ev.find(e => e.body === 'Root message')]).thread[0]) === 'Reply in thread');
    await B.E(a => openThread(a), root); await sleep(500);
    ok('the thread opens beside the chat: its first message, no replies yet, a composer', /Thread/.test(await panel(B)) && /Root message/.test(await panel(B)) && /No replies yet/.test(await panel(B)) && await B.E(() => !!document.querySelector('#tta')), await panel(B));
    await B.page.fill('#tta', 'First reply'); await B.page.click('[data-tsend]');
    ok('Ben\'s reply shows in the thread', await W(B, () => /First reply/.test(document.querySelector('#panel').innerText), null, 30000));
    ok('Ada\'s first message counts one reply, last by Ben', await W(A, a => { const e = S.rooms.find(r => r.dm).ev.find(x => x.addr === a); return e.replies === 1; }, root, 60000) && await A.E(a => /1 reply · last by Ben/.test(document.querySelector(`.msg[data-id="${S.rooms.find(r => r.dm).ev.find(x => x.addr === a).id}"] .thsum`).innerText), root));
    ok('a thread message is no row of the chat', await A.E(() => !S.rooms.find(r => r.dm).ev.some(e => e.body === 'First reply')) && await B.E(() => !S.rooms.find(r => r.dm).ev.some(e => e.body === 'First reply')));
    await A.E(a => document.querySelector(`.msg[data-id="${S.rooms.find(r => r.dm).ev.find(x => x.addr === a).id}"] [data-thread]`).click(), root); await sleep(800);
    ok('Ada opens it from the count under the message and sees Ben\'s reply', /First reply/.test(await panel(A)) && /Ben/.test(await panel(A)), await panel(A));
    await A.page.fill('#tta', 'Second reply'); await A.page.click('[data-tsend]');
    ok('Ben\'s open thread shows Ada\'s reply as it arrives', await W(B, () => /Second reply/.test(document.querySelector('#panel').innerText), null, 60000));

    // new replies, counted per thread
    await B.E(() => { S.panel = false; R(S.cur).ph = []; S.cur = null; drawRoom(); drawPanel(); });
    await A.page.fill('#tta', 'Third reply'); await A.page.click('[data-tsend]');
    ok('with the chat closed, Ben counts one new reply in that thread', await W(B, a => { const r = S.rooms.find(r => r.dm); return !!r.uc && r.uc.threads && r.uc.threads[a] === 1; }, root, 60000), await B.E(() => S.rooms.find(r => r.dm).uc));
    await B.E(() => homeMenu()); await sleep(300);
    ok('the menu over the chats offers Threads', await B.E(() => [...document.querySelectorAll('#menu [data-c]')].some(b => b.textContent === 'Threads')));
    await B.E(() => { document.querySelector('#menu').remove(); threadsActivity(); }); await sleep(300);
    ok('it lists the chat with one new reply in one thread', await B.E(() => document.querySelectorAll('[data-thgo]').length === 1 && /1 new reply in 1 thread/.test(document.querySelector('[data-thgo]').innerText)));
    await B.page.click('[data-thgo]'); await sleep(800);
    ok('pressing it opens the chat and its threads', /Threads/.test(await panel(B)) && /Root message/.test(await panel(B)), await panel(B));

    // the list of threads: all, and mine
    await say(B, 'Another root'); await has(A, 'Another root');
    const r2 = await B.E(() => S.rooms.find(r => r.dm).ev.find(e => e.body === 'Another root').addr);
    await B.E(a => openThread(a), r2); await sleep(400); await B.page.fill('#tta', 'Ben alone here'); await B.page.click('[data-tsend]');
    ok('Ada\'s copy of the second message counts its reply', await W(A, a => S.rooms.find(r => r.dm).ev.find(x => x.addr === a).replies === 1, r2, 60000));
    await A.E(() => { R(S.cur).ph = []; card('threads'); }); await sleep(300);
    const allRows = await A.E(() => [...document.querySelectorAll('#panel [data-thread]')].map(b => b.innerText.replace(/\s+/g, ' ')));
    ok('All lists both threads with their reply counts', allRows.length === 2 && allRows.some(t => /Root message.*3 replies/.test(t)) && allRows.some(t => /Another root.*1 reply/.test(t)), allRows);
    await A.page.click('#panel [data-thfilter="mine"]'); await sleep(300);
    const mine = await A.E(() => [...document.querySelectorAll('#panel [data-thread]')].map(b => b.innerText.replace(/\s+/g, ' ')));
    ok('Mine lists only the thread Ada started or replied in', mine.length === 1 && /Root message/.test(mine[0]), mine);
    ok('the chat\'s info counts two threads', await A.E(() => { R(S.cur).ph = []; drawPanel(); return /Threads\s*2/.test(document.querySelector('[data-threads]').innerText); }));
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
