// Group links and open groups (uor-comms decision 23): Ada makes an open group and a link; Dan, linked to nobody in it, opens the link,
// sees only the name, picture and member count, joins and sends; an invite-only group's link refuses the join in plain words. Usage: node preview.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect, group } = require('./lib/check.cjs');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    ok('the pinned engine has group previews and open rooms (uor-comms #43)', await A.E(() => !!EN.me.transport.preview && !!EN.me.transport.hold));
    const bid = await connect(A, B, 'Ada', 'Ben');
    await A.E(() => { createRoom(); }); await sleep(200);
    ok('the create dialog offers Anyone with the link', await A.E(() => !!document.querySelector('#scrim [data-acc="open"]') && /Anyone with the link/.test(document.querySelector('#scrim').innerText))); await closeAll(A);
    await A.E(([b, pic]) => makeRoom({ name: 'Open house', topic: 'Come in', pic, open: true, members: ['me', b] }), [bid, PNG]); await sleep(500); await closeAll(A);
    await W(B, () => S.rooms.some(r => !r.dm && r.invite)); await B.E(() => previewRoom(S.rooms.find(r => !r.dm && r.invite).id, 'joining')); await W(B, () => S.rooms.some(r => !r.dm && !r.invite)); await closeAll(B);
    const k = await A.E(() => S.rooms.find(r => r.rname === 'Open house').eng);
    ok('the group is open on the engine', await W(A, k => S.rooms.find(r => r.eng === k).est.open === true && S.rooms.find(r => r.eng === k).members.length === 2, k));
    await A.E(() => { openRoom(S.rooms.find(r => r.rname === 'Open house').id); document.querySelector('#ta').value = 'A secret for members.'; send(); }); await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'A secret for members.')));
    await A.E(() => { card('roles'); }); await sleep(200);
    ok('the roles card offers Invite only and Anyone with the link', await A.E(() => !!document.querySelector('#panel [data-eset="open:false"]') && /Anyone with the link/.test(document.querySelector('#panel').innerText)));
    await A.E(() => { S.panel = true; R(S.cur).ph = []; drawPanel(); }); await sleep(200);
    ok('the group\'s info offers a Group link', await A.E(() => !!document.querySelector('#panel [data-glink]')));
    await A.page.click('#panel [data-glink]'); await sleep(300);
    const link = await A.E(() => document.querySelector('#scrim .addr').textContent);
    ok('the group link: the Prism ID and the room, with what it shows and that anyone who has it can reach you', /#pg1\.[0-9a-f]{64}\.[0-9a-f]{64}$/.test(link) && /never its messages or its members/.test(await dlg(A)) && /anyone who has it can reach you/.test(await dlg(A)), link); await closeAll(A);
    const D = await S0.open({ name: 'Dan', w: 412, h: 860, touch: true }); all.push(D);
    await D.page.goto(link);
    ok('Dan, linked to nobody in the group, sees the preview: name, picture, member count, Join', await W(D, () => { const s = document.querySelector('#scrim'); return s && /Open house/.test(s.innerText) && /2 members/.test(s.innerText) && !!s.querySelector('img.meimg') && !!s.querySelector('#gj'); }, null, 40000), await dlg(D));
    const pv = await D.E(() => ({ t: document.querySelector('#scrim').innerText, rooms: EN.me.engine.rooms().length, list: S.rooms.length }));
    ok('the preview shows no messages and no members, and Dan holds no room before joining', !/secret|Ben|Come in/.test(pv.t) && pv.rooms === 0 && pv.list === 0, pv);
    ok('the preview asks what to call the person who sent the link', /What do you call them/.test(pv.t));
    ok('the preview of an open group says honestly that anyone with the link can join, and that earlier messages stay locked', /Anyone with the link can join\./.test(pv.t) && /earlier messages stay locked/.test(pv.t), pv.t);
    await D.page.fill('#cn2', 'Ada'); await D.page.click('#gj');
    ok('Dan joins the open group', await W(D, k => { const r = S.rooms.find(x => x.eng === k); return r && !r.invite && r.members.length === 3 && S.cur === r.id; }, k, 30000), await D.E(() => S.rooms.map(r => [r.name, !!r.invite])));
    ok('as a member Dan now sees the group; the message sent before he joined keeps its place, locked, and its text never shows (sealed per epoch, uor-comms decision 28)', await W(D, () => R(S.cur).name === 'Open house' && R(S.cur).ev.some(e => e.lock), null, 20000) && await D.E(() => !R(S.cur).ev.some(e => e.body === 'A secret for members.') && /This message is locked/.test(document.querySelector('#tl').innerText)), await D.E(() => R(S.cur).ev.map(e => [e.body, e.lock])));
    await D.E(() => { document.querySelector('#ta').value = 'Hi from Dan.'; send(); });
    ok('Dan sends: Ada receives it', await W(A, () => S.rooms.some(r => r.ev.some(e => e.body === 'Hi from Dan.'))), await D.E(() => R(S.cur).ev.slice(-2).map(e => [e.body, e.status, e.ewhy])));
    ok('Ben, in the group before Dan and never met by him, receives his join and message live (uor-comms #45: a member vouches for a link joiner)', await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'Hi from Dan.')), null, 30000), await B.E(() => S.rooms.filter(r => !r.dm).map(r => [r.name, r.members.length])));
    await A.E(k => { const r = S.rooms.find(x => x.eng === k); r.ph = []; openRoom(r.id); S.panel = true; drawPanel(); }, k); await sleep(300);
    ok('on Ada\'s page Dan, whom she has not named, shows by the name he chose, with Add name', await A.E(() => { const t = document.querySelector('#ml').innerText, d = Object.values(U).find(u => u.pn && !u.named); return !!d && t.includes(d.pn) && /Add name/.test(t); }), await A.E(() => document.querySelector('#ml').innerText));
    ok('Dan\'s name for Ada applies: his message list shows Ada', await D.E(() => R(S.cur).ev.some(e => e.lock && U[e.from].n === 'Ada')));
    // an invite-only group's link: the preview, then the engine's refusal in plain words
    await A.E(b => makeRoom({ name: 'Closed', topic: '', members: ['me', b] }), bid); await sleep(500); await closeAll(A);
    await W(B, () => S.rooms.some(r => r.rname === 'Closed' && r.invite)); await B.E(() => previewRoom(S.rooms.find(r => r.rname === 'Closed').id, 'joining')); await W(A, () => S.rooms.find(r => r.rname === 'Closed').members.length === 2); await closeAll(B);
    const closed = await A.E(() => engGroupLinkOf(S.rooms.find(r => r.rname === 'Closed')));
    const E2 = await S0.open({ name: 'Eve' }); all.push(E2); await E2.page.goto(closed);
    ok('Eve sees the invite-only group\'s preview, saying it is invite only', await W(E2, () => { const s = document.querySelector('#scrim'); return s && /Closed/.test(s.innerText) && /invite only/.test(s.innerText) && !!s.querySelector('#gj'); }, null, 40000), await dlg(E2));
    await E2.page.click('#gj');
    ok('Join is refused in plain words, with the engine\'s word', await W(E2, () => /could not join/.test((document.querySelector('#scrim') || {}).innerText || '') && /invite only/.test(document.querySelector('#scrim').innerText) && /The engine's word/.test(document.querySelector('#scrim').innerText), null, 30000), await dlg(E2));
    ok('Eve holds nothing of the group', await E2.E(() => !S.rooms.some(r => r.rname === 'Closed')));
    for (const [n, p] of [['A', A], ['D', D], ['E', E2]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); }
    for (const [n, p] of [['A', A], ['B', B], ['D', D], ['E', E2]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
