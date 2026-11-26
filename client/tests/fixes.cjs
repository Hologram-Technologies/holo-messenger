// Page-only Phase 1 items: the emoji picker staying open for text and its width (HM-FEA-098, HM-SUR-104), Mark as unread (HM-FEA-038), New group on the home page (HM-SUR-289),
// and a notification level that could not be saved (HM-JRN-061). Usage: node fixes.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    ok('the home page offers New chat and New group', await A.E(() => { const t = document.querySelector('#room .home').innerText; return /New chat/.test(t) && /New group/.test(t); }));
    await A.page.click('[data-homegroup]'); ok('New group there opens the New group dialog', /New group/.test(await dlg(A))); await closeAll(A);
    await connect(A, B, 'Ada', 'Ben'); await A.E(() => openRoom(S.rooms.find(r => r.dm).id)); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    await B.E(() => { document.querySelector('#ta').value = 'React to me'; send(); });
    await W(A, () => R(S.cur).ev.some(e => e.body === 'React to me'));
    // the emoji picker
    await A.page.click('#comp [data-emoji]'); await A.page.waitForSelector('#picker [data-e]');
    ok('the emoji picker is 340 px wide', await A.E(() => Math.round(document.querySelector('#picker').getBoundingClientRect().width) === 340));
    await A.page.click('#picker #eg [data-e]'); await A.page.click('#picker #eg [data-e]');
    ok('picking for the text keeps the picker open: two picks, two emoji in the box', await A.E(() => !!document.querySelector('#picker') && [...document.querySelector('#ta').value].length >= 2), await A.E(() => document.querySelector('#ta').value));
    await A.page.keyboard.press('Escape'); await A.E(() => { const p = document.querySelector('#picker'); if (p) p.remove(); document.querySelector('#ta').value = ''; grow(); });
    await A.E(() => { document.querySelector('#ta').value = 'Read this'; send(); }); await W(B, () => R(S.cur).ev.some(e => e.body === 'Read this'));
    ok('Ben reads Ada\'s message: Ada is shown that he read it', await W(A, () => { const e = R(S.cur).ev.find(x => x.body === 'Read this'); return e && e.rd && e.rd.length === 1; }));
    // Mark as unread
    await B.E(() => { S.cur = null; drawRoom(); drawList(); });
    const before = await B.E(() => { const r = S.rooms.find(x => x.dm); chatMenu([r], 100, 100); const t = document.querySelector('#menu').innerText; return { n: unread(r), t }; });
    ok('a chat with nothing unread offers Mark as unread', before.n === 0 && /Mark as unread/.test(before.t) && !/Mark as read/.test(before.t), before);
    await B.page.click('#menu [data-c="unread"]');
    ok('marked: the chat counts as unread and its row shows a badge', await W(B, () => { const r = S.rooms.find(x => x.dm); return unread(r) === 1 && !!document.querySelector(`#rooms .ri[data-room="${r.id}"] .badge`); }));
    ok('Ada is told nothing: her message still shows as read by Ben', await A.E(() => { const r = S.rooms.find(x => x.dm), e = r.ev.find(x => x.body === 'Read this'); return e.rd.length === 1; }));
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
    ok('the mark is kept across a reload', await W(B, () => { const r = S.rooms.find(x => x.dm); return r && unread(r) === 1; }));
    await B.E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(300);
    ok('opening the chat clears it', await B.E(() => { const r = S.rooms.find(x => x.dm); return !r.um && unread(r) === 0; }));
    // a notification level the browser will not keep is put back and said (HM-JRN-061)
    const lv = await A.E(() => { const r = S.rooms.find(x => x.dm), was = r.level, set = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (k === 'hm-local') throw new Error('full'); return set.apply(this, arguments); };
      try { setLevel(r, was === 'mute' ? 'all' : 'mute'); } finally { Storage.prototype.setItem = set; } return { was, now: r.level, said: [...document.querySelectorAll('.toast')].some(t => /The level was not changed/.test(t.textContent)) }; });
    ok('a notification level the browser would not save is put back, and said', lv.now === lv.was && lv.said, lv); await closeAll(A);
    for (const [n, p] of [['Ada', A], ['Ben', B]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); ok(`${n}: no console errors`, !p.errors.length, p.errors); }
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
