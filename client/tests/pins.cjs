// Pinned messages (HM-CAP-073, HM-FEA-053, HM-SUR-077, HM-SUR-080, HM-SUR-085) between two browsers in a direct chat: a pin and an unpin are
// content the engine keeps (uor-comms kinds 8 and 9, engine.pinned), so both people see the same pins. Usage: node pins.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    const say = (P, t) => P.E(t => { openRoom(S.rooms.find(r => r.dm).id); document.querySelector('#ta').value = t; send(); }, t);
    const has = (P, t) => W(P, t => S.rooms.find(r => r.dm).ev.some(e => e.body === t && e.addr), t, 60000);
    await say(A, 'First'); await has(B, 'First'); await say(B, 'Second'); await has(A, 'Second'); await say(A, 'Third');
    ok('both browsers show the three messages', (await Promise.all([A, B].flatMap(p => ['First', 'Second', 'Third'].map(t => has(p, t))))).every(Boolean));
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    const ev = t => S.rooms.find(r => r.dm).ev.find(e => e.body === t);
    const pinned = (P, n) => W(P, n => (S.rooms.find(r => r.dm).pins || []).length === n, n, 60000);
    const bar = P => P.E(() => { const el = document.querySelector('#pins'); return el && !el.hidden ? el.innerText.replace(/\s+/g, ' ').trim() : null; });
    const act = (P, t) => P.E(t => { const e = S.rooms.find(r => r.dm).ev.find(e => e.body === t), a = msgActs([e]); return a.pin ? (doAct('pin', [e]), a.pin[0]) : null; }, t);

    ok('nothing pinned: no bar, and a message offers Pin', await bar(A) === null && await A.E(() => msgActs([S.rooms.find(r => r.dm).ev.find(e => e.body === 'Second')]).pin[0]) === 'Pin');
    ok('the rule: a member pins a sent message, never a failed one, and a non-member never', await A.E(() => messageAction('pin', false, true, false, false) === true && messageAction('pin', true, true, true, false) === true && messageAction('pin', true, true, false, true) === false && messageAction('pin', true, false, false, false) === false));
    ok('Ada pins Ben\'s message: the menu said Pin', await act(A, 'Second') === 'Pin');
    ok('both browsers hold one pin', await pinned(A, 1) && await pinned(B, 1));
    await sleep(400);
    ok('each shows the bar over the messages with its text', /Pinned/.test(await bar(A)) && /Second/.test(await bar(A)) && /Second/.test(await bar(B)), [await bar(A), await bar(B)]);
    ok('the same message now offers Unpin, on both', await A.E(() => msgActs([S.rooms.find(r => r.dm).ev.find(e => e.body === 'Second')]).pin[0]) === 'Unpin' && await B.E(() => msgActs([S.rooms.find(r => r.dm).ev.find(e => e.body === 'Second')]).pin[0]) === 'Unpin');
    ok('Ben pins another: either person pins in a direct chat', await act(B, 'First') === 'Pin' && await pinned(A, 2) && await pinned(B, 2));
    await sleep(400);
    ok('the bar shows the newest pin and counts them', /2 of 2/.test(await bar(A)) && /First/.test(await bar(A)), await bar(A));
    await A.page.click('#pins [data-pinbar]'); await sleep(500);
    ok('a press goes to the message shown, and the bar moves to the pin before', await A.E(() => { const m = document.querySelector('#tl .msg.act'); return !!m && /First/.test(m.innerText); }) && /1 of 2/.test(await bar(A)) && /Second/.test(await bar(A)), await bar(A));
    await sleep(1800); await A.page.click('#pins [data-pinbar]'); await sleep(500);   // the mark on the message reached before fades after 1.6 s
    ok('the next press goes to that one and the bar is back at the newest', await A.E(() => { const m = document.querySelector('#tl .msg.act'); return !!m && /Second/.test(m.innerText); }) && /2 of 2/.test(await bar(A)));
    ok('no row stands for a pin: three messages, no notice', await A.E(() => { const l = S.rooms.find(r => r.dm).ev.filter(e => e.t === 'm'); return l.length === 3 && !l.some(e => e.notice); }) && await B.E(() => S.rooms.find(r => r.dm).ev.filter(e => e.t === 'm').length === 3));
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    ok('the bar and the menu draw their pin icon: no undefined in the bar or the menu', await A.E(() => { const e = S.rooms.find(r => r.dm).ev.find(x => x.body === 'Second'); return !document.querySelector('#pins').innerHTML.includes('undefined') && /<svg/.test(document.querySelector('#pins').innerHTML) && /<svg/.test(msgActs([e]).pin[1]); }));

    await A.page.click('#pins [data-pinall]'); await sleep(300);
    const card = await A.E(() => { const s = document.querySelector('#scrim, #menu'); return { text: s ? s.innerText.replace(/\s+/g, ' ') : '', rows: document.querySelectorAll('[data-pingo]').length, unpin: document.querySelectorAll('[data-unpin]').length, all: !!document.querySelector('[data-unpinall]') }; });
    ok('the list has every pin, newest first, each with Unpin, and Unpin all', card.rows === 2 && card.unpin === 2 && card.all && card.text.indexOf('First') < card.text.indexOf('Second'), card);
    await A.page.click('[data-unpin] >> nth=0');
    ok('Unpin in the list takes that pin from both browsers', await pinned(A, 1) && await pinned(B, 1) && /Second/.test(await bar(B)), await bar(B));
    await A.E(() => closeOverlay()); await A.page.click('#pins [data-pinall]'); await sleep(300);
    ok('with one pin the list offers no Unpin all', await A.E(() => document.querySelectorAll('[data-pingo]').length === 1 && !document.querySelector('[data-unpinall]')));
    await A.E(() => closeOverlay());

    ok('a third pin', await act(A, 'Third') === 'Pin' && await pinned(A, 2) && await pinned(B, 2));
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('the pins are there again after a reload', await pinned(B, 2) && /2 of 2/.test(await bar(B)) && /Third/.test(await bar(B)), await bar(B));
    await A.page.click('#pins [data-pinall]'); await sleep(300); await A.page.click('[data-unpinall]'); await sleep(300);
    ok('Unpin all asks first', /Unpin all 2 messages\?/.test(await dlg(A)) && await A.E(() => (S.rooms.find(r => r.dm).pins || []).length === 2), await dlg(A));
    await A.page.click('#ok');
    ok('then every pin goes, on both, and the bar with them', await pinned(A, 0) && await pinned(B, 0) && (await sleep(400), await bar(A) === null && await bar(B) === null));

    ok('a pin of a message that is then deleted is no longer listed', await act(A, 'Third') === 'Pin' && await pinned(B, 1)
      && await A.E(async () => { const r = S.rooms.find(x => x.dm), e = r.ev.find(x => x.body === 'Third'); await EN.me.engine.redact(r.room, EN.lib.ev.unhex(e.addr)); await engSync(); engRedraw(); return true; })
      && await pinned(A, 0) && await pinned(B, 0));
    const rules = await A.E(() => ({ source: RULES.source, asked: RULES.asked, differ: RULES.differ.length, note: RULES.note }));   // the pin action is one of the answers the page compares with the holo, when it can open it
    if (rules.source === 'the verified holo') ok('the holo answers the pin rule as the copy in the page does: 189 answers, none differ', rules.asked === 189 && !rules.differ, rules);
    else console.log('KNOWN-GAP the page could not open the rules holo, so it ran on its built-in copies, which compare-model.mjs checks against the model: ' + rules.note);
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
