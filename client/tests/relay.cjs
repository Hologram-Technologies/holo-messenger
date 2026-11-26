// The member relay (uor-comms #40) between three browsers where Ana and Cam have no direct path (the local rendezvous carries nothing between them).
// Ben passes messages on from the page's setting. Usage: node relay.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  S0.block('A', 'C');
  try {
    const A = await S0.open({ name: 'Ana', label: 'A' }), B = await S0.open({ name: 'Ben', label: 'B', offer: true }), Cm = await S0.open({ name: 'Cam', label: 'C', w: 412, h: 860, touch: true, offer: true }); all.push(A, B, Cm);
    ok('Pass messages on is off by default', await B.E(() => S.set.passOn === false));
    const aid = await connect(B, A, 'Ben', 'Ana'), cid = await connect(B, Cm, 'Ben', 'Cam');
    ok('on a computer, once the first chat exists, one notice offers to pass messages on, with its why, how and what', await W(B, () => [...document.querySelectorAll('.toast')].some(t => /Pass messages on for your chats\?/.test(t.textContent) && /cannot reach each other directly/.test(t.textContent) && /keeps no copy/.test(t.textContent) && /What passes through is encrypted/.test(t.textContent)), null, 15000));
    ok('the offer did not turn it on', await B.E(() => S.set.passOn === false && S.set.passAsked === true));
    ok('on a phone (a coarse pointer) no offer shows', await Cm.E(() => ![...document.querySelectorAll('.toast')].some(t => /Pass messages on/.test(t.textContent)) && !S.set.passAsked));
    await B.E(() => { for (const t of document.querySelectorAll('.toast')) t.remove(); });
    await group(B, [aid, cid], [A, Cm], 'Bridge');
    ok('Ana and Cam are in Bridge through Ben, and its name reached them', await W(A, () => { const r = S.rooms.find(x => !x.dm); return r && r.members.length === 3 && r.name === 'Bridge'; }) && await W(Cm, () => { const r = S.rooms.find(x => !x.dm); return r && r.members.length === 3 && r.name === 'Bridge'; }));
    const ah = await A.E(() => EN.me.hex), ch = await Cm.E(() => EN.me.hex); await sleep(3000);
    ok('Ana and Cam have no direct path: neither is the other\'s peer', !(await A.E(h => EN.me.transport.peers().includes(h), ch)) && !(await Cm.E(h => EN.me.transport.peers().includes(h), ah)));
    // Ben's page takes no text of its own from here (its content queue stopped), so only forwarding can carry it; otherwise his own member copy would be served
    await B.E(() => { ENGQ.at = 0; });
    const say = (P, t) => P.E(t => { openRoom(S.rooms.find(r => !r.dm).id); document.querySelector('#ta').value = t; send(); }, t);
    const got = (P, t, ms) => W(P, t => S.rooms.find(r => !r.dm).ev.some(e => e.body === t), t, ms);
    await say(A, 'Relay off.');
    ok('Ben passing nothing on: Cam receives the event through Ben, but not its text', await W(Cm, () => S.rooms.find(r => !r.dm).ev.some(e => e.miss && e.from !== 'me'), null, 15000) && !(await got(Cm, 'Relay off.', 12000)));
    await B.E(() => { setTab('you'); settings('privacy'); }); await sleep(300);
    ok('the setting in Privacy, with the same why, how and what', await B.E(() => { const t = document.querySelector('#you').innerText; return /Pass messages on for my chats/.test(t) && /cannot reach each other directly/.test(t) && /one step/.test(t) && /keeps no copy/.test(t) && /What passes through is encrypted/.test(t); }));
    await B.page.click('#you [data-sw2="passOn"]'); await sleep(300);
    ok('Ben turns it on with a tap', await B.E(() => S.set.passOn === true && document.querySelector('#you [data-sw2="passOn"]').getAttribute('aria-checked') === 'true'));
    await say(A, 'Relay on, from Ana.'); ok('Cam gets Ana\'s text through Ben', await got(Cm, 'Relay on, from Ana.', 20000));
    await say(Cm, 'Relay on, from Cam.'); ok('Ana gets Cam\'s text through Ben', await got(A, 'Relay on, from Cam.', 20000));
    ok('Ben kept no copy of what he passed on', await B.E(async () => { const r = S.rooms.find(x => !x.dm), l = EN.me.engine.timeline(r.room, { limit: 50 }).events.filter(t => t.action === 6).slice(-2); return (await Promise.all(l.map(t => EN.me.store.has(t.content)))).every(x => !x); }));
    await B.page.click('#you [data-sw2="passOn"]'); await sleep(300); await say(A, 'Relay off again.');
    ok('Ben turns it off: the text stops reaching Cam', await B.E(() => S.set.passOn === false) && !(await got(Cm, 'Relay off again.', 12000)));
    await B.page.click('#you [data-sw2="passOn"]'); await sleep(200); await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000); await B.E(() => { ENGQ.at = 0; });
    ok('a reload keeps the setting', await B.E(() => S.set.passOn === true));
    const bh = await B.E(() => EN.me.hex); await W(A, h => EN.me.transport.peers().includes(h), bh); await W(Cm, h => EN.me.transport.peers().includes(h), bh); await sleep(1000);
    await say(A, 'After the reload.'); ok('and is applied on start: Cam gets the text through Ben again', await got(Cm, 'After the reload.', 20000));
    await A.E(() => { setTab('you'); settings('about'); });
    ok('About says what the relay does, one step, the consent, and what this device does', await A.E(() => { const t = document.querySelector('#you').innerText; return /The member relay/.test(t) && /one step/.test(t) && /Pass messages on/.test(t) && /does not pass messages on/.test(t) && t.includes(ENGV.version.slice(0, 8)); }));
    for (const [nm, P] of [['A', A], ['B', B], ['C', Cm]]) { const x = await P.nox(); ok(`${nm}: no sideways scroll`, !x.length, x); }
    ok('no console errors', !A.errors.length && !B.errors.length && !Cm.errors.length, [A.errors, B.errors, Cm.errors]);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
