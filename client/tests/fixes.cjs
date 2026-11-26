// Page-only Phase 1 items: the emoji picker staying open for text and its width (HM-FEA-098, HM-SUR-104), Mark as unread (HM-FEA-038), New group on the home page (HM-SUR-289),
// a notification level that could not be saved (HM-JRN-061), this device's key (HM-SUR-233), inviting several people and Invite anyway (HM-JRN-027, HM-SUR-049),
// and a new version of the page (HM-SUR-249). Usage: node fixes.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    ok('the home page offers New chat and New group', await A.E(() => { const t = document.querySelector('#room .home').innerText; return /New chat/.test(t) && /New group/.test(t); }));
    await A.page.click('[data-homegroup]'); ok('New group there opens the New group dialog', /New group/.test(await dlg(A))); await closeAll(A);
    await connect(A, B, 'Ada', 'Ben'); await A.E(() => openRoom(S.rooms.find(r => r.dm).id)); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    await B.E(() => { document.querySelector('#ta').value = 'React to me'; send(); });
    await W(A, () => R(S.cur).ev.some(e => e.body === 'React to me'));
    // the emoji picker
    await A.page.click('#comp [data-emoji]'); await A.page.waitForSelector('#picker [data-e]');
    ok('the emoji picker is 340 px wide', await A.E(() => Math.round(document.querySelector('#picker').getBoundingClientRect().width) === 340));
    await A.page.click('#picker #eg [data-e]'); await A.page.click('#picker #eg [data-e]');
    ok('picking for the text keeps the picker open: two picks, two emoji in the box', await A.E(() => !!document.querySelector('#picker') && [...document.querySelector('#ta').value].length >= 2), await A.E(() => document.querySelector('#ta').value));
    await A.page.keyboard.press('Escape'); await A.E(() => { const p = document.querySelector('#picker'); if (p) p.remove(); document.querySelector('#ta').value = ''; grow(); });
    await A.E(() => { document.querySelector('#ta').value = 'Read this'; send(); }); await W(B, () => R(S.cur).ev.some(e => e.body === 'Read this'));
    ok('Ben reads Ada\'s message: Ada is shown that he read it', await W(A, () => { const e = R(S.cur).ev.find(x => x.body === 'Read this'); return e && e.rd && e.rd.length === 1; }));
    // Mark as unread
    await B.E(() => { S.cur = null; drawRoom(); drawList(); });
    const before = await B.E(() => { const r = S.rooms.find(x => x.dm); chatMenu([r], 100, 100); const t = document.querySelector('#menu').innerText; return { n: unread(r), t }; });
    ok('a chat with nothing unread offers Mark as unread', before.n === 0 && /Mark as unread/.test(before.t) && !/Mark as read/.test(before.t), before);
    await B.page.click('#menu [data-c="unread"]');
    ok('marked: the chat counts as unread and its row shows a badge', await W(B, () => { const r = S.rooms.find(x => x.dm); return unread(r) === 1 && !!document.querySelector(`#rooms .ri[data-room="${r.id}"] .badge`); }));
    ok('Ada is told nothing: her message still shows as read by Ben', await A.E(() => { const r = S.rooms.find(x => x.dm), e = r.ev.find(x => x.body === 'Read this'); return e.rd.length === 1; }));
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
    ok('the mark is kept across a reload', await W(B, () => { const r = S.rooms.find(x => x.dm); return r && unread(r) === 1; }));
    await B.E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(300);
    ok('opening the chat clears it', await B.E(() => { const r = S.rooms.find(x => x.dm); return !r.um && unread(r) === 0; }));
    // a notification level the browser will not keep is put back and said (HM-JRN-061)
    const lv = await A.E(() => { const r = S.rooms.find(x => x.dm), was = r.level, set = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (k === 'hm-local') throw new Error('full'); return set.apply(this, arguments); };
      try { setLevel(r, was === 'mute' ? 'all' : 'mute'); } finally { Storage.prototype.setItem = set; } return { was, now: r.level, said: [...document.querySelectorAll('.toast')].some(t => /The level was not changed/.test(t.textContent)) }; });
    ok('a notification level the browser would not save is put back, and said', lv.now === lv.was && lv.said, lv); await closeAll(A);
    // this device's key, said where encryption is said (HM-SUR-233)
    await A.E(() => { setTab('you'); settings('privacy'); }); await sleep(200);
    ok('Privacy shows this device\'s key: the start of the BLAKE3 of its X-Wing public key', await A.E(() => { const k = document.querySelector('#you #devkey'); return !!k && /^([0-9a-f]{4} ){7}[0-9a-f]{4}$/.test(k.textContent) && k.textContent.replace(/ /g, '') === EN.lib.ev.hex(EN.lib.hash(EN.me.engine.keys.publicKey)).slice(0, 32); }), await A.E(() => (document.querySelector('#you #devkey') || {}).textContent));
    await A.E(() => setTab('chats')).catch(() => {});
    // inviting several people: a count, then what came of it (HM-JRN-027, HM-SUR-049)
    const Cm = await S0.open({ name: 'Cam' }); all.push(Cm); await connect(A, Cm, 'Ada', 'Cam');
    const ids = await A.E(() => ['Ben', 'Cam'].map(n => Object.keys(U).find(k => U[k].n === n)));
    const gid = await A.E(async () => { const room = await EN.me.engine.createRoom(); await engSync(); const r = S.rooms.find(x => x.eng === EN.lib.ev.hex(room)); openRoom(r.id); return r.id; });
    await A.E(() => { window.seen = []; new MutationObserver(() => { const p = document.querySelector('#ivp'); if (p && p.textContent && seen[seen.length - 1] !== p.textContent) seen.push(p.textContent); }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
    await A.E(ids => engInvite(R(S.cur), ids), ids);
    ok('two people invited at once: a count shows while the invitations go out, by the names Ada gave', await A.E(() => seen.some(t => /^Inviting 1 of 2: /.test(t)) && seen.some(t => /^Inviting 2 of 2: /.test(t)) && seen.join().includes('Ben') && seen.join().includes('Cam')), await A.E(() => seen));
    ok('then it says both were invited, and both are', await W(A, () => [...document.querySelectorAll('.toast')].some(t => /2 people invited/.test(t.textContent)) && (R(S.cur).invited || []).length === 2, null, 15000), await A.E(() => [R(S.cur).invited, [...document.querySelectorAll('.toast')].map(t => t.textContent)]));
    ok('Ben and Cam each receive the invitation', await W(B, () => S.rooms.some(r => !r.dm && r.invite), null, 20000) && await W(Cm, () => S.rooms.some(r => !r.dm && r.invite), null, 20000));
    await closeAll(A); await A.E(ids => engInvite(R(S.cur), ids), ids);
    ok('inviting them again: the engine refuses, and one dialog names who was not invited and why', await W(A, () => /2 people were not invited/.test((document.querySelector('#scrim') || {}).innerText || ''), null, 15000) && /Nobody was invited/.test(await dlg(A)), await dlg(A)); await closeAll(A);
    // a person this browser has not met: Invite anyway
    const far = await A.E(() => { const h = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join(''), id = engPerson(h); setName(id, 'Far'); return id; });
    await A.E(id => { openRoom(S.rooms.find(r => !r.dm && !r.q).id); engInvite(R(S.cur), [id]); }, far);
    ok('someone this browser has not met: it says so and offers Invite anyway', await W(A, () => /Far is not reachable from this browser yet/.test((document.querySelector('#scrim') || {}).innerText || '') && !!document.querySelector('#iva'), null, 8000), await dlg(A));
    await A.page.click('#iva');
    ok('Invite anyway: the engine admits the invitation, and the chat lists Far as invited', await W(A, () => (R(S.cur).invited || []).some(id => U[id].n === 'Far'), null, 15000), await A.E(() => (R(S.cur).invited || []).map(id => U[id].n)));
    // a new version of the page (HM-SUR-249)
    await A.E(() => updCheck(true)); await sleep(800);
    ok('the same page at its address: nothing is said', await A.E(() => ![...document.querySelectorAll('.toast')].some(t => /A new version is ready/.test(t.textContent))));
    const fs = require('fs'), path = require('path'), os = require('os'), newer = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hm-upd-')), 'index.html');
    fs.writeFileSync(newer, fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8') + '\n<!-- a later build -->\n'); S0.setPage(newer);
    await A.E(() => updCheck(true));
    ok('a newer page at its address: said once, used when the page is opened again, with Reload now', await W(A, () => [...document.querySelectorAll('.toast')].some(t => /A new version is ready/.test(t.textContent) && /next time this page is opened/.test(t.textContent) && /Reload now/.test(t.textContent)), null, 8000) && await A.E(() => typeof EN.me.engine.rooms === 'function' && EN.ready === 1));
    await A.E(() => updCheck(true)); await sleep(500);
    ok('it is not said twice', await A.E(() => [...document.querySelectorAll('.toast')].filter(t => /A new version is ready/.test(t.textContent)).length === 1));
    S0.setPage(null); fs.rmSync(path.dirname(newer), { recursive: true, force: true }); await closeAll(A);
    for (const [n, p] of [['Ada', A], ['Ben', B]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); ok(`${n}: no console errors`, !p.errors.length, p.errors); }
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
