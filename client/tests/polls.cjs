// Polls between two browsers (HM-CAP-074, HM-FEA-052, HM-JRN-036, HM-SUR-066, HM-SUR-079, HM-SUR-086, HM-FEA-089, HM-SUR-246 and the end half of
// HM-SUR-085): uor-comms kinds 10 and 11, a vote (12) and the end (13), which every browser counts the same. Usage: node polls.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    const poll = (P, q) => P.E(q => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === q && e.addr); return e && { id: e.id, ...e.poll, html: (document.querySelector(`.msg[data-id="${e.id}"] .poll`) || {}).innerHTML || '' }; }, q);
    const until = (P, q, f) => W(P, ([q, f]) => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === q && e.addr); return !!e && new Function('p', 'return ' + f)(e.poll); }, [q, f], 60000);
    const vote = (P, q, k) => P.E(([q, k]) => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === q); document.querySelector(`.msg[data-id="${e.id}"] [data-vote="${k}"]`).click(); }, [q, k]);

    await A.E(() => attachMenu(document.querySelector('[data-attach]'))); await sleep(300);
    ok('the attach menu offers a poll as its sixth entry', await A.E(() => [...document.querySelectorAll('[data-a]')].map(b => b.dataset.a).join()) === 'media,cam,any,loc,contact,poll');
    await A.page.click('[data-a="poll"]'); await sleep(300);
    ok('a new poll starts with two answers, which cannot be removed below two', await A.E(() => document.querySelectorAll('[data-popt]').length === 2 && [...document.querySelectorAll('[data-poptx]')].every(b => b.disabled)));
    await A.page.click('#psend'); await sleep(200);
    ok('with no question it says so and sends nothing', /Ask a question/.test(await A.E(() => document.querySelector('#pwhy').textContent)));
    await A.page.fill('#pq', 'Lunch?'); await A.page.click('#padd'); await A.page.click('#padd'); await sleep(100);
    ok('Add an answer adds a field, and then answers can be removed', await A.E(() => document.querySelectorAll('[data-popt]').length === 4 && [...document.querySelectorAll('[data-poptx]')].every(b => !b.disabled)));
    await A.page.click('.popr:last-child [data-poptx]');
    const fields = await A.page.$$('[data-popt]'); for (const [i, t] of ['Soup', 'Salad', 'Pie'].entries()) await fields[i].fill(t);
    await A.page.click('#psend');
    ok('the poll reaches Ben with its question and three answers, one answer each', await until(B, 'Lunch?', "p.opts.join() === 'Soup,Salad,Pie' && !p.many && !p.ended"));
    const shown = await poll(B, 'Lunch?');
    ok('Ben sees the question, the answers, Choose one and who voted', /Lunch\?/.test(shown.html) && /Choose one/.test(shown.html) && (shown.html.match(/data-vote=/g) || []).length === 3 && /0 people voted/.test(shown.html), shown.html.slice(0, 300));
    ok('only Ada, who asked, is offered End poll', /data-pollend/.test((await poll(A, 'Lunch?')).html) && !/data-pollend/.test(shown.html));
    ok('a poll is not edited or forwarded', await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll); const a = msgActs([e]); return !a.edit && !a.fwd; }));

    await vote(B, 'Lunch?', 2);
    ok('Ben votes Salad: both browsers count one vote for Salad, his', await until(A, 'Lunch?', "p.votes[1].length === 1 && p.votes[0].length === 0") && await until(B, 'Lunch?', "p.mine.join() === '2'"));
    await vote(B, 'Lunch?', 3);
    ok('Ben picks Pie instead: his vote moves, never counted twice', await until(A, 'Lunch?', "p.votes[2].length === 1 && p.votes[1].length === 0"));
    await vote(A, 'Lunch?', 3);
    ok('Ada votes Pie too: two votes, both browsers', await until(B, 'Lunch?', "p.votes[2].length === 2") && /2 people voted/.test((await poll(B, 'Lunch?')).html));
    await vote(B, 'Lunch?', 3);
    ok('Ben picks his own answer again: his vote is taken back', await until(A, 'Lunch?', "p.votes[2].length === 1 && p.votes[2][0] === 'me'") && await until(B, 'Lunch?', "p.mine.length === 0"));

    // several answers
    await A.E(() => pollDlg()); await sleep(300);
    await A.page.fill('#pq', 'Which days?'); const f2 = await A.page.$$('[data-popt]'); await f2[0].fill('Mon'); await f2[1].fill('Tue'); await A.page.click('#pmany'); await A.page.click('#psend');
    ok('a poll with several answers says Choose any', await until(B, 'Which days?', 'p.many') && /Choose any/.test((await poll(B, 'Which days?')).html));
    await vote(B, 'Which days?', 1); await until(B, 'Which days?', "p.mine.join() === '1'"); await vote(B, 'Which days?', 2);
    ok('Ben picks both days: one vote naming both', await until(A, 'Which days?', "p.votes[0].length === 1 && p.votes[1].length === 1"));
    await vote(B, 'Which days?', 1);
    ok('pressing Mon again takes Mon out and keeps Tue', await until(A, 'Which days?', "p.votes[0].length === 0 && p.votes[1].length === 1"));

    // ending
    await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === 'Lunch?'); document.querySelector(`.msg[data-id="${e.id}"] [data-pollend]`).click(); }); await sleep(300);
    ok('End poll asks first', /End this poll\?/.test(await dlg(A)) && /Nobody can vote once it ends/.test(await dlg(A)));
    await A.page.click('#ok');
    ok('then it is ended on both browsers, with its final results', await until(B, 'Lunch?', 'p.ended') && /Ended · final results/.test((await poll(B, 'Lunch?')).html));
    ok('an ended poll takes no vote: its answers are disabled, and End poll is gone', await B.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === 'Lunch?'); return [...document.querySelectorAll(`.msg[data-id="${e.id}"] [data-vote]`)].every(b => b.disabled); }) && !/data-pollend/.test((await poll(A, 'Lunch?')).html));
    await B.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === 'Lunch?'); pollVote(e, 1); }); await sleep(2000);
    ok('a vote asked for anyway is not sent, and the result stands', await A.E(() => S.rooms.find(r => r.id === S.cur).ev.find(e => e.poll && e.poll.q === 'Lunch?').poll.votes.map(v => v.length).join()) === '0,0,1');

    // the list of the chat's polls
    await B.E(() => { S.panel = true; drawPanel(); }); await sleep(300);
    ok('the chat\'s info has Polls, counting two', await B.E(() => /Polls\s*2/.test((document.querySelector('[data-polls]') || {}).innerText || '')));
    await B.E(() => document.querySelector('[data-polls]').click()); await sleep(300);
    const list = await B.E(() => ({ rows: [...document.querySelectorAll('[data-pollgo]')].map(b => b.innerText.replace(/\s+/g, ' ')) }));
    ok('it lists them newest first, running and ended', list.rows.length === 2 && /Which days\?.*Running/.test(list.rows[0]) && /Lunch\?.*Ended/.test(list.rows[1]), list);
    await B.page.click('[data-pollgo] >> nth=1'); await sleep(500);
    ok('pressing one goes to it in the chat', await B.E(() => { const m = document.querySelector('#tl .msg.act'); return !!m && /Lunch\?/.test(m.innerText); }));
    ok('the chat list names a poll in words', /Poll: Which days\?/.test(await A.E(() => document.querySelector('#list').innerText)));
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
