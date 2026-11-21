// Two browsers over the real ntfy.sh, with the engine fetched from uor-foundation.github.io as a person's browser does. It reaches public servers,
// so it runs only when asked: node real-ntfy.cjs --real-ntfy
if (!process.argv.includes('--real-ntfy')) { console.log('skipped: this run reaches ntfy.sh and uor-foundation.github.io; pass --real-ntfy to run it'); process.exit(0); }
const H = require('./lib/harness.cjs'), { counter, W, sleep } = require('./lib/check.cjs');
(async () => { const S0 = await H.start({ engine: null, realNtfy: true }), C = counter(), { ok } = C, all = [];
  const W60 = (p, f, a) => W(p, f, a, 60000);
  try { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 412, h: 860, touch: true, scheme: 'dark' }); all.push(A, B);
    ok('both start from cleared storage on the published engine the page pins', await A.E(() => EN.ready === 1 && ENGV.size > 0) && await B.E(() => EN.ready === 1));
    const link = await A.E(() => EN.me.book.invite(location.href.split('#')[0])); await B.page.goto(link); await sleep(800); await B.page.fill('#cn2', 'Ada'); await B.page.click('#ok');
    ok('they connect over ntfy.sh and prove each other', await W60(A, () => EN.me.transport.peers().length === 1 && EN.status === 'online') && await W60(B, () => EN.me.transport.peers().length === 1));
    ok('Ada receives the chat as an invitation', await W60(A, () => S.rooms.some(r => r.dm && r.invite)));
    await A.E(() => previewRoom(S.rooms.find(r => r.dm && r.invite).id)); await sleep(300); await A.page.fill('#cn2', 'Ben'); await A.page.click('#pj');
    ok('Ada joins, named Ben', await W60(A, () => S.rooms.some(r => r.dm && !r.invite && r.name === 'Ben')));
    await A.E(() => { document.querySelector('#ta').value = 'Hello from Ada.'; send(); }); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('Ben receives Ada\'s message, from Ada as he named her', await W60(B, () => R(S.cur).ev.some(e => e.body === 'Hello from Ada.' && U[e.from].n === 'Ada')));
    await B.page.type('#ta', 'Hel'); ok('Ada sees Ben typing', await W(A, () => document.querySelector('#sub').textContent === 'typing…', null, 15000));
    await B.E(() => { document.querySelector('#ta').value = 'Hello from Ben.'; send(); });
    ok('Ada receives Ben\'s message', await W60(A, () => R(S.cur).ev.some(e => e.body === 'Hello from Ben.')));
    for (const [n, p] of [['A', A], ['B', B]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); }
    ok('no console errors', !A.errors.length && !B.errors.length, [A.errors, B.errors]);
    ok('nothing went through the local rendezvous', S0.posts() === 0, S0.posts());
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
