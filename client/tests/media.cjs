// Media (uor-comms #49, decision 33): pictures and files between two browsers, through engine.attach and engine.file.
// Staging and its limits, a picture with a caption, its thumbnail and the viewer, a file card, forwarding, deleting, a reload, the upload bar and Cancel, and the camera of a computer with a made-up device. Usage: node media.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, closeAll, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start({ camera: true }), C = counter(), { ok } = C, all = [];
  // a 64 by 48 PNG drawn in the page, and a text file, staged as a person's picked files would be
  const stagePng = (P, name) => P.E(async name => { const c = Object.assign(document.createElement('canvas'), { width: 64, height: 48 }), g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, 64, 48); g.fillStyle = '#39c'; g.fillRect(8, 8, 20, 20);
    const b = await new Promise(f => c.toBlob(f, 'image/png')); attStage([new File([b], name, { type: 'image/png' })]); }, name);
  const stageText = (P, name, text) => P.E(([name, text]) => attStage([new File([text], name, { type: 'text/plain' })]), [name, text]);
  const find = (P, t) => P.E(t => { const r = R(S.cur), e = r && r.ev.find(x => x.body === t || x.att && x.att.some(a => a.name === t)); return e ? { id: e.id, att: e.att, status: e.status, body: e.body } : null; }, t);
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben'); await A.E(() => openRoom(S.rooms.find(r => r.dm).id)); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('the composer has an attach button, and the attach menu offers photo or video, the camera and a file', await A.E(() => { attachMenu(document.querySelector('[data-attach]')); const t = (document.querySelector('.att') || {}).innerText || ''; closeOverlay(); const m = document.querySelector('#menu'); if (m) m.remove(); return !!document.querySelector('[data-attach]') && /Photo or video/.test(t) && /Camera/.test(t) && /File/.test(t); }));
    // staging and the engine's limits
    ok('nothing staged: the send button is off', await A.E(() => document.querySelector('#send').disabled));
    await stagePng(A, 'one.png');
    ok('a picked picture waits above the box with its name and size, and can be sent with no text', await A.E(() => { const t = document.querySelector('#stg').innerText; return /one\.png/.test(t) && /\d+ (B|KB)/.test(t) && !document.querySelector('#send').disabled && !!document.querySelector('#stg img'); }));
    await A.E(() => { for (let i = 0; i < 5; i++) attStage([new File(['x'], 'f' + i + '.txt')]); });
    ok('a fifth file is not added: four at most, said plainly', await A.E(() => STG.length === 4 && [...document.querySelectorAll('.toast')].some(t => /Up to 4 files/.test(t.textContent))));
    await closeAll(A); await A.page.click('[data-unstage="1"]'); await A.page.click('[data-unstage="1"]'); await A.page.click('[data-unstage="1"]');
    ok('Remove takes a file out', await A.E(() => STG.length === 1 && STG[0].f.name === 'one.png'));
    await A.E(() => attStage([new File([], 'empty.txt')])); ok('an empty file is refused in plain words', /This file is empty/.test(await dlg(A)) && /was not added/.test(await dlg(A))); await closeAll(A);
    await A.E(() => attStage([new File([new Uint8Array(25 * 1024 * 1024 + 1)], 'big.bin')])); ok('a file over 25 MB is refused with the limit', /too large/.test(await dlg(A)) && /25 MB/.test(await dlg(A)) && await A.E(() => STG.length === 1), await dlg(A)); await closeAll(A);
    // paste, drop and the shortcut
    await A.E(() => { STG.length = 0; drawStg(); const dt = new DataTransfer(); dt.items.add(new File(['p'], 'pasted.txt')); document.querySelector('#ta').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
    ok('a file pasted into the box is staged', await A.E(() => STG.length === 1 && STG[0].f.name === 'pasted.txt'));
    const drop = await A.E(() => { STG.length = 0; drawStg(); const dt = new DataTransfer(); dt.items.add(new File(['d'], 'dropped.txt')); const ev = t => document.dispatchEvent(new DragEvent(t, { dataTransfer: dt, bubbles: true, cancelable: true })); ev('dragenter'); const shown = !!document.querySelector('#drop') && /Drop files/.test(document.querySelector('#drop').textContent); ev('drop'); return { shown, gone: !document.querySelector('#drop'), staged: STG.map(x => x.f.name) }; });
    ok('files dragged over the chat show where to drop them, and a drop stages them', drop.shown && drop.gone && drop.staged.join() === 'dropped.txt', drop);
    await A.E(() => { STG.length = 0; drawStg(); grow(); }); await A.page.keyboard.press('Control+Shift+U');
    ok('Ctrl Shift U opens the attach menu', await W(A, () => !!document.querySelector('.att'), null, 3000)); await A.page.keyboard.press('Escape'); await closeAll(A); await A.E(() => { const m = document.querySelector('#menu'); if (m) m.remove(); });
    await stagePng(A, 'one.png');
    // a picture with a caption
    await A.E(() => { document.querySelector('#ta').value = 'Look at this'; send(); });
    ok('sent: the strip empties, and Ada\'s own row shows the picture with its caption', await A.E(() => STG.length === 0 && document.querySelector('#stg').hidden) && await W(A, () => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'); return e && e.status === 'sent' && e.att && e.att[0].a && !!document.querySelector('#tl .img img'); }), await find(A, 'Look at this'));
    ok('Ben receives it: one attachment, a picture of 64 by 48 with a thumbnail', await W(B, () => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'); return e && e.att && e.att.length === 1 && e.att[0].kind === 0 && e.att[0].w === 64 && e.att[0].h === 48 && !!e.att[0].th; }), await find(B, 'Look at this'));
    ok('Ben\'s row shows the thumbnail, fetched from Ada, before the picture itself is asked for', await W(B, () => { const i = document.querySelector('#tl .img img'); return !!i && /^data:image\/jpeg/.test(i.src); }) && await B.E(() => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'); return !FILES.has(e.att[0].a); }));
    const sealed = await B.E(async () => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'), b = await EN.me.store.get(EN.lib.ev.unhex(e.att[0].th)); return { held: !!b, png: !!b && b[0] === 0xff && b[1] === 0xd8, opens: EN.me.engine.keys.holds(b) }; });
    ok('what Ben\'s store holds for the thumbnail is sealed, and his keyring opens it', sealed.held && !sealed.png && sealed.opens === true, sealed);
    await B.page.click('#tl .img');
    ok('a tap opens the viewer, which fetches the picture and shows it with who sent it', await W(B, () => { const i = document.querySelector('#scrim #vi'); return !!i && /^blob:/.test(i.src) && i.naturalWidth === 64; }) && /Ada/.test(await dlg(B)), await dlg(B));
    ok('the viewer can save it, under the name Ada\'s file had', await B.E(() => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'), f = FILES.get(e.att[0].a); return !document.querySelector('#vd').disabled && f.name === 'one.png' && f.type === 'image/png'; }));
    await closeAll(B);
    ok('the chat list names it by its caption', await B.E(() => /Look at this/.test(document.querySelector('#rooms').innerText)));
    // a file, with no text
    await stageText(A, 'notes.txt', 'Plain notes, sealed on the way.'); await A.E(() => send());
    ok('a file with no text is sent', await W(A, () => R(S.cur).ev.some(x => x.att && x.att[0].kind === 3 && x.att[0].a && x.status === 'sent')));
    ok('Ben sees a card with its size, not yet its name, which is sealed inside the file', await W(B, () => { const c = document.querySelector('#tl .file'); return !!c && /File/.test(c.innerText) && /Tap to get it/.test(c.innerText); }), await B.E(() => (document.querySelector('#tl .file') || {}).innerText));
    ok('the chat list says File', await W(B, () => /File/.test(document.querySelector('#rooms').innerText)));
    await B.E(() => { window.saved = []; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push([this.download, this.href]); else c.call(this); }; });
    await B.page.click('#tl .file');
    ok('a tap fetches it and saves it under its name; the card then shows the name', await W(B, () => saved.length === 1 && saved[0][0] === 'notes.txt' && /notes\.txt/.test(document.querySelector('#tl .file').innerText)), await B.E(() => saved));
    ok('the bytes are the file Ada sent', await B.E(async () => (await (await fetch(saved[0][1])).text()) === 'Plain notes, sealed on the way.'));
    // the upload bar and Cancel: a file that is slow to read, cancelled before its message is sent
    await A.E(() => { window.slowRead = File.prototype.arrayBuffer; File.prototype.arrayBuffer = function () { return new Promise(f => setTimeout(f, 2500)).then(() => slowRead.call(this)); }; });
    const n0 = await A.E(() => EN.me.engine.eventsOf(R(S.cur).room).length);
    await stageText(A, 'slow.txt', 'Never sent.'); await A.E(() => { document.querySelector('#ta').value = 'Cancel me'; send(); });
    ok('while a file is read and sealed, a bar over the composer names it and offers Cancel', await W(A, () => { const b = document.querySelector('#upbar'); return !!b && !b.hidden && /Sealing 1 of 1: slow\.txt/.test(b.innerText) && !!b.querySelector('[data-upx]'); }, null, 3000), await A.E(() => (document.querySelector('#upbar') || {}).innerText));
    await A.page.click('#upbar [data-upx]');
    ok('Cancel: the bar goes, the row goes, and no message was sent', await W(A, () => document.querySelector('#upbar').hidden && !R(S.cur).ev.some(x => x.body === 'Cancel me'), null, 8000) && await A.E(n => EN.me.engine.eventsOf(R(S.cur).room).length === n, n0));
    await A.E(() => { File.prototype.arrayBuffer = slowRead; }); await sleep(500);
    ok('Ben never hears of it', await B.E(() => !R(S.cur).ev.some(x => x.body === 'Cancel me')));
    // the camera on a computer: a photo, and a recorded video
    await A.E(() => camDlg()); ok('Camera shows a live view, Take photo and Record video', await W(A, () => { const s = document.querySelector('#scrim'); return !!s && !s.querySelector('#cs').disabled && !!s.querySelector('#cr') && s.querySelector('#cv').videoWidth > 0; }, null, 15000), await dlg(A));
    await A.page.click('#cs');
    ok('Take photo stages a JPEG picture', await W(A, () => STG.length === 1 && STG[0].f.name === 'photo.jpg' && STG[0].f.type === 'image/jpeg' && STG[0].f.size > 0 && STG[0].kind === 0, null, 8000), await A.E(() => STG.map(x => [x.f.name, x.f.size])));
    await A.E(() => { STG.length = 0; drawStg(); camDlg(); }); await W(A, () => { const b = document.querySelector('#scrim #cr'); return b && !b.disabled; }, null, 15000);
    await A.page.click('#cr'); ok('Record starts and says so', await W(A, () => /Recording/.test(document.querySelector('#scrim #ct').textContent) && document.querySelector('#scrim #cr').textContent === 'Stop', null, 8000));
    await sleep(1800); await A.page.click('#cr');
    ok('Stop stages the recorded video', await W(A, () => STG.length === 1 && /^video\.(webm|mp4)$/.test(STG[0].f.name) && STG[0].kind === 1 && STG[0].f.size > 0, null, 8000), await A.E(() => STG.map(x => [x.f.name, x.f.type, x.f.size])));
    await A.E(() => send());
    ok('the video is sent, and Ben\'s row offers to play it', await W(B, () => R(S.cur).ev.some(x => x.att && x.att[0].kind === 1) && !!document.querySelector('#tl .img .play'), null, 20000), await B.E(() => R(S.cur).ev.filter(x => x.att).map(x => x.att)));
    await B.E(() => { const e = R(S.cur).ev.find(x => x.att && x.att[0].kind === 1); viewer(e, 0); });
    ok('Ben opens it: the viewer fetches the video and plays it', await W(B, () => { const v = document.querySelector('#scrim video#vi'); return !!v && /^blob:/.test(v.src); }, null, 20000), await dlg(B)); await closeAll(B);
    // an edit carries none; deleting withdraws
    await A.E(() => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'); startEdit(e.id); attStage([new File(['x'], 'late.txt')]); });
    ok('while editing, a file is not added', await A.E(() => STG.length === 0 && [...document.querySelectorAll('.toast')].some(t => /An edit carries no files/.test(t.textContent)))); await A.E(() => startEdit(null)); await closeAll(A);
    // forwarding to another chat seals the file again for it
    const g = await A.E(async () => { const r = await EN.me.engine.createRoom(); await engSync(); return S.rooms.find(x => x.eng === EN.lib.ev.hex(r)).id; });
    await A.E(g => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'); attForward(R(g), e); }, g);
    ok('forwarded to another chat: the picture goes with it, sealed again under that chat, at another address', await W(A, g => { const e = R(g).ev.find(x => x.body === 'Look at this' && x.att && x.att[0].a); return !!e && e.fwd === 1 && e.status === 'sent' && e.att[0].a !== R(S.cur).ev.find(x => x.body === 'Look at this').att[0].a; }, g, 20000), await A.E(g => R(g).ev.map(x => [x.body, x.status, x.ewhy, x.att]), g));
    // deleted for everyone
    const addr = await B.E(() => R(S.cur).ev.find(x => x.body === 'Look at this').att[0].a);
    await A.E(async () => { const e = R(S.cur).ev.find(x => x.body === 'Look at this'); await EN.me.engine.redact(R(S.cur).room, EN.lib.ev.unhex(e.addr)); await engSync(); engRedraw(); });
    ok('deleted for everyone: Ben\'s row shows Message deleted and no picture, and his store drops the file', await W(B, () => { const e = R(S.cur).ev.find(x => x.gone); return !!e && document.querySelectorAll('#tl .img').length === 1 && !document.querySelector('#tl .img:not(:has(.play))'); })   /* the one picture box left is the video's */ && await W(B, async a => !(await EN.me.store.has(EN.lib.ev.unhex(a))), addr, 10000));
    // a reload
    await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000); await B.E(() => openRoom(S.rooms.find(r => r.dm).id));
    ok('after a reload the file card is back, and opens from this browser\'s store with nobody asked', await W(B, () => !!document.querySelector('#tl .file')) && await B.E(async () => { const e = R(S.cur).ev.find(x => x.att && x.att[0].kind === 3), f = await EN.me.engine.file(EN.lib.ev.unhex(e.att[0].a), attSender(e)); return !!f && f.name === 'notes.txt'; }));
    for (const [n, p] of [['Ada', A], ['Ben', B]]) { const x = await p.nox(); ok(`${n}: no sideways scroll`, !x.length, x); ok(`${n}: no console errors`, !p.errors.length, p.errors); }
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
