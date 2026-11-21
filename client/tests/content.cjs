// Message text read in place: each message's content fetched when its event arrives, kept while the sender is offline, and a gap healed
// once a holder is back, without scrolling. Usage: node content.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  const texts = A => A.E(async () => { const r = S.rooms.find(x => x.dm); let n = 0; for (const m of EN.me.engine.eventsOf(r.room)) { const f = EN.lib.ev.decode(m.bytes); if (f.action === 6 && await EN.me.store.has(f.content)) n++; } return n; });
  try {
    const A = await S0.open({ name: 'Ada' }); let B = await S0.open({ name: 'Ben' }); all.push(A, B); const { page, E } = A;
    await connect(A, B, 'Ada', 'Ben'); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('Ada and Ben share a direct chat', await E(() => S.rooms.some(r => r.dm && !r.invite)));
    await E(() => makeRoom({ name: 'Notes', topic: '', members: ['me'] })); await W(A, () => S.rooms.some(r => r.rname === 'Notes')); await E(() => { closeOverlay(); openRoom(S.rooms.find(r => r.rname === 'Notes').id); });
    ok('Ada is looking at another chat', await E(() => R(S.cur).rname === 'Notes'));
    const t0 = Date.now(); await B.E(async () => { const r = R(S.cur), e = EN.me.engine; for (let i = 0; i < 320; i++) await engOp(() => e.send(r.room, EN.lib.ct.encodeContent({ text: `Bulk #${i}.`, sent: Date.now() + i }))); });
    ok('Ada holds all 322 events', await W(A, () => EN.me.engine.eventsOf(S.rooms.find(x => x.dm).room).length >= 322, null, 60000));
    let n = 0; for (let i = 0; i < 60 && n < 320; i++) { n = await texts(A); if (n < 320) await sleep(1000); }
    ok('every message\'s text reaches Ada\'s store while she looks at another chat', n === 320, `${n} of 320, ${Date.now() - t0} ms after the first send`);
    await B.E(() => EN.me.transport.stop()); ok('Ben\'s browser is gone', await W(A, h => !EN.me.transport.peers().includes(h), await B.E(() => EN.me.hex), 30000));
    await page.reload(); await W(A, () => EN.ready === 1, null, 60000); await E(() => openRoom(S.rooms.find(r => r.dm).id)); await E(() => engAllOf([R(S.cur)])); await sleep(500);
    ok('after a reload with Ben offline, the whole chat paged back: all 320 texts, none missing', await E(() => { const r = R(S.cur); return !r.more && r.ev.filter(e => e.t === 'm' && /^Bulk #/.test(e.body)).length === 320 && !r.ev.some(e => e.miss); }));
    const cut = await E(async () => { const r = R(S.cur); let k = 0; for (const m of EN.me.engine.eventsOf(r.room).slice(40, 70)) { const f = EN.lib.ev.decode(m.bytes); if (f.action === 6) { await EN.me.store.delete(f.content); k++; } } return k; });
    ok('a store with a gap: the text of 30 messages removed, as an older browser would hold it', cut === 30, cut);
    await page.reload(); await W(A, () => EN.ready === 1, null, 60000); await E(() => openRoom(S.rooms.find(r => r.dm).id)); await E(() => engAllOf([R(S.cur)])); await sleep(800);
    ok('Ben offline: those messages say their text has not arrived, and the catch-up asked for them', await E(() => R(S.cur).ev.filter(e => e.miss).length === 30 && EN.catchUp >= 30), await E(() => [R(S.cur).ev.filter(e => e.miss).length, EN.catchUp]));
    const nodes = await E(() => { window.__keep = [...document.querySelectorAll('#tl .msg')].filter(m => !/not arrived/.test(m.innerText)); window.__news = 0; const a0 = arrived; arrived = (r, e) => { window.__news++; a0(r, e); }; return window.__keep.length; });
    const t1 = Date.now(); await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);   // Ben's browser comes back: a reload starts its transport again
    ok('Ben back online: the gap fills without Ada scrolling', await W(A, () => !R(S.cur).ev.some(e => e.miss), null, 60000), `${Date.now() - t1} ms`);
    await sleep(500);
    ok('the rows redraw: no notice left on screen, and the rows that were whole are the same nodes', await E(() => !/has not arrived in full yet/.test(document.querySelector('#tl').innerText) && window.__keep.every(m => m.isConnected)), nodes);
    ok('no message announced twice as news when its text arrived', await E(() => window.__news === 0), await E(() => window.__news));
    const x = await A.nox(); ok('A: no sideways scroll', !x.length, x); ok('A: no console errors', !A.errors.length, A.errors); ok('B: no console errors', !B.errors.length, B.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
