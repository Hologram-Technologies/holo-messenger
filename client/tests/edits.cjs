// Edit history between two browsers (HM-CAP-076, HM-SUR-083): engine.versions gives a message as sent and each edit by its sender, the same on
// every browser; the dialog lists them oldest first, each marked against the one before. Usage: node edits.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    const has = (P, f) => W(P, f => S.rooms.find(r => r.id === S.cur).ev.some(e => e.addr && new Function('e', 'return ' + f)(e)), f, 60000);
    await A.E(() => { document.querySelector('#ta').value = 'Helo all of you'; send(); });
    await has(A, "e.body === 'Helo all of you'"); await has(B, "e.body === 'Helo all of you'");
    await A.E(() => { document.querySelector('#ta').value = 'An unedited one'; send(); }); await has(B, "e.body === 'An unedited one'");
    const edit = t => A.E(t => { const e = S.rooms.find(r => r.id === S.cur).ev.find(x => x.t === 'm' && x.addr && /all of you|everyone/.test(x.body)); startEdit(e.id); document.querySelector('#ta').value = t; saveEdit(); }, t);
    await edit('Hello all of you'); await has(B, "e.body === 'Hello all of you' && e.edited");
    await edit('Hello everyone'); await has(B, "e.body === 'Hello everyone' && e.edited");
    ok('the message shows its last edit on both browsers, marked edited', await has(A, "e.body === 'Hello everyone' && e.edited") && await has(B, "e.body === 'Hello everyone' && e.edited"));
    const ev = (P, t) => P.E(t => S.rooms.find(r => r.id === S.cur).ev.find(x => x.body === t).id, t);
    ok('an edited message offers Edit history; one never edited does not', await B.E(([a, b]) => { const r = S.rooms.find(x => x.id === S.cur); return !!msgActs([r.ev.find(x => x.id === a)]).hist && !msgActs([r.ev.find(x => x.id === b)]).hist; }, [await ev(B, 'Hello everyone'), await ev(B, 'An unedited one')]));
    ok('the word edited is a button', await B.E(id => !!document.querySelector(`.msg[data-id="${id}"] button[data-edits]`), await ev(B, 'Hello everyone')));
    await B.E(id => document.querySelector(`.msg[data-id="${id}"] [data-edits]`).click(), await ev(B, 'Hello everyone')); await sleep(800);
    const d = await B.E(() => [...document.querySelectorAll('#scrim .ver')].map(v => ({ head: v.querySelector('small').textContent, html: v.querySelector('div').innerHTML })));
    ok('Ben sees three versions, oldest first: as sent, then each edit', d.length === 3 && /As sent/.test(d[0].head) && /Edit 1/.test(d[1].head) && /Edit 2.*shown now/.test(d[2].head), d.map(x => x.head));
    ok('the first is the text as sent', d[0] && d[0].html === 'Helo all of you', d[0]);
    ok('each edit marks what changed against the one before', d[1] && /<del>Helo<\/del>/.test(d[1].html) && /<ins>Hello<\/ins>/.test(d[1].html) && d[2] && /<del>all<\/del>/.test(d[2].html) && /<ins>everyone<\/ins>/.test(d[2].html), d.map(x => x.html));
    await B.E(() => closeOverlay());
    await A.E(() => editHistory(S.rooms.find(r => r.id === S.cur).ev.find(x => x.body === 'Hello everyone'))); await sleep(800);
    ok('Ada, who wrote it, sees the same three', await A.E(() => document.querySelectorAll('#scrim .ver').length) === 3);
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
