// Prism ID behind the page's PRISM switch (uor-comms docs/DESIGN.md, decisions 24 to 26), before the engine that signs with it is published (uor-comms #46).
// The committed page has PRISM false and pins the frame client/prism-frame.lock names. A copy with PRISM true, on the stub signer, then runs the Prism frame as pages.yml
// publishes it: the frame loading and refusing changed bytes, the Prism id made by the frame, Devices opening the frame's panel, the start-fresh notice over a store the
// live page made, and the invite format both ways. Usage: node prism-prep.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep } = require('./lib/check.cjs'), path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const REPO = path.join(__dirname, '..'), ROOT = path.join(REPO, '..'), PAGE = path.join(REPO, 'index.html'), src = fs.readFileSync(PAGE, 'utf8'), lock = JSON.parse(fs.readFileSync(path.join(REPO, 'prism-frame.lock'), 'utf8'));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex');
(async () => { const C = counter(), { ok } = C;
  // the committed page: never shipped with the switch on
  ok('the committed page has one switch, PRISM, and it is false', (src.match(/\bconst PRISM = (true|false);/g) || []).join() === 'const PRISM = false;');
  ok('the page pins the frame client/prism-frame.lock names', src.includes(`const PRFRAME = "${lock.published}";`), lock.published);
  ok('client/prism-frame.lock names a uor-comms commit and the frame\'s host on this site', lock.source.repository === 'UOR-Foundation/uor-comms' && /^[0-9a-f]{40}$/.test(lock.source.commit) && lock.host.endsWith('/messenger/frame/'));
  const fl = JSON.parse(fs.readFileSync(path.join(ROOT, 'frame.lock'), 'utf8')), bl = fs.readFileSync(path.join(ROOT, 'brand.lock'), 'utf8');
  ok('every file the lock lists matches its SHA-256 on disk, and frame.lock or brand.lock says the same', lock.files.every(f => sha(f.path) === f.sha256 && ((fl.files.find(x => x.path === f.path) || {}).sha256 === f.sha256 || bl.includes(f.sha256))), lock.files.filter(f => sha(f.path) !== f.sha256).map(f => f.path));
  const on = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hm-prism-')), 'index.html'); fs.writeFileSync(on, src.replace('const PRISM = false;', 'const PRISM = true;'));
  const S0 = await H.start({ frame: true });
  ok('frame/publish.mjs, run on those files for that host, makes the frame the page pins', JSON.parse(fs.readFileSync(path.join(S0.frame.dir, 'current.json'), 'utf8')).sha256 === lock.published);
  try {
    { const p = await S0.open({ fresh: true, hash: null }), asked = []; p.page.on('request', q => { if (/\/frame\//.test(q.url())) asked.push(q.url()); });   // the live page
      try { await p.page.goto(S0.URL); await p.page.waitForSelector('#onb [data-o="create"]'); await p.onboard('Ada'); await sleep(500);
        ok('PRISM off: no frame fetched and none mounted', !asked.length && await p.E(() => !document.querySelector('prism-frame') && !customElements.get('prism-frame')), asked);
        await p.E(() => { setTab('you'); }); await sleep(200); ok('PRISM off: no Devices row in You', await p.E(() => !document.querySelector('#you [data-devices]')));
      } finally { await p.ctx.close(); } }
    S0.setPage(on);
    // the frame loads, makes the Prism id, and the engine runs as it
    { const p = await S0.open({ fresh: true, hash: null }), asked = []; p.page.on('request', q => { if (/\/frame\//.test(q.url())) asked.push(q.url().replace(/^.*\/frame\//, '')); });
      try { await p.page.goto(S0.URL); await p.page.waitForSelector('#onb [data-o="create"]');
        ok('the welcome offers a Prism ID that other devices can join', /Create my Prism ID/.test(await p.E(() => document.querySelector('#onb').innerText)) && /other devices can join/.test(await p.E(() => document.querySelector('#onb').innerText)));
        await p.onboard('Ada');
        ok('the frame is fetched from this site by the SHA-256 the page pins, then its panels and Prism id by the hashes it carries', asked[0] === `${lock.published}/prism-frame.mjs` && asked.some(a => /prism-panels\.mjs$/.test(a)) && asked.some(a => /prism-id\.mjs$/.test(a)), asked);
        const id = await p.E(() => { const f = document.querySelector('prism-frame'); return { acc: f && f.account, me: EN.me.hex, dev: prHex(EN.me.book.device), stub: EN.me.engine && typeof EN.me.book.sessionFor, n: document.querySelectorAll('prism-frame').length }; });
        ok('one <prism-frame>, and the engine runs as its Prism id and Prism device', id.n === 1 && id.acc && id.acc.id === 'sha256:' + id.me && id.acc.key === 'sha256:' + id.dev && id.stub === 'function', id);
        ok('the name step stays: the frame gives no display name', await p.E(() => U.me.n === 'Ada'));
        ok('the page keeps its own colours: the brand tokens reach the frame only', await p.E(() => !getComputedStyle(document.documentElement).getPropertyValue('--background').trim() && !!getComputedStyle(document.querySelector('prism-frame')).getPropertyValue('--background').trim()));
        const sent = await p.E(async () => { const g = await EN.me.engine.createRoom(); await EN.me.engine.send(g, EN.lib.ct.encodeContent({ text: 'Signed through the frame', sent: Date.now() })); return EN.me.engine.eventsOf(g).length; });
        ok('a room made and a message sent, each event signed with frame.sign and admitted', sent === 2, sent);
        ok('the stub signer verifies its own event and refuses a changed byte', await p.E(async () => { const b = new TextEncoder().encode('x'), g = await EN.me.book.sign(b); return g.length === 96 && await EN.me.book.verify(b, g, EN.me.identity, EN.me.book.device) && !(await EN.me.book.verify(new TextEncoder().encode('y'), g, EN.me.identity, EN.me.book.device)); }));
        // Devices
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
        ok('About says nothing of the identity living here only', !/lives here only|no recovery kit|until Prism ID|Until Prism ID/.test(about) && /Your identity is your Prism ID/.test(about));
        await p.page.reload(); await W(p, () => EN.ready === 1, null, 60000);
        ok('a reload resumes under the same Prism id, with the room kept', await p.E(() => document.querySelector('prism-frame').account.id === 'sha256:' + EN.me.hex && EN.me.engine.rooms().length === 1));
        ok('no console errors', !p.errors.length, p.errors);
      } catch (e) { C.threw(e, 'frame: '); } finally { await p.ctx.close(); } }
    // changed frame bytes never run
    { const p = await S0.open({ fresh: true, hash: null });
      try { await p.ctx.route(`**/messenger/frame/${lock.published}/prism-frame.mjs`, async r => { const b = Buffer.from(fs.readFileSync(path.join(S0.frame.dir, lock.published, 'prism-frame.mjs'))); b[100] ^= 1; r.fulfill({ status: 200, body: b, headers: { 'content-type': 'text/javascript' } }); });
        await p.page.goto(S0.URL); await p.page.waitForSelector('#onb [data-o="create"]'); await p.page.click('#onb [data-o="create"]');
        ok('a frame with one byte changed is refused, said, and not run', await W(p, () => /could not be started/.test((document.querySelector('#onb') || {}).innerText || ''), null, 30000) && /Prism frame has SHA-256/.test(await p.E(() => document.querySelector('#onb').innerText)) && await p.E(() => !customElements.get('prism-frame')));
      } finally { await p.ctx.close(); } }
    // start fresh: a store made by the live page, then the page with PRISM on
    { S0.setPage(null); const p = await S0.open({ name: 'Old' });
      try { await p.E(async () => { const g = await EN.me.engine.createRoom(); await EN.me.engine.send(g, EN.lib.ct.encodeContent({ text: 'Before Prism ID', sent: Date.now() })); });
        const before = await p.E(async () => ({ on: localStorage.getItem('hm-engine-on'), dbs: (await indexedDB.databases()).map(d => d.name) }));
        ok('the live page made its store', /^real /.test(before.on) && before.dbs.includes('holo-messenger-engine') && before.dbs.includes('uor-comms:holo-messenger-device'), before);
        await p.E(() => { S.set.theme = 'dark'; applySet(); }); S0.setPage(on); await p.page.reload(); await p.page.waitForSelector('#onb [data-o="fresh"]', { timeout: 20000 });
        const t = await p.E(() => document.querySelector('#onb').innerText);
        ok('the notice: chats from before Prism ID cannot be kept, and you start again under your Prism ID', /Chats made before Prism ID cannot be kept/.test(t) && /start again under your Prism ID/.test(t) && (t.match(/\n/g) || []).length < 6, t);
        ok('nothing is cleared before the notice is answered', await p.E(async () => (await indexedDB.databases()).some(d => d.name === 'holo-messenger-engine')));
        await p.page.click('#onb [data-o="fresh"]'); await p.page.waitForSelector('#onb [data-o="create"]', { timeout: 20000 });
        const after = await p.E(async () => ({ on: localStorage.getItem('hm-engine-on'), dbs: (await indexedDB.databases()).map(d => d.name), set: JSON.parse(localStorage.getItem('hm-set') || '{}'), keys: Object.keys(localStorage) }));
        ok('the old identity and chats are cleared, then the welcome', !after.on && !after.dbs.some(n => ['holo-messenger-engine', 'uor-comms:holo-messenger-device'].includes(n)) && !after.keys.some(k => /^uor-comms:holo-messenger-device|^hm-local$|^hm-ui$/.test(k)), after);
        ok('settings stay: the theme', after.set.theme === 'dark', after.set);
        await p.onboard('New'); await p.page.reload(); await W(p, () => EN.ready === 1, null, 60000);
        const re = await p.E(() => ({ onb: (document.querySelector('#onb') || {}).innerText || '', on: localStorage.getItem('hm-engine-on'), rooms: EN.me.engine.rooms().length }));
        ok('once started under Prism ID, a reload does not show the notice again', !/Prism ID cannot be kept/.test(re.onb) && /^prism /.test(re.on) && re.rooms === 0, re);
        ok('no console errors', !p.errors.length, p.errors);
      } catch (e) { C.threw(e, 'start fresh: '); } finally { await p.ctx.close(); } }
    // the invite format
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' });
      try { const a = await A.E(() => ({ link: EN.me.book.invite(location.href.split('#')[0]), id: EN.me.hex, acc: document.querySelector('prism-frame').account.id }));
        ok('an invite carries the Prism id only: the 32 bytes of its κ, as the κ writes them', a.link.endsWith('#p1.' + a.id) && a.acc === 'sha256:' + a.id && a.link.split('#')[1].length === 3 + 64, a.link);
        await A.E(() => engInviteDlg()); await sleep(200);
        ok('the invite says it carries only your Prism ID', /carries only your Prism ID/.test(await dlg(A)) && (await dlg(A)).includes(a.link), await dlg(A)); await A.E(() => closeOverlay());
        await B.E(() => { window.reached = []; const t = EN.me.transport, r = t.reach.bind(t); t.reach = x => (reached.push(prHex(x)), r(x)); });
        await B.page.goto(a.link); await sleep(600);
        ok('opening it reaches that Prism id and offers the chat', await B.E(i => reached.includes(i), a.id) && /Start a chat/.test(await dlg(B)), [await B.E(() => reached), await dlg(B)]);
        await B.E(() => closeOverlay());
        const room = crypto.randomBytes(32).toString('hex'), g = await A.E(r => prInvite(location.href, EN.me.identity, prBytes(r)), room);
        ok('a group\'s link: the Prism id and the room address, read back the same', g.endsWith(`#pg1.${a.id}.${room}`) && await B.E(([l, i, r]) => { const x = prLink(l); return prHex(x.id) === i && prHex(x.room) === r; }, [g, a.id, room]));
        await B.E(() => { reached.length = 0; }); await B.page.goto(g); await sleep(600);
        ok('opening a group\'s link reaches its member, and says the group shows once they invite you', await B.E(i => reached.includes(i), a.id) && /not in this group yet/.test(await dlg(B)), await dlg(B)); await B.E(() => closeOverlay());
        await B.page.goto(B.page.url().split('#')[0] + '#uc1.AAAA.BBBB.CCCC'); await sleep(600);
        ok('a uc1 link from before Prism ID: a plain message, and nothing reached', /from an older version/.test(await dlg(B)) && await B.E(() => reached.length === 1), await dlg(B)); await B.E(() => closeOverlay());
        await B.E(() => openInviteDlg()); await B.page.fill('#cd', a.link); await B.page.click('#cdo'); await sleep(600);
        ok('Open an invite takes a Prism ID link', /Start a chat/.test(await dlg(B)), await dlg(B));
        ok('no console errors', !A.errors.length && !B.errors.length, [A.errors, B.errors]);
      } catch (e) { C.threw(e, 'invites: '); } finally { await A.ctx.close(); await B.ctx.close(); } }
  } catch (e) { C.threw(e); } finally { await S0.stop(); fs.rmSync(path.dirname(on), { recursive: true, force: true }); C.done(); } })();
