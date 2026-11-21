// A chat read in windows (timeline with before and limit): 320 messages, a reload, paging back without jumps, a late message, search. Usage: node paging.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B); const { page, E } = A;
    await connect(A, B, 'Ada', 'Ben'); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('Ada and Ben share a direct chat', await E(() => S.rooms.some(r => r.dm && !r.invite)));
    await E(() => { S.cur = null; drawRoom(); drawList(); });   // Ada looks at no chat while Ben writes, so his messages stay unread
    const t0 = Date.now(); await B.E(async () => { const r = R(S.cur), e = EN.me.engine; for (let i = 0; i < 320; i++) await engOp(() => e.send(r.room, EN.lib.ct.encodeContent({ text: `Bulk #${i}.`, sent: Date.now() + i }))); });
    ok('Ben sent 320 messages', await B.E(() => EN.me.engine.eventsOf(R(S.cur).room).length >= 322)); console.log(`  sent in ${Date.now() - t0} ms`);
    ok('Ada holds them all', await W(A, () => EN.me.engine.eventsOf(S.rooms.find(x => x.dm).room).length >= 322, null, 60000));
    await page.reload(); await W(A, () => EN.ready === 1, null, 60000);
    ok('after a reload the chat holds only the newest window: 50 events, more exist', await E(() => { const r = S.rooms.find(x => x.dm); return r.n === 50 && r.more === true; }));
    ok('the chat-list preview is the newest message, once its content has come', await W(A, () => document.querySelector('#rooms').innerText.includes('Bulk #319.'), null, 60000));
    ok('the unread badge is the count from the engine over the whole room, past the loaded window: 320, no plus once every text is here', await W(A, () => [...document.querySelectorAll('#rooms .badge')].some(b => b.textContent === '320' && !/or more/.test(b.getAttribute('aria-label'))), null, 60000), await E(() => [...document.querySelectorAll('#rooms .badge')].map(b => b.textContent)));
    const state = () => E(() => { const r = R(S.cur); return { n: r.n, more: r.more, lo: r.lo, intro: !!document.querySelector('#tl .intro'), pill: /Earlier messages load as you scroll up/.test(document.querySelector('#tl').innerText) }; });
    await E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(800);
    const s0 = await state(); ok('open, with unread messages: the newest windows, no intro, a line that earlier messages load on scroll', s0.n >= 50 && s0.n <= 100 && !s0.intro && s0.pill && await E(() => R(S.cur).ev.some(e => e.body === 'Bulk #319.')), s0);
    await E(() => card('files')); await sleep(200); ok('the links card says it covers the messages loaded so far', await E(() => /loaded so far/.test(document.querySelector('#panel').innerText))); await E(() => { S.panel = false; drawPanel(); });
    const jumps = []; for (let i = 0; i < 40; i++) { const st = await state(); if (!st.more && st.lo === 0) break;
      await E(() => { document.querySelector('#tl').scrollTop = 0; }); await sleep(50);
      const before = await E(() => { const tl = document.querySelector('#tl'), m = [...tl.querySelectorAll('.msg')].find(n => n.offsetTop + n.offsetHeight > tl.scrollTop + 60); return m && { id: m.dataset.id, off: m.getBoundingClientRect().top }; });
      await E(() => onScroll()); await sleep(900);
      const after = before && await E(id => { const m = document.querySelector(`#tl .msg[data-id="${id}"]`); return m ? m.getBoundingClientRect().top : null; }, before.id);
      if (before && after != null) { jumps.push(Math.round(Math.abs(after - before.off))); await E(id => document.querySelector(`#tl .msg[data-id="${id}"]`).scrollIntoView({ block: 'start' }), before.id); } }
    const s1 = await state(); ok('scrolling up pages back to the start (hasMore false)', s1.n >= 322 && !s1.more, s1);
    ok('the intro shows once the start is reached, and the line is gone', s1.intro && !s1.pill, s1);
    ok('no jumps while paging: a row in view keeps its place within 2 px', jumps.length > 2 && jumps.every(j => j <= 2), jumps);
    await B.E(() => EN.me.transport.stop()); ok('Ada sees Ben gone', await W(A, h => !EN.me.transport.peers().includes(h), await B.E(() => EN.me.hex), 30000));
    await E(() => { const r = R(S.cur); for (const t of ['Ada one.', 'Ada two.']) { document.querySelector('#ta').value = t; send(); } });
    await B.E(() => { document.querySelector('#ta').value = 'Late from Ben.'; send(); }); await sleep(500); await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
    ok('the late message arrives', await W(A, () => R(S.cur).ev.some(e => e.body === 'Late from Ben.'), null, 30000));
    ok('it takes its place in the order the engine gives (depth, then address), before the message Ada wrote after it, not at the end', await E(() => { const r = R(S.cur), l = r.ev.filter(e => e.t === 'm').map(e => e.body), hx = EN.lib.ev.hex, eng = EN.me.engine.timeline(r.room, { limit: 10 }).events.map(t => hx(t.address)), mine = r.ev.filter(e => e.addr && eng.includes(e.addr)).map(e => e.addr);
      return l.indexOf('Late from Ben.') < l.indexOf('Ada two.') && mine.join() === eng.filter(a => mine.includes(a)).join(); }), await E(() => R(S.cur).ev.slice(-4).map(e => e.body)));
    await page.reload(); await W(A, () => EN.ready === 1, null, 60000); await E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(500);
    const s2 = await state(); ok('reload restores: the newest window again', s2.n >= 50 && s2.more && s2.pill, s2);
    await E(() => searchDlg()); await page.fill('#sq', 'Bulk #0.'); await W(A, () => /1 result/.test(document.querySelector('#sr').innerText), null, 60000);
    ok('search in this chat loads the whole chat from the engine first, then finds the oldest message', await E(() => /1 result/.test(document.querySelector('#sr').innerText)));
    const x = await A.nox(); ok('A: no sideways scroll', !x.length, x); ok('A: no console errors', !A.errors.length, A.errors); ok('B: no console errors', !B.errors.length, B.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
