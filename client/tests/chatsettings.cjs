// Settings that change what a chat shows (HM-FEA-070, HM-FEA-101, HM-CAP-096, HM-FEA-107): Show joins and leaves hides the lines saying who joined or left a group, and no other
// change line, and is kept after a reload; Suggest emoji, a typed :name: becoming its emoji, and Replace emoticons. Usage: node chatsettings.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    const bid = await connect(A, B, 'Ada', 'Ben');
    const team = await group(A, [bid], [B], 'Team');
    const tl = () => A.E(t => { setTab('chats'); openRoom(t); return document.querySelector('#tl').innerText; }, team);
    await W(A, t => /(Ben|1) joined/.test((openRoom(t), document.querySelector('#tl').innerText)), team, 30000);
    const on = await tl();
    ok('with Show joins and leaves on, the group says someone joined (three changes fold into one line)', /1 joined, 2 changes/.test(on), on);
    await A.E(() => { setTab('you'); settings('chats'); }); await sleep(300);
    ok('Settings, Chats has Show joins and leaves, on by default', await A.E(() => { const b = document.querySelector('#you [data-sw2="joins"]'); return !!b && b.getAttribute('aria-checked') === 'true' && /Show joins and leaves/.test(b.textContent); }));
    await A.page.click('#you [data-sw2="joins"]'); await sleep(200);
    const off = await tl();
    ok('turned off, the joined line is gone and the invited line stays', !/joined/.test(off) && /invited Ben/.test(off), off);
    await A.page.reload(); await W(A, () => EN.ready === 1, null, 60000); await sleep(1000);
    ok('it stays off after a reload', await A.E(() => S.set.joins === false) && !/joined/.test(await tl()));
    await A.E(() => { setTab('you'); settings('chats'); }); await sleep(300); await A.page.click('#you [data-sw2="joins"]'); await sleep(200);
    ok('turned on again, the line is back', /1 joined/.test(await tl()));
    // emoji while typing (HM-FEA-101, HM-CAP-096, HM-FEA-107)
    await A.E(() => { setTab('you'); settings('chats'); }); await sleep(300);
    ok('Settings, Chats has Suggest emoji on and Replace emoticons off by default', await A.E(() => ['emo', 'emote'].map(k => document.querySelector(`#you [data-sw2="${k}"]`)).map(b => b && b.getAttribute('aria-checked')).join() === 'true,false'));
    const typed = async t => { await A.E(t => { setTab('chats'); openRoom(t); const ta = document.querySelector('#ta'); ta.value = ''; ta.focus(); }, team); await A.page.keyboard.type(t, { delay: 20 }); await sleep(100); return A.E(() => ({ v: document.querySelector('#ta').value, pop: S.pop ? S.pop.items.length : 0 })); };
    ok('typing :jo lists emoji', (await typed(':jo')).pop > 0);
    const sc = await typed('so :joy: ');
    ok('a typed :joy: and a space becomes 😂', sc.v === 'so 😂 ', sc.v);
    await A.page.keyboard.press('Control+z'); await sleep(100);
    ok('undo brings the shortcode back', /:joy:/.test(await A.E(() => document.querySelector('#ta').value)), await A.E(() => document.querySelector('#ta').value));
    ok('with Replace emoticons off, :) stays as typed', (await typed('ok :) ')).v === 'ok :) ');
    await A.E(() => { setTab('you'); settings('chats'); }); await sleep(300); await A.page.click('#you [data-sw2="emote"]'); await A.page.click('#you [data-sw2="emo"]'); await sleep(200);
    ok('with it on, :) and a space becomes 🙂', (await typed('ok :) ')).v === 'ok 🙂 ');
    ok('with Suggest emoji off, :jo lists nothing', (await typed(':jo')).pop === 0);
    await A.E(() => { document.querySelector('#ta').value = ''; });
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
