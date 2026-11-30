// Voice calls, one to one (uor-comms #71, host/calls.mjs), between two browsers with Chromium's made-up microphone: a call answered, muted and
// hung up; declined; cancelled; unanswered; the person not online; no button in a group; the microphone refused. Each end releases the microphone.
// A call rings 8 s here (the harness's ringFor), 45 s on the page. A third browser calls Ben during a call and is told he is in another call.
// The engine must have calls: until a published version does, run it on a local copy, HM_ENGINE=<engine folder> HM_REPIN=1 node calls.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect, group } = require('./lib/check.cjs');
(async () => { const S0 = await H.start({ camera: true }), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada', ringFor: 8000 }), B = await S0.open({ name: 'Ben', ringFor: 8000 }), Cy = await S0.open({ name: 'Cy', ringFor: 8000 }); all.push(A, B, Cy);   // a call rings 8 s here, 45 s on the page
    const ben = await connect(A, B, 'Ada', 'Ben'); await connect(B, Cy, 'Ben', 'Cy');
    if (!ok('the engine has calls', await A.E(() => !!(EN.me.transport.calls && EN.me.transport.calls.onCall)))) return;
    for (const P of [A, B, Cy]) await P.E(() => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.MICS = [];   // every microphone the page is given, to see each released
      navigator.mediaDevices.getUserMedia = c => (window.REFUSE ? Promise.reject(new DOMException('Permission denied', 'NotAllowedError')) : g(c)).then(m => (MICS.push(m), m)); });   // REFUSE: the browser answers as it does when the person blocks the microphone
    const dm = P => P.E(() => { openRoom(S.rooms.find(r => r.dm).id); closeOverlay(); });
    await dm(A); await dm(B); await dm(Cy);
    const scr = P => P.E(() => { const c = document.querySelector('#call'); return c ? c.innerText.replace(/\s+/g, ' ').trim() : ''; });
    const note = (P, re, ms = 15000) => W(P, re => [...document.querySelectorAll('#notes .toast')].some(t => new RegExp(re).test(t.innerText.replace(/\s+/g, ' '))), re.source, ms);
    const notes = P => P.E(() => [...document.querySelectorAll('#notes .toast')].map(t => t.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
    const state = (P, s, ms = 20000) => W(P, s => { const l = EN.me.transport.calls.list().filter(c => c.state !== 'ended'); return (l.length ? l[l.length - 1].state : 'none') === s; }, s, ms);
    const micsLive = P => P.E(() => MICS.filter(m => m.getTracks().some(t => t.readyState === 'live')).length);
    const mics = P => P.E(() => MICS.length);
    const clear = () => Promise.all([A, B].map(P => P.E(() => { for (const t of document.querySelectorAll('#notes .toast')) t.remove(); })));
    const away = P => P.E(() => { S.cur = null; drawRoom(); drawList(); });   // on the chat list, so a call record arrives unread unless the engine says otherwise
    const recs = () => B.E(() => S.rooms.find(r => r.dm && r.name === 'Ada').ev.filter(e => e.call).length), unreadAda = () => B.E(() => { const r = S.rooms.find(r => r.dm && r.name === 'Ada'); return [unread(r), r.uc ? r.uc.count : null]; });
    const press = (P, k) => P.page.click(`#call [data-call="${k}"]`);
    // the newest call record in the open direct chat (uor-comms kind 16, sent by the caller's engine): its words, which side it is on, and whether its icon says missed
    const row = (P, re, ms = 15000) => W(P, re => { const l = [...document.querySelectorAll('#tl .msg')].filter(m => m.querySelector('[data-callstart]')); return l.length && new RegExp(re).test(l.at(-1).innerText); }, re.source, ms);
    const rowSide = P => P.E(() => { const l = [...document.querySelectorAll('#tl .msg')].filter(m => m.querySelector('[data-callstart]')).at(-1); return l ? (l.classList.contains('own') ? 'own' : 'theirs') + (/var\(--bad\)/.test(l.innerHTML) ? ' missed' : '') : ''; });

    ok('a direct chat offers a voice call on both browsers', await W(A, () => !!document.querySelector('#rbar [data-callstart]'), null, 10000) && await W(B, () => !!document.querySelector('#rbar [data-callstart]'), null, 10000));
    await W(A, h => EN.me.transport.peers().includes(h), await A.E(id => U[id].eid, ben), 30000);

    // 1. Ada calls, Ben accepts, both connected, Ada mutes, the bar, Ada hangs up
    await A.page.click('#rbar [data-callstart]');
    ok('Ada sees Calling Ben… with Cancel and no Accept', await W(A, () => /Calling Ben…/.test((document.querySelector('#call') || {}).innerText || ''), null, 10000) && /Cancel/.test(await scr(A)) && !/Accept/.test(await scr(A)), await scr(A));
    ok('Ben sees Ada\'s picture and name, Accept and Decline', await W(B, () => !!document.querySelector('#call [data-call="accept"]'), null, 15000) && /Ada/.test(await scr(B)) && /Decline/.test(await scr(B)) && await B.E(() => !!document.querySelector('#call .hero .av, #call .hero img')), await scr(B));
    ok('Ben\'s microphone is not asked for while it rings', await mics(B) === 0);
    await press(B, 'accept');
    ok('both are connected', await state(A, 'connected') && await state(B, 'connected'));
    const heard = P => W(P, () => { const c = EN.me.transport.calls.list().find(c => c.state === 'connected'), a = document.querySelector('#callau'); return !!c && !!c.remote && a.srcObject === c.remote && c.remote.getAudioTracks().some(t => t.readyState === 'live' && !t.muted); }, null, 20000);
    ok('each hears the other: a live remote track playing in the audio element', await heard(A) && await heard(B));
    ok('the duration counts in tabular numbers, with Mute and Hang up', await W(A, () => /\d+:\d\d/.test((document.querySelector('#call [data-ctm]') || {}).textContent || ''), null, 5000)
      && await A.E(() => getComputedStyle(document.querySelector('#call [data-ctm]')).fontVariantNumeric === 'tabular-nums') && /Mute/.test(await scr(A)) && /Hang up/.test(await scr(A)) && !/Accept/.test(await scr(A)), await scr(A));
    await press(A, 'mute');
    ok('Mute turns Ada\'s microphone track off and says Unmute', await A.E(() => MICS.at(-1).getAudioTracks().every(t => !t.enabled) && document.querySelector('#call [data-call="mute"]').getAttribute('aria-pressed') === 'true') && /Unmute/.test(await scr(A)));
    await press(A, 'mute');
    ok('Unmute turns it on again', await A.E(() => MICS.at(-1).getAudioTracks().every(t => t.enabled)));
    const dh0 = await A.E(() => document.querySelector('#app').getBoundingClientRect().top);
    await press(A, 'hide');
    ok('Back to chats leaves a bar that names the call, and the page moves down under it', await A.E(() => !document.querySelector('#call') && !document.querySelector('#callbar').hidden && /Ben · \d+:\d\d/.test(document.querySelector('#callbar').innerText))
      && await W(A, d => document.querySelector('#app').getBoundingClientRect().top > d, dh0, 3000), await A.E(() => document.querySelector('#callbar').innerText));
    await A.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('the call goes on while Ada reads her chats', await state(A, 'connected', 2000) && await heard(B));
    await A.page.click('#callbar');
    ok('the bar returns to the call screen', /Hang up/.test(await scr(A)) && await A.E(() => document.querySelector('#callbar').hidden));
    await Cy.page.click('#rbar [data-callstart]');
    ok('Cy calls Ben while he is in a call: Ben declines as busy and Cy is told Ben is in another call', await note(Cy, /Ben is in another call/, 10000) && await state(Cy, 'none', 1000), await notes(Cy));
    ok('Ben is told of the missed call, and his call with Ada goes on', await note(B, /Missed call from Cy.*another call/) && await state(B, 'connected', 1000) && await state(A, 'connected', 1000), await notes(B));
    const n1 = await recs(); await away(B);
    await press(A, 'end');
    ok('Hang up ends it on both', await state(A, 'none') && await state(B, 'none') && !(await scr(A)) && !(await scr(B)));
    ok('both are told the call ended, with its length', await note(A, /Call ended Ben · \d+:\d\d/) && await note(B, /Call ended Ada · \d+:\d\d/), [await notes(A), await notes(B)]);
    ok('both microphones are released', await W(A, () => MICS.every(m => m.getTracks().every(t => t.readyState === 'ended')), null, 5000) && await micsLive(B) === 0);
    await W(B, n => S.rooms.find(r => r.dm && r.name === 'Ada').ev.filter(e => e.call).length > n, n1, 15000); await sleep(500);
    ok('an answered call\'s record leaves Ben\'s unread at 0 (uor-comms decision 41)', (await unreadAda()).join() === '0,0', await unreadAda());
    await dm(B);
    ok('the answered call leaves a row on both sides, Ada\'s as the caller, with its length', await row(A, /Voice call · \d+:\d\d/) && await row(B, /Voice call · \d+:\d\d/) && await rowSide(A) === 'own' && await rowSide(B) === 'theirs', [await rowSide(A), await rowSide(B)]);
    ok('it is the newest line in Ben\'s chat list', await B.E(() => /Voice call/.test(preview(S.rooms.find(r => r.dm && r.name === 'Ada')))));
    ok('a call record offers neither Edit nor Forward', await A.E(() => { const e = S.rooms.find(r => r.dm && r.name === 'Ben').ev.filter(e => e.call).at(-1), a = e && msgActs([e]); return !!a && !a.edit && !a.fwd; }));
    await clear();

    // 2. Declined
    const n2 = await recs(); await away(B);
    await A.page.click('#rbar [data-callstart]'); await W(B, () => !!document.querySelector('#call [data-call="end"]'), null, 15000);
    ok('a ringing call says Decline', /Decline/.test(await scr(B)), await scr(B));
    const t0 = Date.now(); await press(B, 'end');
    ok('Ben is told he declined', await note(B, /Call declined/) && !(await scr(B)), await notes(B));
    ok('Ada is told Ben declined within 5 s', await note(A, /Ben declined/, 5000) && Date.now() - t0 < 6000 && !(await scr(A)), await notes(A));
    ok('Ada\'s microphone is released', await W(A, () => MICS.every(m => m.getTracks().every(t => t.readyState === 'ended')), null, 5000));
    await W(B, n => S.rooms.find(r => r.dm && r.name === 'Ada').ev.filter(e => e.call).length > n, n2, 15000); await sleep(500);
    ok('a declined call\'s record leaves Ben\'s unread at 0 too', (await unreadAda()).join() === '0,0', await unreadAda());
    await dm(B);
    ok('the declined call leaves a Declined row on both sides, not marked missed', await row(A, /Declined/) && await row(B, /Declined/) && await rowSide(A) === 'own' && await rowSide(B) === 'theirs', [await rowSide(A), await rowSide(B)]);
    await clear();

    // 3. Cancelled
    await A.page.click('#rbar [data-callstart]'); await W(B, () => !!document.querySelector('#call [data-call="accept"]'), null, 15000);
    await press(A, 'end');
    ok('Ada is told she cancelled', await note(A, /Call cancelled/) && !(await scr(A)), await notes(A));
    ok('Ben\'s ringing stops and he is told of a missed call', await note(B, /Missed call from Ada/) && await state(B, 'none') && !(await scr(B)), await notes(B));
    ok('Ada\'s microphone is released', await micsLive(A) === 0);
    await clear();

    // 4. No answer: the engine's ring time, 8 s here through the harness (45 s on the page)
    await A.page.click('#rbar [data-callstart]'); await W(B, () => !!document.querySelector('#call [data-call="accept"]'), null, 15000);
    await B.E(() => { S.cur = null; drawRoom(); drawList(); });   // Ben is on his chat list while it rings, so the record arrives unread
    ok('unanswered for the ring time: Ada is told No answer', await note(A, /No answer/, 15000) && !(await scr(A)), await notes(A));
    ok('and Ben of a missed call from Ada', await note(B, /Missed call from Ada/, 10000) && !(await scr(B)), await notes(B));
    ok('Ben\'s chat list shows the missed call, unread: 1', await W(B, () => { const r = S.rooms.find(r => r.dm && r.name === 'Ada'); return unread(r) === 1 && r.uc && r.uc.count === 1 && /Missed call/.test(preview(r)); }, null, 15000), await B.E(() => { const r = S.rooms.find(r => r.dm && r.name === 'Ada'); return [unread(r), preview(r)]; }));
    await dm(B);
    ok('the row says No answer to Ada and Missed call to Ben, marked missed on his side only', await row(A, /No answer/) && await row(B, /Missed call/) && await rowSide(A) === 'own' && await rowSide(B) === 'theirs missed', [await rowSide(A), await rowSide(B)]);
    ok('Ada\'s microphone is released', await micsLive(A) === 0);
    await clear();

    // 5. The microphone refused: Ben declines and is told how to allow it
    await B.E(() => { window.REFUSE = 1; });
    await A.page.click('#rbar [data-callstart]'); await W(B, () => !!document.querySelector('#call [data-call="accept"]'), null, 15000);
    await press(B, 'accept');
    ok('Ben is told the microphone is blocked and how to allow it', await note(B, /The microphone is blocked.*site settings.*ask them to call again/), await notes(B));
    ok('his call is declined and nothing else is said', await state(B, 'none') && !(await scr(B)) && !/declined/i.test(await notes(B)), await notes(B));
    await B.E(() => { window.REFUSE = 0; });
    ok('Ada is told Ben declined', await note(A, /Ben declined/, 5000) && await state(A, 'none', 1000), await notes(A));
    await clear();

    // Calling back from the row
    await B.page.click('#tl .msg [data-callstart] >> nth=-1');
    ok('pressing a call row calls back: Ben calls Ada', await W(B, () => /Calling Ada…/.test((document.querySelector('#call') || {}).innerText || ''), null, 10000) && await W(A, () => !!document.querySelector('#call [data-call="accept"]'), null, 15000), await scr(B));
    await press(B, 'end'); await state(A, 'none'); await clear();

    // 6. No call button in a group
    const room = await group(A, [ben], [B], 'Two of us');
    await A.E(id => openRoom(id), room); await sleep(300);
    ok('a group offers no call', await A.E(() => !!document.querySelector('#rbar') && !document.querySelector('#rbar [data-callstart]') && !R(S.cur).dm));
    ok('the rule: a call only in a direct chat you are in, with a person not blocked, on an engine with calls', await A.E(() => callButtonInChat(1, 1, 1, 0) === 1 && callButtonInChat(1, 0, 1, 0) === 0 && callButtonInChat(1, 1, 0, 0) === 0 && callButtonInChat(1, 1, 1, 1) === 0 && callButtonInChat(0, 1, 1, 0) === 0));
    await dm(A);

    // 7. Not online: Ben closes the page
    await B.page.goto('about:blank');
    await W(A, h => !EN.me.transport.peers().includes(h), await A.E(id => U[id].eid, ben), 60000);
    const before = await mics(A); await A.page.click('#rbar [data-callstart]');
    ok('the engine refuses a call to someone with no device online: not connected', await A.E(h => EN.me.transport.calls.start(h, null).then(() => '', e => e.reason), await A.E(id => U[id].eid, ben)) === 'not connected');
    ok('Ada is told: Ben is not online. They need Holo Messenger open.', await note(A, /Ben is not online They need Holo Messenger open\./), await notes(A));
    ok('no call starts and no microphone is asked for', await mics(A) === before && await state(A, 'none', 1000) && !(await scr(A)));
    ok('on a 1280 px screen nothing is wider than the screen', (await A.nox()).length === 0, await A.nox());
    for (const [n, p] of [['A', A], ['B', B], ['C', Cy]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  finally { await S0.stop(); C.done(); } })();
