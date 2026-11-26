// Room settings through the engine: a group's name, description and picture, who can join and the powers, between three browsers,
// and a fourth linked to Ada but not invited. Usage: node settings.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect } = require('./lib/check.cjs');
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const PNG2 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mNk+M9Qz0AEYBxVSF+FAP5FDvcfRYWgAAAAAElFTkSuQmCC', 'base64');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  const rOf = (p, k) => p.E(k => { const r = S.rooms.find(x => x.eng === k); return r && { name: r.name, topic: r.topic, pic: r.pic ? r.pic.length : 0, open: r.est && r.est.open, power: r.est && r.est.power, miss: r.setMiss }; }, k);
  const lines = (p, k) => p.E(k => { const r = S.rooms.find(x => x.eng === k); return r.ev.filter(e => e.t === 's').map(e => sysText(e, r)); }, k);
  const info = (p, k) => p.E(k => { const r = S.rooms.find(x => x.eng === k); r.ph = []; openRoom(r.id); S.panel = true; drawPanel(); const t = document.querySelector('#panel').innerText; S.panel = false; drawPanel(); return t; }, k);
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 412, h: 860, touch: true, scheme: 'dark' }), Cm = await S0.open({ name: 'Cam' }), D = await S0.open({ name: 'Dan', w: 320, h: 700, touch: true }); all.push(A, B, Cm, D);
    ok('the loader checked the pin', await A.E(() => ENGV.size > 0 && EN.ready === 1));
    const bid = await connect(A, B, 'Ada', 'Ben'), cid = await connect(A, Cm, 'Ada', 'Cam'); await connect(A, D, 'Ada', 'Dan');
    await A.E(([b, c, pic]) => makeRoom({ name: 'Plans', topic: 'Weekend plans', pic, members: ['me', b, c] }), [bid, cid, PNG1]); await sleep(500); await A.E(() => closeOverlay());
    ok('Ada creates Plans: the name, description and picture come from engine.state', await W(A, () => { const r = S.rooms.find(x => x.name === 'Plans'); return r && r.invited.length === 2 && r.topic === 'Weekend plans' && !!r.pic && !!r.est.name; }));
    const k = await A.E(() => S.rooms.find(r => r.name === 'Plans').eng);
    ok('the page keeps no room name of its own: no room record in its database', await A.E(async () => ![...(await engDbAll('meta')).keys()].some(x => /^[0-9a-f]{64}$/.test(x))));
    for (const P of [B, Cm]) { await W(P, k => S.rooms.some(r => r.eng === k && r.invite), k); await P.E(k => previewRoom(S.rooms.find(r => r.eng === k).id, 'joining'), k); await W(P, k => { const r = S.rooms.find(x => x.eng === k); return r && !r.invite; }, k); await closeAll(P); }
    ok('both join', await W(A, k => S.rooms.find(r => r.eng === k).members.length === 3, k));
    for (const [P, n] of [[B, 'Ben'], [Cm, 'Cam']]) {
      ok(`${n} holds the settings addresses (state)`, await W(P, k => { const r = S.rooms.find(x => x.eng === k); return r && r.est && !!r.est.name && !!r.est.picture && !!r.est.description; }, k, 15000));
      ok(`${n} sees the name, description and picture`, await W(P, k => { const r = S.rooms.find(x => x.eng === k); return r && r.name === 'Plans' && r.topic === 'Weekend plans' && !!r.pic && !r.setMiss; }, k, 20000), await rOf(P, k)); }
    await A.E(k => { closeOverlay(); openRoom(S.rooms.find(r => r.eng === k).id); editRoom(); }, k); await sleep(200);
    ok('Ada\'s edit dialog offers name, description and picture (mayChangeSetting)', await A.E(() => !document.querySelector('#en').disabled && !document.querySelector('#et').disabled && !!document.querySelector('#epb')));
    await A.page.click('#epb'); const [fc] = await Promise.all([A.page.waitForEvent('filechooser'), A.page.click('#menu [data-s="file"]')]); await fc.setFiles({ name: 'p.png', mimeType: 'image/png', buffer: PNG2 }); await sleep(400);
    await A.E(() => { document.querySelector('#en').value = 'Plans 2'; document.querySelector('#et').value = 'Now Sunday'; document.querySelector('#es').click(); });
    ok('Ada renames, describes and pictures it through changeSetting', await W(A, k => { const r = S.rooms.find(x => x.eng === k); return r.name === 'Plans 2' && r.topic === 'Now Sunday' && r.pic && r.pic.length < 200; }, k), await rOf(A, k));
    for (const [P, n] of [[B, 'Ben'], [Cm, 'Cam']]) {
      ok(`${n} sees the new name, description and picture`, await W(P, ([k, u]) => { const r = S.rooms.find(x => x.eng === k); return r.name === 'Plans 2' && r.topic === 'Now Sunday' && r.pic === u; }, [k, 'data:image/png;base64,' + PNG2.toString('base64')], 20000), await rOf(P, k));   // the new picture itself: the first one is as small, so a length cannot tell them apart
      ok(`${n}'s line names the new name`, await W(P, k => { const r = S.rooms.find(x => x.eng === k); return r.ev.some(e => e.t === 's' && e.from !== 'me' && / changed the name to Plans 2$/.test(sysText(e, r))); }, k, 20000), await lines(P, k));
      const t = await info(P, k); ok(`${n}: the info has no "not reached" note once the bytes are here`, /Plans 2/.test(t) && !/has not reached/.test(t), t.slice(0, 300)); }
    await B.E(([k, c]) => { closeOverlay(); openRoom(S.rooms.find(r => r.eng === k).id); profile(EN.who.get(c)); }, [k, await Cm.E(() => EN.me.hex)]); await sleep(300);
    ok('Ben (power 0) sees no Remove, Ban, Lift the ban or role rows on Cam\'s card', !/Remove from group|Lift the ban|Make admin|Make moderator|Dismiss/.test(await dlg(B)), await dlg(B));
    await B.E(() => { closeOverlay(); editRoom(); }); await sleep(200);
    ok('Ben\'s edit dialog: nothing offered, no Save', await B.E(() => document.querySelector('#en').disabled && document.querySelector('#et').disabled && !document.querySelector('#epb') && !document.querySelector('#es')));
    await B.E(() => { closeOverlay(); card('roles'); }); await sleep(200);
    ok('Ben\'s roles card shows the settings and no setting control', await B.E(() => /Who can remove people/.test(document.querySelector('#panel').innerText) && !document.querySelector('#panel [data-eset]')));
    await B.E(c => engAct('removing', () => EN.me.engine.kick(R(S.cur).room, EN.lib.ev.unhex(c))), await Cm.E(() => EN.me.hex)); await sleep(300);
    ok('a forced removal says needs power, in plain words', /too low for this/.test(await dlg(B)) && /needs power/.test(await dlg(B)), await dlg(B)); await closeAll(B);
    await B.E(() => engAct('the change of the name', () => EN.me.engine.changeSetting(R(S.cur).room, 'name', engUtf8('Mine')))); await sleep(300);
    ok('a forced rename below the settings power says needs power, in plain words about settings', /too low to change its settings/.test(await dlg(B)) && /needs power/.test(await dlg(B)), await dlg(B)); await closeAll(B);
    await A.E(() => engAct('the change of who can remove people', () => EN.me.engine.changeSetting(R(S.cur).room, 'power.kick', 101))); await sleep(300);
    ok('a power above one\'s own says not allowed, in plain words about the change', /do not allow this change/.test(await dlg(A)) && /not allowed/.test(await dlg(A)), await dlg(A)); await closeAll(A);
    await A.E(() => card('roles')); await sleep(200);
    ok('Ada\'s roles card offers Invite only, Anyone with the link and the powers', await A.E(() => !!document.querySelector('#panel [data-eset="open:true"]') && !!document.querySelector('#panel [data-eset="power.kick:0"]') && !document.querySelector('#panel [data-eset="power.kick:101"]')));
    await A.page.click('#panel [data-eset="open:true"]');
    for (const [P, n] of [[A, 'Ada'], [B, 'Ben'], [Cm, 'Cam']]) ok(`${n}: the group is open`, await W(P, k => S.rooms.find(r => r.eng === k).est.open === true, k));
    await A.page.click('#panel [data-eset="open:false"]'); await W(A, k => S.rooms.find(r => r.eng === k).est.open === false, k);
    ok('Dan, linked to Ada and not invited, does not hold the group', await D.E(k => !S.rooms.some(r => r.eng === k), k));
    await A.page.click('#panel [data-eset="power.kick:0"]');
    for (const [P, n] of [[A, 'Ada'], [B, 'Ben'], [Cm, 'Cam']]) ok(`${n}: who can remove people is now everyone`, await W(P, k => S.rooms.find(r => r.eng === k).est.power.kick === 0, k));
    await B.E(() => card('roles')); await sleep(200); ok('Ben\'s roles card says everyone can remove people', await B.E(() => /Who can remove people\s*Everyone/.test(document.querySelector('#panel').innerText)));
    await A.page.click('#panel [data-eset="power.kick:50"]'); await W(A, k => S.rooms.find(r => r.eng === k).est.power.kick === 50, k); await sleep(1500);
    const want = [/changed the name/, /changed the description/, /changed the picture/, /changed the room/];
    for (const [P, n] of [[A, 'Ada'], [B, 'Ben'], [Cm, 'Cam']]) { const l = await lines(P, k); ok(`${n}: system lines for name, description, picture and the room`, want.every(w => l.some(x => w.test(x))) && l.filter(x => /changed the room/.test(x)).length >= 2, l); }
    ok('Ada\'s line names the new name', (await lines(A, k)).includes('You changed the name to Plans 2'));
    const before = await Promise.all([A, B, Cm].map(p => rOf(p, k)));
    for (const P of [A, B, Cm]) { await P.page.reload(); await W(P, () => EN.ready === 1, null, 60000); await closeAll(P); } await sleep(2000);
    const after = await Promise.all([A, B, Cm].map(p => rOf(p, k)));
    for (const [i, n] of ['Ada', 'Ben', 'Cam'].entries()) { ok(`${n}: reload restores name, description, picture, open and powers`, JSON.stringify(after[i]) === JSON.stringify(before[i]), { before: before[i], after: after[i] });
      ok(`${n}: system lines after reload`, (await lines([A, B, Cm][i], k)).filter(x => /changed/.test(x)).length >= 6); }
    for (const [n, p] of [['A', A], ['B', B], ['D', D]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); }
    for (const [n, p] of [['A', A], ['B', B], ['C', Cm], ['D', D]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
