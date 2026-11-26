// Profiles (uor-comms decision 31, host/profiles.mjs): a person's name and picture as a record their device signs, between two browsers.
// A person shows by the name you gave them, else by the name they chose, else by the start of their identity. Usage: node profiles.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep } = require('./lib/check.cjs');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    ok('the engine runs with profiles, and each person\'s own name is published as theirs', await A.E(() => { const p = EN.me.engine.profiles; return !!p && (p.of(EN.me.identity) || {}).name === 'Ada'; }));
    // Ben opens Ada's link and gives her no name; Ada joins and gives him none
    const link = await A.E(() => EN.me.book.invite(location.href.split('#')[0]));
    await B.page.goto(link); await sleep(600); await B.page.waitForSelector('#cn2'); await B.page.click('#ok');
    ok('Ada receives the chat as an invitation', await W(A, () => S.rooms.some(r => r.dm && r.invite)), await A.E(() => [S.rooms.length, EN.me.transport.peers().length])); await A.E(() => previewRoom(S.rooms.find(r => r.dm && r.invite).id)); await A.page.waitForSelector('#pj'); await A.page.click('#pj');
    ok('unnamed, Ada shows to Ben by the name she chose', await W(B, () => S.rooms.some(r => r.dm && r.name === 'Ada')), await B.E(() => S.rooms.map(r => r.name)));
    ok('unnamed, Ben shows to Ada by the name he chose', await W(A, () => S.rooms.some(r => r.dm && !r.invite && r.name === 'Ben')), await A.E(() => S.rooms.map(r => r.name)));
    const aid = await B.E(() => S.rooms.find(r => r.dm).dm);
    ok('Ben holds it as her name, not as a name he gave', await B.E(id => U[id].pn === 'Ada' && !U[id].named, aid));
    // a name Ben gives wins, and stays his alone
    await B.E(id => setName(id, 'Boss'), aid);
    ok('a name Ben gives her wins on his page', await B.E(() => S.rooms.find(r => r.dm).name === 'Boss'));
    await A.E(() => setName('me', 'Ada Lovelace'));
    ok('Ada changes her name: Ben holds the new one, and still shows the name he gave', await W(B, id => U[id].pn === 'Ada Lovelace', aid) && await B.E(() => S.rooms.find(r => r.dm).name === 'Boss'));
    await B.E(id => setName(id, ''), aid);
    ok('without his name for her, Ben shows the one she chose', await B.E(() => S.rooms.find(r => r.dm).name === 'Ada Lovelace'));
    // her picture
    await A.E(() => { setTab('you'); settings('profile'); }); await sleep(200);
    ok('Profile offers Your picture, and says who sees the name', await A.E(() => { const t = document.querySelector('#you').innerText; return !!document.querySelector('#you [data-mypic]') && /people you chat with see it/.test(t) && !/only you see it/.test(t); }));
    await A.E(async u => { await engPublish(await EN.me.store.put(engPicBytes(u))); }, PNG);
    ok('Ada sets a picture: her own page shows it', await W(A, () => /^data:image\/png/.test(U.me.pic || '')));
    ok('Ben fetches it from her browser and shows it in the chat list', await W(B, id => /^data:image\/png/.test(U[id].pic || '') && !!document.querySelector('#rooms img.meimg'), aid), await B.E(id => [U[id].pic, U[id].pk], aid));
    await A.E(() => engPublish(null));
    ok('Ada removes it: Ben shows her initial again', await W(B, id => !U[id].pic, aid));
    // kept across a reload
    await A.E(async u => { await engPublish(await EN.me.store.put(engPicBytes(u))); }, PNG); await W(B, id => !!U[id].pic, aid);
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
    ok('after a reload Ben still holds her name and picture', await W(B, () => { const r = S.rooms.find(x => x.dm); return r && r.name === 'Ada Lovelace' && /^data:image\/png/.test(U[r.dm].pic || ''); }), await B.E(() => S.rooms.map(r => r.name)));
    ok('a name is cut to 64 bytes of NFC', await A.E(() => new TextEncoder().encode(engClip('é'.repeat(40))).length === 64 && engClip('é') === 'é'));
    ok('no console errors', !A.errors.length && !B.errors.length, [A.errors, B.errors]);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
