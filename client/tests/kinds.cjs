// An action (/me), a location and a contact card between three browsers (HM-FEA-115, HM-CAP-125, HM-FEA-135, HM-FEA-150, HM-JRN-052, HM-SUR-144,
// HM-SUR-150, HM-SUR-159, HM-FEA-268, HM-SUR-319): content kinds 4, 7 and 6 of uor-comms, which every browser reads the same. Usage: node kinds.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    const bid = await connect(A, B, 'Ada', 'Ben');   // Cam's browser starts after: three starting at once make the first link slower than connect waits for
    const Cm = await S0.open({ name: 'Cam' }); all.push(Cm); const cid = await connect(A, Cm, 'Ada', 'Cam');
    ok('Ada has a chat with Ben and one with Cam', await A.E(([b, c]) => [b, c].every(id => S.rooms.some(r => r.dm === id && !r.invite)), [bid, cid]));
    const open = (P, id) => P.E(id => openRoom((id ? S.rooms.find(r => r.dm === id) : S.rooms.find(r => r.dm)).id), id);
    await open(A, bid); await open(B);
    const row = (P, f) => W(P, f => S.rooms.find(r => r.dm && r.id === S.cur).ev.some(e => e.addr && new Function('e', 'return ' + f)(e)), f, 60000);
    const get = (P, f) => P.E(f => { const e = S.rooms.find(r => r.dm && r.id === S.cur).ev.filter(e => e.addr && new Function('e', 'return ' + f)(e)).pop(); return e && { kind: e.kind, body: e.body, loc: e.loc, card: e.card, html: (document.querySelector(`.msg[data-id="${e.id}"] .body`) || {}).innerHTML || '' }; }, f);

    // /me: an action
    await A.E(() => { document.querySelector('#ta').value = '/me waves hello'; send(); });
    ok('/me reaches Ben as an action, content kind 4, without the command', await row(B, "e.kind === 4 && e.body === 'waves hello'"));
    const act = await get(B, "e.kind === 4");
    ok('Ben sees it as Ada doing it: her name first, in italics', /<i>Ada waves hello<\/i>/.test(act.html), act.html);
    ok('Ada sees her own the same way', /<i>Ada waves hello<\/i>/.test((await get(A, "e.kind === 4")).html));

    // the attach menu
    await A.E(() => attachMenu(document.querySelector('[data-attach]'))); await sleep(300);
    ok('the attach menu offers photo or video, camera, file, location, contact and poll', await A.E(() => [...document.querySelectorAll('[data-a]')].map(b => b.dataset.a).join()) === 'media,cam,any,loc,contact,poll');
    await A.E(() => closeOverlay());

    // a typed position, refused when out of range
    await A.E(() => locDlg()); await sleep(300);
    await A.page.fill('#lla', '91'); await A.page.fill('#llo', '0'); await A.page.click('#lsend'); await sleep(300);
    ok('a latitude past 90 is refused in plain words and nothing is sent', /latitude is from -90 to 90/.test(await A.E(() => document.querySelector('#lwhy').textContent)) && await A.E(() => !S.rooms.find(r => r.id === S.cur).ev.some(e => e.loc)));
    await A.page.fill('#lla', '48.2082'); await A.page.fill('#llo', '16.3738'); await A.page.click('#lsend');
    ok('a typed position reaches Ben as a location, content kind 7', await row(B, "e.kind === 7 && e.loc && e.loc.la === 48.2082 && e.loc.lo === 16.3738"));
    const loc = await get(B, "e.kind === 7");
    ok('it shows as a location with its coordinates, not as a geo: text', /Location/.test(loc.html) && /48\.2082, 16\.3738/.test(loc.html) && !/geo:/.test(loc.html) && loc.body === 'Location: 48.2082, 16.3738', loc);
    ok('the chat list names it in words', /Location: 48\.2082, 16\.3738/.test(await B.E(() => document.querySelector('#list').innerText)));
    await B.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.loc).pop(); document.querySelector(`.msg[data-id="${e.id}"] [data-loc]`).click(); }); await sleep(300);
    const view = await B.E(() => ({ text: document.querySelector('#scrim').innerText, href: document.querySelector('#lopen').getAttribute('href'), target: document.querySelector('#lopen').target }));
    ok('pressing it asks first: who sent it, when, the coordinates, and what Open in maps does', /Ada/.test(view.text) && /48\.2082, 16\.3738/.test(view.text) && /maps app/.test(view.text), view.text);
    ok('on a phone Open in maps is a geo: address for its maps app', view.href === 'geo:48.2082,16.3738' && view.target === '_blank', view);
    await B.E(() => closeOverlay());
    await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.loc).pop(); document.querySelector(`.msg[data-id="${e.id}"] [data-loc]`).click(); }); await sleep(300);
    ok('on a computer it is openstreetmap.org, and the dialog says that site learns the coordinates', await A.E(() => /^https:\/\/www\.openstreetmap\.org\/\?mlat=48\.2082&mlon=16\.3738/.test(document.querySelector('#lopen').getAttribute('href')) && /learns them/.test(document.querySelector('#scrim').innerText)));
    await A.E(() => closeOverlay());
    ok('a location is sent again, never edited: no Edit on it', await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.loc).pop(); const a = msgActs([e]); return !a.edit && !!a.fwd; }));

    // where you are, after the browser asks
    await A.ctx.grantPermissions(['geolocation']); await A.ctx.setGeolocation({ latitude: 51.5007, longitude: -0.1246, accuracy: 25 });
    await A.E(() => locDlg()); await sleep(300); await A.page.click('#lhere');
    ok('Send my current location sends where the browser says Ada is, with how sure it is', await row(B, "e.kind === 7 && e.loc.la === 51.5007 && e.loc.lo === -0.1246 && e.loc.u === 25"));
    ok('Ben sees within 25 m', /within 25 m/.test((await get(B, "e.kind === 7 && e.loc.u === 25")).html));

    // a contact card: Ada shares Cam with Ben
    await A.E(() => cardPick(document.querySelector('[data-attach]'))); await sleep(300);
    ok('Share a contact lists the people Ada has chats with', await A.E(([b, c]) => { const l = [...document.querySelectorAll('[data-cardpick]')].map(x => x.dataset.cardpick); return l.includes(b) && l.includes(c); }, [bid, cid]));
    const camHex = await Cm.E(() => EN.me.hex);
    await A.page.click(`[data-cardpick="${cid}"]`);
    ok('the card reaches Ben as a contact, content kind 6, naming Cam', await row(B, `e.kind === 6 && e.card === '${camHex}'`));
    const card = await get(B, 'e.kind === 6');
    ok('it shows a picture, a name, the identity and Message', /class="cardc"/.test(card.html) && /data-cardmsg/.test(card.html) && card.html.includes(camHex.slice(0, 11)), card);
    ok('Ada sees the card she sent, with no Message on it for herself only when it is her own', /data-cardmsg/.test((await get(A, 'e.kind === 6')).html));
    ok('a contact card is never edited', await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.card).pop(); return !msgActs([e]).edit; }));
    await B.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.card).pop(); document.querySelector(`.msg[data-id="${e.id}"] [data-cardmsg]`).click(); }); await sleep(800);
    // The link opens as any invite link does: a stranger is named first; someone whose key this browser already holds shows their card, which offers Message
    const camId = await B.E(c => Object.keys(U).find(k => U[k].eid === c), camHex);
    const asked = await B.E(() => !!document.querySelector('#cn2')), card2 = await B.E(id => !!document.querySelector(`[data-pa="msg:${id}"]`), camId);
    ok('Message on the card opens Cam\'s invite link: a name is asked, or her card offers Message', asked || card2, { asked, card2, dlg: await dlg(B) });
    if (!asked) { await B.E(id => startDm(id), camId); await sleep(500); await B.page.click('#ok'); await sleep(500); }   // her card's Message asks Start a chat with Cam?, then Start chat
    if (await B.E(() => !!document.querySelector('#cn2'))) { await B.page.fill('#cn2', 'Cam'); await B.page.click('#ok'); }
    ok('and Cam receives a chat from Ben, whom she never met', await W(Cm, () => S.rooms.some(r => r.dm && r.invite), null, 60000));
    await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.card).pop(); document.querySelector(`.msg[data-id="${e.id}"] [data-cardmsg]`).click(); }); await sleep(500);
    ok('Message on a card of someone Ada already chats with opens that chat', await A.E(c => R(S.cur).dm === c, cid));

    // forwarding keeps what it is
    await open(A, bid); await sleep(300);
    await A.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.filter(e => e.loc).shift(); fwdDlg([e], document.querySelector('#rbar')); }); await sleep(300);
    await A.page.click(`[data-fwd="${await A.E(c => S.rooms.find(r => r.dm === c).id, cid)}"]`);
    await open(Cm);
    ok('a forwarded location is still a location, marked forwarded', await row(Cm, "e.kind === 7 && e.loc.la === 48.2082 && e.fwd"));

    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B], ['C', Cm]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
