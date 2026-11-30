// Export a chat between two browsers (HM-CAP-078, HM-FEA-054, HM-JRN-037, HM-SUR-082): the dialog's formats and range, the file saved as a web
// page, plain text or JSON holding the chat's messages, the last N only, reading the chat with its count and Stop, a failure said. Usage: node export.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs'), fs = require('fs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    const has = (P, t) => W(P, t => S.rooms.find(r => r.id === S.cur).ev.some(e => e.addr && e.body === t), t, 60000);
    const say = async (P, Q, t) => { await P.E(t => { document.querySelector('#ta').value = t; send(); }, t); await has(Q, t); };
    await say(A, B, 'First from Ada'); await say(B, A, 'Then Ben'); await say(A, B, 'Is 1 < 2 & <b>bold</b>?'); await say(B, A, 'Last one');

    await A.E(() => { S.panel = true; drawPanel(); }); await sleep(300);
    ok('the chat\'s info offers Export chat', await A.E(() => !!document.querySelector('[data-export]')));
    await A.E(() => document.querySelector('[data-export]').click()); await sleep(300);
    const opts = await A.E(() => ({ f: [...document.querySelectorAll('#scrim [name=xf]')].map(i => i.value + (i.checked ? '*' : '')), r: [...document.querySelectorAll('#scrim [name=xr]')].map(i => i.value + (i.checked ? '*' : '')), n: document.querySelector('#xn').value, text: document.querySelector('#scrim').innerText }));
    ok('the dialog offers web page, plain text and JSON, all messages or the last 100, and says files are not included', opts.f.join() === 'html*,txt,json' && opts.r.join() === '0*,1' && opts.n === '100' && /Files sent here are counted, not included/.test(opts.text), opts);
    const run = async (f, n) => { await A.E(() => { closeOverlay(); exportDlg(); }); await sleep(200);
      await A.E(([f, n]) => { document.querySelector(`#scrim [name=xf][value=${f}]`).checked = true; if (n) { document.querySelector('#scrim [name=xr][value="1"]').checked = true; document.querySelector('#xn').value = n; } }, [f, n]);
      const [dl] = await Promise.all([A.page.waitForEvent('download', { timeout: 30000 }), A.E(() => document.querySelector('#xgo').click())]);
      return { name: dl.suggestedFilename(), body: fs.readFileSync(await dl.path(), 'utf8'), said: await A.E(() => (document.querySelector('#xst') || {}).textContent) }; };

    const t = await run('txt');
    ok('plain text: one line per message, oldest first, each with its time and sender', /^\[[^\]]+\] Ada: First from Ada$/m.test(t.body) && t.body.indexOf('Then Ben') < t.body.indexOf('Last one') && /^\[[^\]]+\] Ben: Last one$/m.test(t.body) && /^Ben\nExported .*, 4 messages$/m.test(t.body), t.body);
    ok('the file is named after the chat and the day, and the dialog says it was saved', /^Ben \d{4}-\d{2}-\d{2}\.txt$/.test(t.name) && /^Saved Ben .*\.txt: 4 messages\.$/.test(t.said), [t.name, t.said]);
    const j = await run('json'); let jj = null; try { jj = JSON.parse(j.body); } catch (e) {}
    ok('JSON: the chat, when, and each message with sender, time and text', jj && jj.chat === 'Ben' && jj.messages.length === 4 && jj.messages[1].from === 'Ben' && jj.messages[2].text === 'Is 1 < 2 & <b>bold</b>?' && !isNaN(Date.parse(jj.messages[0].sent)), j.body.slice(0, 300));
    const h = await run('html');
    ok('web page: a page titled with the chat, its text escaped, never markup from a message', /^<!doctype html>/.test(h.body) && /<h1>Ben<\/h1>/.test(h.body) && h.body.includes('Is 1 &lt; 2 &amp; &lt;b&gt;bold&lt;/b&gt;?') && !h.body.includes('<b>bold</b>') && h.name.endsWith('.html'), h.body.slice(0, 400));
    const l2 = await run('json', 2); let lj = null; try { lj = JSON.parse(l2.body); } catch (e) {}
    ok('The last 2 holds only the newest two', lj && lj.messages.length === 2 && lj.messages[1].text === 'Last one' && lj.messages[0].text.startsWith('Is 1'), l2.body.slice(0, 300));

    const narrowed = await A.E(async () => { const r = R(S.cur); r.anchor = r.ev.filter(e => e.addr && e.t === 'm').pop().addr; r.more = true; await engSync(); return r.ev.filter(e => e.t === 'm').length; });
    const all4 = await run('json'); let aj = null; try { aj = JSON.parse(all4.body); } catch (e) {}
    ok('All reads the chat back to its start first: with one message loaded, the file still holds all four', narrowed < 4 && aj && aj.messages.length === 4 && aj.messages[0].text === 'First from Ada', [narrowed, all4.body.slice(0, 200)]);

    // reading back: a count while it reads, Stop, and a failure (engOlder held slow, then failing)
    await A.E(() => { window._eo = engOlder; engOlder = () => new Promise(f => setTimeout(() => f(true), 400)); R(S.cur)._m = R(S.cur).more; R(S.cur).more = true; closeOverlay(); exportDlg(); document.querySelector('#xgo').click(); }); await sleep(250);
    const reading = await A.E(() => [document.querySelector('#xst').textContent, !!document.querySelector('#xstop')]);
    ok('while it reads the chat it says how many messages so far, with Stop', /^Reading the chat: 4 messages so far\.$/.test(reading[0]) && reading[1], reading);
    await A.E(() => document.querySelector('#xstop').click()); await sleep(700);
    ok('Stop ends it and says nothing was saved', await A.E(() => document.querySelector('#xst').textContent) === 'Stopped. Nothing was saved.');
    await A.E(() => { engOlder = () => Promise.reject(new Error('the store could not be read')); closeOverlay(); exportDlg(); document.querySelector('#xgo').click(); }); await sleep(300);
    ok('a failure is said in words, and nothing is saved', await A.E(() => document.querySelector('#xst').textContent) === 'Could not export: the store could not be read. Nothing was saved.', await A.E(() => document.querySelector('#xst').textContent));
    await A.E(() => { engOlder = window._eo; R(S.cur).more = R(S.cur)._m; closeOverlay(); });

    await B.E(() => { S.panel = true; drawPanel(); document.querySelector('[data-export]').click(); }); await sleep(300);
    ok('on a 320 px phone the dialog is no wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
