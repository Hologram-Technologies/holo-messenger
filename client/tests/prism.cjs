// Prism ID, the page's only mode (uor-comms docs/DESIGN.md, decisions 24 to 26), on the engine's prismSigner (uor-comms #46, host/prism.mjs).
// The frame client/prism-frame.lock names, as pages.yml publishes it: fetched by its SHA-256 and a changed byte refused, the Prism id made by the frame and the
// engine signing as it, Devices opening the frame's panel, the wording, a reload; the start-fresh notice over a store the live page before Prism ID made;
// two browsers on a #p1 invite, events naming the Prism id and device, the message sealed and the chat's encryption state (uor-comms #47); a member invited later
// seeing an earlier message as a locked row and later ones open, across a reload; a second device linked through the frame, then removed, and its later events
// refused once the removal is heard, and the two browsers sharing pins and levels over the frame's app channel (decision 32); profiles (uor-comms #48): a name and picture set in Account, seen by another browser and after reloads, a name over 64 bytes refused.
// Usage: node prism.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, connect, group } = require('./lib/check.cjs'), path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto'), { execSync } = require('child_process');
const REPO = path.join(__dirname, '..'), ROOT = path.join(REPO, '..'), src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'), lock = JSON.parse(fs.readFileSync(path.join(REPO, 'prism-frame.lock'), 'utf8'));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex');
const OLD = { page: '4f53a68', engine: 'd25ea604d725c04aaf34cbea288a31aea10f5bbd44d539691d06ee45d5bdb661' };   // the live page before Prism ID and the engine it pinned
(async () => { const C = counter(), { ok } = C;
  ok('one mode: no PRISM switch and no stand-in signer in the page', !/\bconst PRISM\b|\bPRISM \?|!PRISM\b|prismSignerStub/.test(src));
  ok('the page pins engine 5405b44d from uor-comms 9c890c0, loads prism.mjs and keys.mjs and never trust.mjs', /version: "5405b44d[0-9a-f]{56}", commit: "9c890c0fdc2148e7b693fb4176f31701e6befe09"/.test(src) && src.includes('mods = ["event.mjs", "content.mjs", "kernel.mjs", "store.mjs", "prism.mjs", "keys.mjs", "profiles.mjs", "transport.mjs", "engine.mjs"]') && !/trust\.mjs"/.test(src));
  ok('every engine is opened with a keyring: no unsealed send path', (src.match(/L\.open\(\{/g) || []).length === 1 && /keys: holders => L\.ky\.keyring\(\{/.test(src) && (src.match(/store\.put\(/g) || []).length === 1 && /function myPic\(anchor\)[^\n]*EN\.me\.store\.put\(b\)/.test(src));   // the one store.put: the profile picture
  ok('the page opens the engine with a profile book from profiles.mjs, kept like the wraps', /profiles: L\.pf\.profileBook\(\{ hash: L\.hash, signer: sig, verdict, identity: sig\.identity, device: sig\.device, saved: EN\.meta\.get\("profiles"\)/.test(src) && src.includes('"keys.mjs", "profiles.mjs", "transport.mjs"'));
  ok('the page pins the frame client/prism-frame.lock names', src.includes(`const PRFRAME = "${lock.published}";`), lock.published);
  ok('client/prism-frame.lock names a uor-comms commit and the frame\'s host on this site', lock.source.repository === 'UOR-Foundation/uor-comms' && /^[0-9a-f]{40}$/.test(lock.source.commit) && lock.host.endsWith('/messenger/frame/'));
  const fl = JSON.parse(fs.readFileSync(path.join(ROOT, 'frame.lock'), 'utf8')), bl = fs.readFileSync(path.join(ROOT, 'brand.lock'), 'utf8');
  ok('every file the lock lists matches its SHA-256 on disk, and frame.lock or brand.lock says the same', lock.files.every(f => sha(f.path) === f.sha256 && ((fl.files.find(x => x.path === f.path) || {}).sha256 === f.sha256 || bl.includes(f.sha256))), lock.files.filter(f => sha(f.path) !== f.sha256).map(f => f.path));
  const S0 = await H.start(), all = [];
  ok('frame/publish.mjs, run on those files for that host, makes the frame the page pins', JSON.parse(fs.readFileSync(path.join(S0.frame.dir, 'current.json'), 'utf8')).sha256 === lock.published);
  try {
    // the frame loads, makes the Prism id, and the engine signs as it
    { const p = await S0.open({ fresh: true, hash: null }), asked = []; p.page.on('request', q => { if (/\/frame\//.test(q.url())) asked.push(q.url().replace(/^.*\/frame\//, '')); });
      try { await p.page.goto(S0.URL); await p.page.waitForSelector('#onb [data-o="create"]');
        const w = await p.E(() => document.querySelector('#onb').innerText);
        ok('the welcome offers a Prism ID that other devices can join', /Create my Prism ID/.test(w) && /other devices can join/.test(w), w);
        await p.onboard('Ada');
        ok('the frame is fetched from this site by the SHA-256 the page pins, then its panels and Prism id by the hashes it carries', asked[0] === `${lock.published}/prism-frame.mjs` && asked.some(a => /prism-panels\.mjs$/.test(a)) && asked.some(a => /prism-id\.mjs$/.test(a)), asked);
        const id = await p.E(() => { const f = document.querySelector('prism-frame'); return { acc: f && f.account, me: EN.me.hex, dev: prHex(EN.me.book.device), session: typeof EN.me.book.session, n: document.querySelectorAll('prism-frame').length, pr: Object.keys(EN.lib.pr) }; });
        ok('one <prism-frame>, and the engine runs as its Prism id and Prism device on the engine\'s prismSigner', id.n === 1 && id.acc && id.acc.id === 'sha256:' + id.me && id.acc.key === 'sha256:' + id.dev && id.session === 'string' && id.pr.includes('prismSigner'), id);
        ok('the name step stays: the frame gives no display name', await p.E(() => U.me.n === 'Ada'));
        ok('the page keeps its own colours: the brand tokens reach the frame only', await p.E(() => !getComputedStyle(document.documentElement).getPropertyValue('--background').trim() && !!getComputedStyle(document.querySelector('prism-frame')).getPropertyValue('--background').trim()));
        const sent = await p.E(async () => { const g = await EN.me.engine.createRoom(); await EN.me.engine.send(g, EN.lib.ct.encodeContent({ text: 'Signed through the frame', sent: Date.now() })); return EN.me.engine.eventsOf(g).length; });
        ok('a room made and a message sent, each event signed with frame.sign and admitted', sent === 2, sent);
        ok('a signature is the session key\'s 64 bytes and the session\'s address; it verifies, and a changed byte does not', await p.E(async () => { const b = new TextEncoder().encode('x'), s = EN.me.book, g = await s.sign(b); return g.length === 96 && prHex(g.subarray(64)) === prHex(EN.lib.hash(new TextEncoder().encode(s.session))) && await s.verify(b, g, EN.me.identity, s.device) && !(await s.verify(new TextEncoder().encode('y'), g, EN.me.identity, s.device)); }));
        await p.E(() => setTab('you')); await sleep(200);
        ok('You has a Devices row', await p.E(() => /Devices/.test((document.querySelector('#you [data-devices]') || {}).innerText || '')));
        await p.page.click('#you [data-devices]');
        ok('Devices opens the frame\'s own panel on its list of devices', await W(p, () => { const r = document.querySelector('prism-frame').shadowRoot, panel = r.getElementById('account-panel'), v = r.getElementById('account-view-devices'); return panel.matches(':popover-open') && v && !v.hidden; }, null, 20000));
        const box = await p.E(() => { const r = document.querySelector('prism-frame').shadowRoot.getElementById('account-panel').getBoundingClientRect(); return [r.left, r.top, r.width, r.height, innerWidth, innerHeight]; });
        ok('the panel shows centred on the screen', box[2] > 200 && Math.abs(box[0] + box[2] / 2 - box[4] / 2) < 2, box);
        await p.page.keyboard.press('Escape'); await p.E(() => settings('account')); await sleep(200);
        const acct = await p.E(() => document.querySelector('#you').innerText);
        ok('Account says the Prism ID moves and is recovered, nothing about it staying here', /Prism ID/.test(acct) && /recovery kit/.test(acct) && !/cannot move|backed up|lives in this browser/.test(acct), acct.slice(0, 300));
        await p.E(() => settings('about')); await sleep(200);
        const about = await p.E(() => document.querySelector('#you').innerText);
        ok('About says nothing of the identity living here only', !/lives here only|no recovery kit|until Prism ID|Until Prism ID|one-time token/.test(about) && /Your identity is your Prism ID/.test(about));
        await p.page.reload(); await W(p, () => EN.ready === 1, null, 60000);
        ok('a reload resumes under the same Prism id, with the room and its message', await p.E(() => document.querySelector('prism-frame').account.id === 'sha256:' + EN.me.hex && EN.me.engine.rooms().length === 1 && EN.me.engine.eventsOf(EN.me.engine.rooms()[0]).length === 2));
        ok('no console errors', !p.errors.length, p.errors);
      } catch (e) { C.threw(e, 'frame: '); } finally { await p.ctx.close(); } }
    // the X-Wing seed stays with the Prism device across Sign out and Start fresh (review of 1e0bfc9, item 3): peers keep the record they first learned for a device, so a new seed would leave later messages locked
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
      try { await connect(A, B, 'Ada', 'Ben');
        const k0 = await A.E(() => ({ pk: prHex(EN.me.engine.keys.publicKey), dev: prHex(EN.me.book.device), seed: JSON.parse(localStorage.getItem('holo-messenger-seed')) }));
        ok('the seed is kept under its own name, for this Prism device, sealed with a label', k0.seed && k0.seed.device === k0.dev && k0.seed.ad === true, k0);
        await A.E(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('hm-')) localStorage.removeItem(k); return engWipe(); }); await A.page.reload(); await A.page.waitForSelector('#onb [data-o="create"]', { timeout: 20000 }); await A.onboard('Ada');
        const k1 = await A.E(() => ({ pk: prHex(EN.me.engine.keys.publicKey), dev: prHex(EN.me.book.device) }));
        ok('after Sign out and Create on the same Prism device, the X-Wing key is the same', k1.dev === k0.dev && k1.pk === k0.pk, [k0.pk, k1.pk]);
        // Ben still holds the chat with Ada's Prism id, so her link opens no new one: she reaches him, and the chat comes back to her as a member
        const bh = await B.E(() => EN.me.hex); await A.E(h => { EN.reach.add(h); EN.me.transport.reach(EN.lib.ev.unhex(h)); }, bh);
        ok('the chat with Ben comes back to her browser once they meet', await W(A, () => S.rooms.some(r => r.dm && !r.invite), null, 40000));
        await B.E(() => { const r = S.rooms.filter(x => x.dm && !x.invite).pop(); openRoom(r.id); document.querySelector('#ta').value = 'After Ada signed out'; send(); });
        ok('a message Ben sends her afterwards opens on her page, not locked', await W(A, () => S.rooms.some(r => r.ev.some(e => e.body === 'After Ada signed out' && !e.lock)), null, 40000), await A.E(() => S.rooms.flatMap(r => r.ev.filter(e => e.lock || e.miss).map(e => e.body))));
        await A.E(() => prFrame().then(f => f.workspaceKey({ replace: true }))); await A.page.reload();
        ok('when the Prism ID\'s key was replaced, the page says the message keys cannot be opened and offers a way forward, not "check your connection"', await W(A, () => /message keys cannot be opened/.test((document.querySelector('#onb') || {}).innerText || '') && !!document.querySelector('#onb [data-o="newkeys"]') && !/Check your connection/.test(document.querySelector('#onb').innerText), null, 60000), await A.E(() => (document.querySelector('#onb') || {}).innerText));
        await A.page.click('#onb [data-o="newkeys"]');
        ok('Make new keys starts again with a new seed', await W(A, () => (EN.ready === 1 || !!document.querySelector('#onb [data-o="create"]') || !!document.querySelector('#onb #nm')), null, 60000) && await A.E(p => { const x = JSON.parse(localStorage.getItem('holo-messenger-seed') || 'null'); return !x || x.ct !== p; }, k0.seed.ct));
        ok('no console errors on Ben', !B.errors.length, B.errors);
      } catch (e) { C.threw(e, 'seed: '); } finally { for (const p of all.splice(0)) await p.ctx.close(); } }
    // changed frame bytes never run
    { const p = await S0.open({ fresh: true, hash: null });
      try { await p.ctx.route(`**/messenger/frame/${lock.published}/prism-frame.mjs`, async r => { const b = Buffer.from(fs.readFileSync(path.join(S0.frame.dir, lock.published, 'prism-frame.mjs'))); b[100] ^= 1; r.fulfill({ status: 200, body: b, headers: { 'content-type': 'text/javascript' } }); });
        await p.page.goto(S0.URL); await p.page.waitForSelector('#onb [data-o="create"]'); await p.page.click('#onb [data-o="create"]');
        ok('a frame with one byte changed is refused, said, and not run', await W(p, () => /could not be started/.test((document.querySelector('#onb') || {}).innerText || ''), null, 30000) && /Prism frame has SHA-256/.test(await p.E(() => document.querySelector('#onb').innerText)) && await p.E(() => !customElements.get('prism-frame')));
      } finally { await p.ctx.close(); } }
    // start fresh: a store made by the live page before Prism ID, on the engine it pinned, then this page
    { const FE = await import(require('url').pathToFileURL(path.join(__dirname, 'fetch-engine.mjs')).href), oldDir = await FE.fetchEngine(OLD.engine);
      const oldPage = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hm-old-')), 'index.html'); fs.writeFileSync(oldPage, execSync(`git show ${OLD.page}:client/index.html`, { cwd: ROOT }));
      S0.setPage(oldPage); const p = await S0.open({ name: 'Old', engine: oldDir });
      try { await p.E(async () => { const g = await EN.me.engine.createRoom(); await EN.me.engine.send(g, EN.lib.ct.encodeContent({ text: 'Before Prism ID', sent: Date.now() })); });
        const before = await p.E(async () => ({ on: localStorage.getItem('hm-engine-on'), dbs: (await indexedDB.databases()).map(d => d.name) }));
        ok('the live page made its store', /^real /.test(before.on) && before.dbs.includes('holo-messenger-engine') && before.dbs.includes('uor-comms:holo-messenger-device'), before);
        await p.E(() => { S.set.theme = 'dark'; applySet(); }); S0.setPage(null); p.useEngine(S0.engineDir); await p.page.reload(); await p.page.waitForSelector('#onb [data-o="fresh"]', { timeout: 20000 });
        const t = await p.E(() => document.querySelector('#onb').innerText);
        ok('the notice: chats from before Prism ID cannot be kept, and you start again under your Prism ID', /Chats made before Prism ID cannot be kept/.test(t) && /start again under your Prism ID/.test(t) && (t.match(/\n/g) || []).length < 6, t);
        ok('nothing is cleared before the notice is answered', await p.E(async () => (await indexedDB.databases()).some(d => d.name === 'holo-messenger-engine')));
        await p.page.click('#onb [data-o="fresh"]'); await p.page.waitForSelector('#onb [data-o="create"]', { timeout: 20000 });
        const after = await p.E(async () => ({ on: localStorage.getItem('hm-engine-on'), dbs: (await indexedDB.databases()).map(d => d.name), set: JSON.parse(localStorage.getItem('hm-set') || '{}'), keys: Object.keys(localStorage) }));
        ok('the old identity and chats are cleared, then the welcome', !after.on && !after.dbs.some(n => ['holo-messenger-engine', 'uor-comms:holo-messenger-device'].includes(n)) && !after.keys.some(k => /^uor-comms:holo-messenger-device|^hm-local$|^hm-ui$/.test(k)), after);
        ok('settings stay: the theme', after.set.theme === 'dark', after.set);
        await p.onboard('New'); await p.page.reload(); await W(p, () => EN.ready === 1, null, 60000);
        const re = await p.E(() => ({ onb: (document.querySelector('#onb') || {}).innerText || '', on: localStorage.getItem('hm-engine-on'), rooms: EN.me.engine.rooms().length, id: document.querySelector('prism-frame').account.id === 'sha256:' + EN.me.hex }));
        ok('started under the Prism ID: a reload does not show the notice again, and nothing old came back', !/Prism ID cannot be kept/.test(re.onb) && /^prism /.test(re.on) && re.rooms === 0 && re.id, re);
        ok('no console errors', !p.errors.length, p.errors);
      } catch (e) { C.threw(e, 'start fresh: '); } finally { S0.setPage(null); await p.ctx.close(); fs.rmSync(path.dirname(oldPage), { recursive: true, force: true }); } }
    // two browsers on a #p1 invite, and the links from before Prism ID
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
      try { const a = await A.E(() => ({ link: EN.me.book.invite(location.href.split('#')[0]), id: EN.me.hex, dev: prHex(EN.me.book.device), acc: document.querySelector('prism-frame').account.id }));
        ok('an invite carries the Prism id only: the 32 bytes of its κ, as the κ writes them', a.link.endsWith('#p1.' + a.id) && a.acc === 'sha256:' + a.id && a.link.split('#')[1].length === 3 + 64, a.link);
        await B.E(() => { window.reached = []; const t = EN.me.transport, r = t.reach.bind(t); t.reach = x => (reached.push(prHex(x)), r(x)); });
        await connect(A, B, 'Ada', 'Ben');
        ok('Ben opens the link: it reaches that Prism id, and the direct chat forms on both', await B.E(i => reached.includes(i), a.id) && await W(B, () => S.rooms.some(r => r.dm && !r.invite && r.name === 'Ada')));
        await A.E(() => { openRoom(S.rooms.find(r => r.dm).id); document.querySelector('#ta').value = 'Hello under Prism ID'; send(); });
        ok('Ada\'s message reaches Ben', await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'Hello under Prism ID'))));
        const seal = P => P.E(async t => { const r = S.rooms.find(x => x.ev.some(e => e.body === t)), e = r.ev.find(x => x.body === t), d = EN.lib.ev.decode(EN.me.engine.eventOf(r.room, EN.lib.ev.unhex(e.addr)).bytes), b = await EN.me.store.get(d.content);
          return { holds: EN.me.engine.keys.holds(b), plain: new TextDecoder().decode(b).includes(t), decodes: !!EN.lib.ct.decodeContent(b), ep: EN.me.engine.encryption(r.room) }; }, 'Hello under Prism ID');
        const [sa, sb] = [await seal(A), await seal(B)];
        ok('the message is stored sealed on both sides: the bytes hold no text and do not decode as content, and each device holds their key', [sa, sb].every(s => s.holds === true && !s.plain && !s.decodes), [sa, sb]);
        ok('encryption(room) says the chat is sealed, with the epoch each side sees', [sa, sb].every(s => s.ep && s.ep.sealed === true && Number.isInteger(s.ep.epoch)) && sa.ep.epoch === sb.ep.epoch, [sa.ep, sb.ep]);
        await B.E(() => { openRoom(S.rooms.find(r => r.dm && !r.invite).id); drawTimeline(true); }); await sleep(300);
        ok('the top of the chat says its messages are end-to-end encrypted, not "Not encrypted yet"', await B.E(() => /Messages are end-to-end encrypted/.test(document.querySelector('#tl').innerText) && !/Not encrypted yet/.test(document.body.innerText)));
        await B.page.click('#tl [data-why="lock"]'); await sleep(300);
        const ld = await dlg(B);
        ok('its info says what is sealed, the key change this device sees, and what stays readable', /sealed on the sender's device/.test(ld) && new RegExp(`key change ${sb.ep.epoch}\\b`).test(ld) && /stay readable/.test(ld) && /audited by its author only/.test(ld), ld); await B.E(() => closeOverlay());
        const f = await B.E(t => { const r = S.rooms.find(x => x.ev.some(e => e.body === t)), e = r.ev.find(x => x.body === t), d = EN.lib.ev.decode(EN.me.engine.eventOf(r.room, EN.lib.ev.unhex(e.addr)).bytes); return { sender: prHex(d.sender), device: prHex(d.device) }; }, 'Hello under Prism ID');
        ok('on Ben\'s side the event names Ada\'s Prism id as sender and her Prism device as device', f.sender === a.id && f.device === a.dev, [f, a]);
        await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
        ok('Ben reloads: the chat and its message are kept, and the two connect again', await B.E(() => S.rooms.some(r => r.ev.some(e => e.body === 'Hello under Prism ID'))) && await W(B, h => EN.me.transport.peers().includes(h), a.id, 40000));
        await B.page.goto(B.page.url().split('#')[0] + '#uc1.AAAA.BBBB.CCCC'); await sleep(600);
        ok('a uc1 link from before Prism ID: a plain message', /from an older version/.test(await dlg(B)), await dlg(B)); await B.E(() => closeOverlay());
        await B.page.goto(B.page.url().split('#')[0] + '#ug1.' + 'a'.repeat(64) + '.uc1.AAAA.BBBB.CCCC'); await sleep(600);
        ok('a ug1 group link from before Prism ID: the same message', /from an older version/.test(await dlg(B)), await dlg(B)); await B.E(() => closeOverlay());
        ok('no console errors', !A.errors.length && !B.errors.length, [A.errors, B.errors]);
      } catch (e) { C.threw(e, 'invites: '); } finally { for (const p of all.splice(0)) await p.ctx.close(); } }
    // sealed rooms: Cam, invited after a message was sent, holds no key for it and sees a plain locked row; what is sent after he joins opens for him (decision 28: history is never shared)
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }), Cm = await S0.open({ name: 'Cam' }); all.push(A, B, Cm);
      try { const bid = await connect(A, B, 'Ada', 'Ben'), cid = await connect(A, Cm, 'Ada', 'Cam'), gid = await group(A, [bid], [B], 'Sealed');
        await A.E(id => { openRoom(id); document.querySelector('#ta').value = 'Before Cam'; send(); }, gid);
        ok('Ben, in the group when it was sent, opens it', await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'Before Cam')), null, 30000));
        await A.E(([id, c]) => engInvite(R(id), [c], 1), [gid, cid]);
        await W(Cm, () => S.rooms.some(r => r.rname === 'Sealed' && r.invite), null, 30000); await Cm.E(() => previewRoom(S.rooms.find(r => r.rname === 'Sealed').id, 'joining'));
        await W(Cm, () => S.rooms.some(r => r.rname === 'Sealed' && !r.invite), null, 30000); await Cm.E(() => { closeOverlay(); openRoom(S.rooms.find(r => r.rname === 'Sealed').id); });
        ok('Cam sees the earlier message as a plain row: "Can\'t open this message on this device", not an error', await W(Cm, () => R(S.cur).ev.some(e => e.lock && e.notice && !e.ewhy && e.status !== 'failed' && /Can't open this message on this device/.test(e.body)), null, 40000), await Cm.E(() => R(S.cur).ev.map(e => [e.body, e.lock, e.miss])));
        ok('the row is drawn in the chat, and Cam\'s page never shows the text', await Cm.E(() => /Can't open this message on this device/.test(document.querySelector('#tl').innerText) && !/Before Cam/.test(document.body.innerText)));
        ok('messages() counts it locked', await Cm.E(async () => (await EN.me.engine.messages(R(S.cur).room, { limit: 50 })).locked >= 1));
        const tAfter = Date.now(); await A.E(id => { openRoom(id); document.querySelector('#ta').value = 'After Cam'; send(); }, gid);
        W(Cm, () => R(S.cur).ev.some(e => e.body === 'After Cam' && !e.lock), null, 120000).then(r => console.log(`JOIN-TIMING prism Sealed Cam, invited after a message: the first message after his join ${r ? 'read ' + ((Date.now() - tAfter) / 1000).toFixed(1) + ' s after it was sent' : 'NOT read within 120 s'}`));
        ok('a message sent after Cam joined opens for him, and for Ben', await W(Cm, () => R(S.cur).ev.some(e => e.body === 'After Cam' && !e.lock), null, 40000) && await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'After Cam')), null, 30000));
        ok('the earlier one stays locked for Cam', await Cm.E(() => R(S.cur).ev.some(e => e.lock) && !R(S.cur).ev.some(e => e.body === 'Before Cam')));
        await Cm.page.reload(); await W(Cm, () => EN.ready === 1, null, 60000); await Cm.E(() => openRoom(S.rooms.find(r => r.rname === 'Sealed').id));
        ok('Cam reloads: his key, kept sealed with his Prism ID, still opens the later message', await W(Cm, () => R(S.cur).ev.some(e => e.body === 'After Cam'), null, 30000) && await Cm.E(() => (x => !!x && !!x.ct && !/^[0-9a-f]{64}$/.test(x.ct))(JSON.parse(localStorage.getItem('holo-messenger-seed') || 'null')) && (EN.meta.get('wraps') || []).length > 0));
        ok('no console errors', !A.errors.length && !B.errors.length && !Cm.errors.length, [A.errors, B.errors, Cm.errors]);
      } catch (e) { C.threw(e, 'sealed: '); } finally { for (const p of all.splice(0)) await p.ctx.close(); } }
    // profiles (decision 31): Ada sets her name and picture in Account; Ben sees them in the chat list, the chat header, her messages and the members, live and after reloads
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
      const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';   // the 1 px picture preview.cjs uses
      try { const bid = await connect(A, B, 'Ada', 'Ben'), ah = await A.E(() => EN.me.hex);
        await B.E(h => setName(EN.who.get(h), 'Ada as Ben calls her'), ah);
        await A.E(() => settings('account')); await sleep(200);
        ok('Account offers your name and your picture, each said to be seen by people in your chats', await A.E(() => { const t = document.querySelector('#you').innerText; return /Your name/.test(t) && /Your picture/.test(t) && (t.match(/people in your chats see it/g) || []).length >= 2; }));
        await A.page.click('#you [data-acname]'); await A.page.fill('#cn2', 'Ä'.repeat(33)); await A.page.click('[data-acsave]'); await sleep(300);
        const long = await A.E(() => ({ toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' '), open: !!document.querySelector('#cn2'), prof: EN.me.engine.profiles.of(EN.me.identity) }));
        ok('a name over 64 bytes (33 letters of 2 bytes) is refused in plain words, the dialog stays and no profile changes', /too long/.test(long.toast) && /64 bytes/.test(long.toast) && /66/.test(long.toast) && long.open && (!long.prof || long.prof.name === 'Ada'), long);
        await A.page.fill('#cn2', 'A\u0301da Lovelace'); await A.page.click('[data-acsave]'); await sleep(300);
        ok('a name is kept NFC: the combining accent becomes one letter in the profile', await A.E(() => EN.me.engine.profiles.of(EN.me.identity).name === 'Áda Lovelace'.normalize('NFC') && U.me.n === EN.me.engine.profiles.of(EN.me.identity).name));
        await A.E(async u => { const b = await engScale(u), a = await EN.me.store.put(b); await engProfSet({ picture: a }); }, PNG);
        const mine = await A.E(async () => { const p = EN.me.engine.profiles.of(EN.me.identity), b = p.picture && await EN.me.store.get(p.picture); return { addr: p.picture && EN.lib.ev.hex(p.picture), jpeg: !!b && b[0] === 0xff && b[1] === 0xd8, size: b ? b.length : 0 }; });
        ok('the picture is scaled and stored as a JPEG, and the profile names its address', mine.addr && mine.jpeg && mine.size < 30000, mine);
        await W(A, () => !!U.me.pic, null, 10000); await A.E(() => settings('account')); await sleep(200);
        ok('Account says the picture is set', await A.E(() => /Your picture\s*Set · people in your chats see it/.test(document.querySelector('#you').innerText)));
        const name = 'Áda Lovelace'.normalize('NFC');
        ok('Ben receives Ada\'s profile name live, and still shows her by the name he gave her (Ilya\'s order)', await W(B, ([h, n]) => U[EN.who.get(h)].pn === n && U[EN.who.get(h)].n === 'Ada as Ben calls her', [ah, name], 30000), await B.E(h => U[EN.who.get(h)], ah));
        await B.E(h => profile(EN.who.get(h)), ah); await sleep(300);
        const card = await dlg(B);
        ok('her card on Ben\'s page: the name he gave her, Name only you see, and her own profile name', /Ada as Ben calls her/.test(card) && /Name only you see/.test(card) && card.includes('Their profile name: ' + name), card); await B.E(() => closeOverlay());
        await B.E(h => setName(EN.who.get(h), ''), ah);
        ok('once Ben clears the name he gave her, she shows by her profile name', await W(B, ([h, n]) => U[EN.who.get(h)].n === n && !U[EN.who.get(h)].named, [ah, name], 10000));
        ok('and her picture, fetched from her browser', await W(B, h => /^data:image\/jpeg/.test(U[EN.who.get(h)].pic || ''), ah, 30000));
        await B.E(() => { setTab('chats'); openRoom(S.rooms.find(r => r.dm && !r.invite).id); S.panel = true; drawPanel(); }); await A.E(() => { openRoom(S.rooms.find(r => r.dm && !r.invite).id); document.querySelector('#ta').value = 'Profile hello'; send(); });
        await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'Profile hello')), null, 30000); await sleep(500);
        const seen = await B.E(n => { const t = s => (document.querySelector(s) || {}).innerHTML || ''; return { list: t('#rooms').includes(n) && /<img class="meimg/.test(t('#rooms')), head: t('#rbar').includes(n) && /<img class="meimg/.test(t('#rbar')), msgs: R(S.cur).ev.some(e => e.body === 'Profile hello' && U[e.from].n === n), members: /<img class="meimg/.test(t('#panel')) }; }, name);
        ok('Ben sees her name and picture in the chat list, the chat header and the members, and her messages under her name', seen.list && seen.head && seen.members && seen.msgs, seen);
        const before = await B.E(h => { const r = EN.me.engine.profiles.recordOf(h); return r && r.counter; }, ah);
        await B.page.reload(); await W(B, () => EN.ready === 1, null, 60000);
        ok('right after the reload Ben shows her first letter while the picture is fetched, never a broken image', await B.E(h => { const u = U[EN.who.get(h)]; return !!u && (u.pic === null || /^data:image\/jpeg/.test(u.pic)) && !document.querySelector('img.meimg:not([src])'); }, ah));
        ok('after Ben reloads: her name from the kept record, and her picture again', await W(B, ([h, n]) => U[EN.who.get(h)].pn === n && U[EN.who.get(h)].n === n && /^data:image\/jpeg/.test(U[EN.who.get(h)].pic || ''), [ah, name], 40000) && await B.E(() => (EN.meta.get('profiles') || []).length >= 1));
        ok('the picture came back without a new record: Ada did not rename or set it again', await B.E(([h, c]) => EN.me.engine.profiles.recordOf(h).counter === c, [ah, before]));
        await A.page.reload(); await W(A, () => EN.ready === 1, null, 60000);
        ok('after Ada reloads: her own name and picture stay', await W(A, n => U.me.n === n && !!U.me.pic, name, 30000));
        await A.E(async () => { const a = await EN.me.store.put(new Uint8Array(300 * 1024).fill(7)); await engProfSet({ name: 'Ada L.', picture: a }); });
        await W(B, h => U[EN.who.get(h)].pn === 'Ada L.', ah, 30000); await B.E(async h => { await EN.me.store.put(new Uint8Array(300 * 1024).fill(7)); EN.pics.clear(); await engProf(h); }, ah);   // Ben holds the bytes himself, so only the size guard stands between them and a data URL
        ok('a profile picture over 256 KB is not drawn: Ben shows her first letter and does not ask for it again (review of 1e0bfc9, item 9)', await B.E(h => { const u = U[EN.who.get(h)]; return !u.pic && !u.pq; }, ah), await B.E(h => ({ pic: (U[EN.who.get(h)].pic || '').slice(0, 30), pq: U[EN.who.get(h)].pq }), ah));
        await A.E(() => engProfSet({ name: '   ' })); ok('a blank profile name is no name: Ben shows her by the start of her identity, and nothing throws', await W(B, h => { const u = U[EN.who.get(h)]; return u.pn === '' && /^[0-9a-f]{8}…$/.test(u.n); }, ah, 30000) && !B.errors.length, await B.E(h => U[EN.who.get(h)], ah));
        await A.E(() => setName('me', 'Ada L.')); ok('a later change reaches Ben live', await W(B, h => U[EN.who.get(h)].pn === 'Ada L.' && U[EN.who.get(h)].n === 'Ada L.', ah, 30000));
        ok('no console errors', !A.errors.length && !B.errors.length, [A.errors, B.errors]);
      } catch (e) { C.threw(e, 'profiles: '); } finally { for (const p of all.splice(0)) await p.ctx.close(); } }
    // a second device of Ada's Prism id, linked through the frame, then removed: its later events are refused once Ben hears the removal (decision 25)
    { const A1 = await S0.open({ name: 'Ada' }), A2 = await S0.open({ name: 'Ada two' }), B = await S0.open({ name: 'Ben' }); all.push(A1, A2, B);
      const panel = P => P.E(() => { const r = document.querySelector('prism-frame').shadowRoot.getElementById('account-panel'); if (!r.matches(':popover-open')) r.showPopover(); });
      try { const id = await A1.E(() => EN.me.hex);
        await panel(A2); await A2.page.locator('#account-join').click();
        await panel(A1); await A1.page.locator('#account-link').click(); await A1.page.locator('#account-offer').waitFor({ timeout: 15000 });
        await A2.page.locator('#account-uri').fill(await A1.page.locator('#account-offer').textContent()); await A2.page.locator('#account-join-go').click();
        await A2.page.locator('#account-join-code').waitFor({ timeout: 15000 }); const code = /(\d{6})/.exec(await A2.page.locator('#account-join-code').textContent())[1];
        await A1.page.locator('#account-code').waitFor({ timeout: 15000 }); await A1.page.locator('#account-code').fill(code); await A1.page.locator('#account-accept').click();
        ok('the second browser joins Ada\'s Prism id through the frame: a link, then the six digits', await W(A2, i => (document.querySelector('prism-frame').account || {}).id === 'sha256:' + i, id, 20000));
        await A1.page.keyboard.press('Escape'); await A2.page.keyboard.press('Escape'); await A2.page.reload();
        ok('its chats were under its own id: the page says so and offers Start fresh', await W(A2, () => /under another Prism ID/.test((document.querySelector('#onb') || {}).innerText || ''), null, 60000), await A2.E(() => (document.querySelector('#onb') || {}).innerText));
        await A2.page.click('#onb [data-o="fresh"]'); await W(A2, () => (EN.ready === 1 && !document.querySelector('#onb')) || !!document.querySelector('#onb #nm'), null, 60000);
        if (await A2.E(() => !!document.querySelector('#onb #nm'))) { await A2.page.fill('#nm', 'Ada two'); await A2.page.keyboard.press('Enter'); await A2.page.waitForSelector('#onb [data-o="ok"]', { timeout: 20000 }); await A2.page.click('#onb [data-o="ok"]'); }
        ok('Start fresh: the second browser chats as Ada\'s Prism id with its own device', await W(A2, i => EN.ready === 1 && EN.me.hex === i, id, 60000) && await A2.E(() => prHex(EN.me.book.device)) !== await A1.E(() => prHex(EN.me.book.device)));
        await connect(A1, B, 'Ada', 'Ben');
        ok('Ada\'s second browser holds the direct chat with Ben, from her first', await W(A2, () => S.rooms.some(r => r.dm && !r.invite), null, 40000));
        await A2.E(() => { openRoom(S.rooms.find(r => r.dm && !r.invite).id); document.querySelector('#ta').value = 'From the second device'; send(); });
        ok('Ben receives a message from the second device', await W(B, () => S.rooms.some(r => r.ev.some(e => e.body === 'From the second device')), null, 40000));
        // settings on both devices (decision 32): a pin, mute and a level set in one browser reach the other over frame.appChannel, live and after a reload
        const dm = P => P.E(() => { const r = S.rooms.find(x => x.dm && !x.invite); return r && { pin: !!r.pin, level: r.level, sy: SY.at[r.eng + '|lv'] || null, ch: !!SY.ch }; });
        ok('both browsers hold the app channel', (await dm(A1)).ch && (await dm(A2)).ch, [await dm(A1), await dm(A2)]);
        await A1.E(() => { const r = S.rooms.find(x => x.dm && !x.invite); setPin([r], true); setLevel(r, 'mute'); });
        ok('Ada pins and mutes the chat with Ben in her first browser: the second shows both, live', await W(A2, () => { const r = S.rooms.find(x => x.dm && !x.invite); return r && r.pin && r.level === 'mute'; }, null, 20000), [await dm(A1), await dm(A2)]);
        ok('the second browser keeps them in hm-local, each with its time', await A2.E(() => { const u = JSON.parse(localStorage.getItem('hm-local')), r = S.rooms.find(x => x.dm && !x.invite); return u.pin.includes(r.id) && u.lv[r.id] === 'mute' && u.sy[r.eng + '|pin'][0] === true && Number.isFinite(u.sy[r.eng + '|lv'][1]); }));
        await A2.E(() => setLevel(S.rooms.find(x => x.dm && !x.invite), 'mentions'));
        ok('a level set in the second browser reaches the first, and the newer one wins on both', await W(A1, () => S.rooms.find(x => x.dm && !x.invite).level === 'mentions', null, 20000) && (await dm(A2)).level === 'mentions');
        await A2.page.reload(); await W(A2, () => EN.ready === 1, null, 60000);
        ok('after the second browser reloads: pinned, at Mentions', await A2.E(() => { const r = S.rooms.find(x => x.dm && !x.invite); return r && r.pin && r.level === 'mentions'; }));
        await A2.E(() => { localStorage.setItem('hm-local', JSON.stringify({ ...JSON.parse(localStorage.getItem('hm-local')), pin: [], lv: {}, sy: {} })); }); await A1.E(() => { const r = S.rooms.find(x => x.dm && !x.invite); setPin([r], false); });
        await A2.page.reload(); await W(A2, () => EN.ready === 1, null, 60000);
        ok('a browser that lost its settings catches up on start: the unpin made meanwhile, and the level, from the first browser', await W(A2, () => { const r = S.rooms.find(x => x.dm && !x.invite); return r && !r.pin && r.level === 'mentions'; }, null, 30000), await dm(A2));
        // the three-pin limit with synced pins, and clock skew (review of 1e0bfc9, items 5 to 7)
        for (const n of ['Solo1', 'Solo2', 'Solo3', 'Solo4']) await A1.E(n => makeRoom({ name: n, topic: '', members: ['me'] }), n);
        await W(A2, () => ['Solo1', 'Solo2', 'Solo3', 'Solo4'].every(n => S.rooms.some(r => r.rname === n)), null, 30000);
        await A2.E(() => { const dm = S.rooms.find(x => x.dm && !x.invite); setPin([dm], false); }); for (const n of ['Solo1', 'Solo2', 'Solo3']) { await A2.E(n => setPin([S.rooms.find(r => r.rname === n)], true), n); await sleep(30); }   // apart, so each pin has its own time and the newest three are defined
        const pins = P => P.E(() => S.rooms.filter(r => r.pin).map(r => r.rname || 'dm').sort().join());
        ok('three pins made on the second browser reach the first', await W(A1, () => ['Solo1', 'Solo2', 'Solo3'].every(n => S.rooms.find(r => r.rname === n).pin), null, 20000), await pins(A1));
        await A2.E(() => { const r = S.rooms.find(x => x.rname === 'Solo4'); syTake({ [r.eng + '|pin']: [true, Date.now() + 1] }); });
        ok('a fourth pin arriving from another device keeps three: the oldest, Solo1, leaves', await pins(A2) === 'Solo2,Solo3,Solo4', await pins(A2));
        await A2.E(() => setPin([S.rooms.find(x => x.rname === 'Solo4')], false));
        ok('unpinning it here brings Solo1 back, as on the other devices', await pins(A2) === 'Solo1,Solo2,Solo3', await pins(A2));
        await A2.E(async () => { const r = S.rooms.find(x => x.rname === 'Solo4'); S.rooms = S.rooms.filter(x => x !== r); EN.rooms.delete(r.eng); SY.at[r.eng + '|pin'] = [true, Date.now() + 1000]; await engSync(); });
        ok('a room listed with a newer synced pin counts toward the three as it is listed', await pins(A2) === 'Solo2,Solo3,Solo4', await pins(A2));
        const skew = await A2.E(() => { const r = S.rooms.find(x => x.rname === 'Solo1'), k = r.eng + '|lv', ahead = Date.now() + 4 * 60000; syTake({ [k]: ['mute', ahead] }); setLevel(r, 'all'); const far = S.rooms.find(x => x.rname === 'Solo2'); syTake({ [far.eng + '|lv']: ['mute', Date.now() + 10 * 60000] }); return { mine: r.level, stamp: SY.at[k][1] > ahead, far: far.level }; });
        ok('a change made here after a time held ahead still wins, and a time ten minutes ahead is refused', skew.mine === 'all' && skew.stamp && skew.far !== 'mute', skew);
        ok('Ben\'s browser holds no settings of Ada\'s', await B.E(() => { const r = S.rooms.find(x => x.dm && !x.invite); return !r.pin && r.level === 'default'; }));
        await panel(A1); await A1.page.locator('#account-devices').click(); await A1.page.locator('#account-device-list li').first().waitFor({ timeout: 15000 });
        await A1.page.locator('#account-device-list li', { hasText: 'Browser' }).filter({ hasNotText: '(this one)' }).getByRole('button', { name: 'Remove' }).click();
        ok('Ada removes the second device in the frame\'s Devices list', await W(A1, () => document.querySelector('prism-frame').shadowRoot.querySelectorAll('#account-device-list li').length === 2, null, 15000)); await A1.page.keyboard.press('Escape');
        await B.E(() => { window.refused = []; const e = EN.me.engine, r = e.receive.bind(e); e.receive = async m => { const x = await r(m); if (!x.admitted && !x.held) refused.push(x.reason); return x; }; const d = Date.now; Date.now = () => d() + 6 * 60000; });   // past the signer's five minutes, so Ben asks the relay again
        await A2.E(() => { document.querySelector('#ta').value = 'After the removal'; send(); });
        ok('the removed device\'s later message is refused by Ben, for its device', await W(B, () => refused.includes('device'), null, 40000), await B.E(() => refused));
        await sleep(3000);
        ok('Ben never shows it, and keeps the message the device sent before', await B.E(() => !S.rooms.some(r => r.ev.some(e => e.body === 'After the removal')) && S.rooms.some(r => r.ev.some(e => e.body === 'From the second device'))));
        ok('no console errors on Ada\'s first browser and Ben\'s', !A1.errors.length && !B.errors.length, [A1.errors, B.errors]);
      } catch (e) { C.threw(e, 'devices: '); } finally { for (const p of all.splice(0)) await p.ctx.close(); } }
  } catch (e) { C.threw(e); } finally { for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); } })();
