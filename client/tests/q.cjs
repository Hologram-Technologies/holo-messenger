// Q, the UOR Foundation's agent: every visitor has a chat with Q, pinned at the top with its first message. A question sent with Enter
// gets one tick, then read, then "typing…" under Q's name and in its row, then Q's answer as messages of at most 280 characters with no
// citation marks; a follow-up names the earlier answer by its key; a Q that cannot be reached says so in its own chat; a reload keeps it all.
// Q's host is stood in for here (Q's docs/web.md, POST /ask as server-sent events). Usage: node q.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep } = require('./lib/check.cjs');
const LONG = 'UOR gives every object one address, derived from its content, so the same thing has the same name everywhere [1]. '
  + 'Prism apps are built on it: each app is a model whose rules Lean proves, packed with its page into one archive you can check before it runs [2, 3]. '
  + 'Holospace runs any such app in a browser, isolated, with its own store and network, and the address tells you exactly what you are running.';
const sse = (text, key) => ['queued', { ahead: 0 }, 'decided', {}, 'sources', { outcome: 'answer', sources: [] }, 'text', { text },
  'answer', { label: 'blake3:' + 'a'.repeat(64), answer: { type: 'web-answer', key, text } }].reduce((s, x, i, a) => i % 2 ? s : s + `event: ${x}\ndata: ${JSON.stringify(a[i + 1])}\n\n`, '');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada', q: true }); all.push(A);
    const asked = [];
    let reply = () => ({ status: 200, contentType: 'text/event-stream', body: sse(LONG, 'blake3:' + '1'.repeat(64)) });
    await A.ctx.route('https://q.uor.foundation/ask', async route => { asked.push(JSON.parse(route.request().postData() || '{}')); await sleep(400); route.fulfill(reply()); });
    ok('a new visitor has a chat with Q, pinned first, with Q\'s first message unread', await W(A, () => { const r = S.rooms[0]; return r && r.q && r.name === 'Q' && r.pin && r.ev.length === 1 && r.ev[0].from === 'q'; }));
    ok('the list shows Q\'s chat', await A.E(() => !!document.querySelector('#rooms [data-room="q"]')));
    await A.E(() => openRoom('q')); await sleep(200);
    ok('Q\'s chat says what Q is under its name', await A.E(() => document.querySelector('#sub').textContent === 'UOR native agent'));
    await A.page.click('#ta'); await A.page.keyboard.type('What is UOR?'); await A.page.keyboard.press('Enter');
    ok('Enter sends the question to Q, and the box is empty', await W(A, () => R('q').ev.some(e => e.from === 'me' && e.body === 'What is UOR?') && document.querySelector('#ta').value === ''));
    ok('Q types, under its name and in its row of the list', await W(A, () => document.querySelector('#sub').textContent === 'typing…' && /typing/.test(document.querySelector('#rooms [data-room="q"]').innerText), null, 10000));
    ok('the question shows read once Q has it', await A.E(() => { const e = R('q').ev.find(x => x.from === 'me'); return e.status === 'sent' && e.rdAll === true; }));
    ok('Q\'s answer arrives as several messages and Q stops typing', await W(A, () => R('q').ev.filter(e => e.from === 'q').length >= 3 && !R('q').qTyping, null, 20000));
    const said = await A.E(() => R('q').ev.filter(e => e.from === 'q').slice(1).map(e => e.body));
    ok('each of Q\'s messages is at most 280 characters', said.every(b => b.length <= 280), said.map(b => b.length));
    ok('Q\'s messages carry no citation marks and lose no words', said.every(b => !/\[\d/.test(b)) && said.join(' ').replace(/\s+/g, ' ') === LONG.replace(/\s*\[\d+(?:,\s*\d+)*\]/g, '').replace(/\s+/g, ' '), said);
    ok('the question went to Q in the spoken register, with no earlier answers', asked[0] && asked[0].question === 'What is UOR?' && asked[0].register === 'spoken' && !asked[0].after, asked[0]);
    await A.page.keyboard.type('And holospace?'); await A.page.keyboard.press('Enter');
    ok('a follow-up names the earlier answer by its key', await W(A, () => R('q').ev.filter(e => e.from === 'q').length >= 5, null, 20000) && asked[1] && JSON.stringify(asked[1].after) === JSON.stringify(['blake3:' + '1'.repeat(64)]), asked[1]);
    reply = () => ({ status: 403, contentType: 'application/json', body: '{"error":"this origin may not ask Q"}' });
    await A.page.keyboard.type('Are you there?'); await A.page.keyboard.press('Enter');
    ok('a Q that cannot be reached says so in its chat', await W(A, () => R('q').ev.some(e => e.from === 'q' && /can't be reached/.test(e.body)), null, 15000));
    const n = await A.E(() => R('q').ev.length);
    await A.page.reload(); await W(A, () => typeof EN !== 'undefined' && EN.ready);
    ok('a reload keeps Q\'s chat, its messages and its pin', await W(A, n => { const r = S.rooms.find(x => x.q); return r && r.ev.length === n && r.pin && r.keys.length === 2; }, n));
    await A.E(() => openRoom('q')); await sleep(200);
    ok('a message of Q offers copy, forward and quote, and nothing the engine does', await A.E(() => Object.keys(msgActs([R('q').ev[1]])).sort().join() === 'copy,fwd,quote'));
    ok('Q\'s chat cannot be left', await A.E(() => { leaveDlg([R('q')]); return !document.querySelector('#scrim'); }));
    ok('Q\'s chat opens no info panel', await A.E(() => { S.panel = true; drawPanel(); return S.panel === false && document.querySelector('#panel').hidden; }));
    ok('no console errors', !A.errors.length, A.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
