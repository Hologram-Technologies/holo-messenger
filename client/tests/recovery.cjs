// Recovery (uor-comms identity/README.md; HM-FEA-018, HM-JRN-016, HM-JRN-024, HM-FEA-123, HM-SUR-121, HM-SUR-122): the Prism frame's recovery kit, driven through the page.
// Ada saves her kit from the frame's panel, then recovers her Prism ID with it in a browser that never held it, and chats on as herself in the chats she was in. Usage: node recovery.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs'), fs = require('fs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  const panel = P => P.E(() => { const r = document.querySelector('prism-frame').shadowRoot.getElementById('account-panel'); if (!r.matches(':popover-open')) r.showPopover(); });
  const shown = (P, id) => P.E(id => { const e = document.querySelector('prism-frame').shadowRoot.getElementById(id); return !!e && !e.hidden; }, id);
  try {
    const A1 = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A1, B);
    const id = await A1.E(() => EN.me.hex), dev1 = await A1.E(() => prHex(EN.me.book.device));
    await connect(A1, B, 'Ada', 'Ben'); await A1.E(() => openRoom(S.rooms.find(r => r.dm).id)); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    await B.E(() => { document.querySelector('#ta').value = 'From Ben, before the loss'; send(); }); await W(A1, () => R(S.cur).ev.some(e => e.body === 'From Ben, before the loss'));
    // the kit
    await panel(A1);
    ok('the frame\'s panel offers to save the recovery kit on its first screen (You, Devices opens the same panel one step in, on its list of devices)', await W(A1, () => { const r = document.querySelector('prism-frame').shadowRoot, k = r.getElementById('account-kit'); return r.getElementById('account-panel').matches(':popover-open') && !!k && !k.hidden && /Save your recovery kit/.test(k.textContent); }, null, 20000), await A1.E(() => (document.querySelector('prism-frame').shadowRoot.getElementById('account-kit') || {}).textContent));
    const [dl] = await Promise.all([A1.page.waitForEvent('download', { timeout: 20000 }), A1.page.locator('#account-kit-save').click()]), file = await dl.path(), kit = JSON.parse(fs.readFileSync(file, 'utf8'));
    ok('Save hands over a file: a recovery kit of Ada\'s Prism ID', dl.suggestedFilename() === 'prism-id-recovery-kit.json' && kit.kind === 'prism/recovery-kit/1' && kit.prism === 'sha256:' + id && Array.isArray(kit.records), { name: dl.suggestedFilename(), kind: kit.kind, prism: kit.prism });
    await A1.page.keyboard.press('Escape');
    // every device lost: a browser that never held the ID
    const A3 = await S0.open({ name: 'Somebody' }); all.push(A3);
    ok('the new browser starts under an ID of its own', await A3.E(i => EN.me.hex !== i, id));
    await panel(A3); await A3.page.locator('#account-recover').click();
    ok('Recover with a kit asks for the kit, and says what it does', await W(A3, () => { const v = document.querySelector('prism-frame').shadowRoot.getElementById('account-view-recover'); return !!v && !v.hidden && /every other device is removed/.test(v.textContent); }, null, 15000));
    await A3.page.locator('#account-kit-file').setInputFiles(file);
    ok('with the kit, this browser becomes a device of Ada\'s Prism ID', await W(A3, i => (document.querySelector('prism-frame').account || {}).id === 'sha256:' + i, id, 40000), await A3.E(() => (document.querySelector('prism-frame').account || {}).id));
    ok('the frame holds a new kit to save, since the old one was used', await W(A3, () => { const k = document.querySelector('prism-frame').shadowRoot.getElementById('account-kit'); return !!k && !k.hidden; }, null, 15000));
    await A3.page.keyboard.press('Escape'); await A3.page.reload();
    ok('the chats this browser had were under its own ID: the page says so and offers Start fresh', await W(A3, () => /under another Prism ID/.test((document.querySelector('#onb') || {}).innerText || ''), null, 60000), await A3.E(() => (document.querySelector('#onb') || {}).innerText));
    await A3.page.click('#onb [data-o="fresh"]'); await W(A3, () => (EN.ready === 1 && !document.querySelector('#onb')) || !!document.querySelector('#onb #nm'), null, 60000);
    if (await A3.E(() => !!document.querySelector('#onb #nm'))) { await A3.page.fill('#nm', 'Ada'); await A3.page.keyboard.press('Enter'); await A3.page.waitForSelector('#onb [data-o="ok"]', { timeout: 20000 }); await A3.page.click('#onb [data-o="ok"]'); }
    ok('Start fresh: it chats as Ada\'s Prism ID, with a device of its own', await W(A3, i => EN.ready === 1 && EN.me.hex === i, id, 60000) && (await A3.E(() => prHex(EN.me.book.device))) !== dev1);
    // the chats come back from the people in them, not from the lost browser
    ok("the direct chat with Ben reaches the recovered browser from Ben", await W(A3, () => S.rooms.some(r => r.dm), null, 60000), await A3.E(() => S.rooms.map(r => [r.name, !!r.invite])));
    await W(A3, () => { const r = S.rooms.find(x => x.dm); return !!r && EN.me.engine.eventsOf(r.room).length >= 3; }, null, 30000);   // the create, her lost device's join, and Ben's message
    const st = await A3.E(() => { const L = EN.lib, me = EN.me.engine, r = S.rooms.find(x => x.dm), ev = me.eventsOf(r.room); return { invite: !!r.invite, mine: (me.members(r.room).find(x => x.member === EN.me.hex) || {}).status, held: ev.length, acts: ev.map(e => L.ev.decode(e.bytes).action).join(""), log: (EN.log || []).slice(-6) }; });
    const bs = await B.E(() => { const L = EN.lib, me = EN.me.engine, r = S.rooms.find(x => x.dm), ev = me.eventsOf(r.room); return { ada: me.members(r.room).filter(x => x.member !== EN.me.hex).map(x => x.status), held: ev.length, acts: ev.map(e => L.ev.decode(e.bytes).action).join("") }; });
    console.log("NOTE the chat on the recovered browser: " + JSON.stringify(st) + "; on Ben's: " + JSON.stringify(bs));
    ok("the chat arrives as one Ada is in, not as an invitation: her lost device's join is admitted once Ben's events build on it (uor-comms #67)", !st.invite && st.mine === 2 && st.acts === bs.acts, { st, bs });
    await A3.E(() => { openRoom(S.rooms.find(r => r.dm && !r.invite).id); document.querySelector("#ta").value = "After recovery"; send(); });
    ok("Ben receives what Ada sends from it, and can open it", await W(B, () => R(S.cur).ev.some(e => e.body === "After recovery" && !e.lock), null, 40000), await B.E(() => R(S.cur).ev.map(e => [e.body, e.lock])));
    await B.E(() => { document.querySelector("#ta").value = "Welcome back"; send(); });
    ok("and she opens what Ben sends after it", await W(A3, () => R(S.cur).ev.some(e => e.body === "Welcome back" && !e.lock), null, 40000), await A3.E(() => R(S.cur).ev.map(e => [e.body, e.lock])));
    const both = [await A3.E(() => EN.me.engine.eventsOf(S.rooms.find(x => x.dm).room).length), await B.E(() => EN.me.engine.eventsOf(S.rooms.find(x => x.dm).room).length)];
    ok("both browsers hold the same events of the chat", both[0] === both[1] && both[0] >= 5, both);
    ok('no console errors', !A3.errors.length && !B.errors.length, [A3.errors, B.errors]);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
