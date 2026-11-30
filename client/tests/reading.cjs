// Reading and writing in a chat, between two browsers (HM-SUR-094): the day stays at the top of the chat while its messages scroll under it.
// Usage: node reading.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 640, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    for (let i = 1; i <= 30; i++) await A.E(i => { document.querySelector('#ta').value = 'Line ' + i + '\nwith a second line'; send(); }, i);
    await W(B, () => S.rooms.find(r => r.id === S.cur).ev.filter(e => /^Line \d+/.test(e.body)).length === 30, null, 90000); await sleep(500);
    const day = () => B.E(() => { const tl = document.querySelector('#tl'), t = tl.getBoundingClientRect().top, d = [...tl.querySelectorAll('.day:not(.new)')].find(x => Math.abs(x.getBoundingClientRect().top - t) < 12); return { day: d && d.textContent, scrolled: tl.scrollTop }; });
    await B.E(() => { const tl = document.querySelector('#tl'); tl.scrollTop = tl.scrollHeight / 2; }); await sleep(300);
    const mid = await day();
    ok('halfway up a long chat, its day stays at the top of the chat', mid.day === 'Today' && mid.scrolled > 200, mid);
    await B.E(() => { const tl = document.querySelector('#tl'); tl.scrollTop = tl.scrollHeight; }); await sleep(300);
    const end = await day();
    ok('at the newest message too', end.day === 'Today', end);
    ok('it never takes a press meant for a message under it', await B.E(() => getComputedStyle(document.querySelector('#tl .day:not(.new)')).pointerEvents === 'none'));
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
