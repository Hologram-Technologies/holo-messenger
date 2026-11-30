// The start of the page: the published copy served; what the strip, About and Account say; an invite link and #engine on a first visit; the old sample storage deleted;
// the loader refusing tampered files and a re-pinned forbidden import; restore timings. Usage: node start.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep } = require('./lib/check.cjs'), path = require('path'), fs = require('fs'), os = require('os');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C;
  try {
    { const got = await (await fetch(S0.URL)).text(), src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');   // the suites run the page as pages.yml publishes it (bootstrap/page.mjs)
      ok('the page served is the published copy: client/index.html with its comments out, the same title and pins', got.length < src.length * 0.8 && !/^\s*\/\/ /m.test(got) && /<title>Holo Messenger/.test(got.slice(0, 2000)) && [/const PRFRAME = "([0-9a-f]{64})"/, /version: "([0-9a-f]{64})"/].every(re => { const m = re.exec(src); return m && got.includes(m[1]); }), [got.length, src.length]); }
    for (const w of [320, 412, 1280]) { const T = w + ': '; let p;
      try { p = await S0.open({ name: 'Ada', w, h: w < 768 ? 780 : 860, touch: w < 768 }); const { page, E } = p;
        ok(T + 'the strip says encrypted end to end, and the status; the rest is said on the first run and in About', await W(p, () => { const t = document.querySelector('#demo').textContent; return /end-to-end encrypted/.test(t) && /(Connected|Looking|Offline)/.test(t) && !/ntfy\.sh|network address/.test(t); }));
        ok(T + 'a person with no picture draws their first letter, a blank name draws ?, and an emoji name its whole first code point (review of 1e0bfc9, items 1 and 4)', await E(() => { U.t1 = { n: 'Ada', eid: 'a'.repeat(64) }; U.t2 = { n: '   ', eid: 'b'.repeat(64) }; U.t3 = { n: ' 🙂 Cam', eid: 'c'.repeat(64) }; try { const t = x => { const d = document.createElement('div'); d.innerHTML = pav(x); return d.textContent; }; return t('t1') === 'A' && t('t2') === '?' && t('t3') === '🙂' && av('') .includes('?') && rav({ name: '  ', pic: null }).includes('?'); } catch (e) { return false; } finally { delete U.t1; delete U.t2; delete U.t3; } }));
        ok(T + 'the chat list draws a chat that has no event shown yet, sorted by time (relay.cjs, a page error reading ts)', await E(() => { const mk = id => ({ id, name: id, rname: id, ev: [], members: [], power: {}, level: 'default', invited: [], banned: [], ph: [] }), a = mk('za'), b = mk('zb'); S.rooms.push(a, b); const was = S.set.sort; S.set.sort = 'recent'; try { S.nk = null; drawList(); return true; } catch (e) { return String(e); } finally { S.set.sort = was; S.rooms = S.rooms.filter(r => r !== a && r !== b); drawList(); } }) === true);
        ok(T + 'nothing made up anywhere: no people, no chats, no "sample"', await E(() => S.rooms.length === 0 && Object.keys(U).length === 1 && !/sample/i.test(document.body.innerText)));
        await E(() => { setTab('you'); settings('about'); }); await sleep(300);
        ok(T + 'About: every chat on the engine, the pin, what is real, and what is not built', await E(() => { const t = document.querySelector('#you').innerText; return /Every chat runs on the uor-comms engine/.test(t) && t.includes(ENGV.version) && /ntfy\.sh/.test(t) && /network address/.test(t) && /Whose key is whose/.test(t) && /Your identity is your Prism ID/.test(t) && /end-to-end encrypted/.test(t) && /audited by its author only/.test(t) && /not encrypted/.test(t) && /recovery kit brings it back/.test(t) && /Not built yet, so not shown/.test(t) && !/lives here only|no recovery kit|until Prism ID/i.test(t); }));
        let x = await p.nox(); ok(T + 'no sideways scroll, About', !x.length, x);
        await E(() => settings('account')); await sleep(200);
        ok(T + 'Account: you chat as your Prism ID, which your devices hold and its recovery kit brings back', await E(() => { const t = document.querySelector('#you').innerText; return /You chat as your Prism ID/.test(t) && /recovery kit brings it back/.test(t) && !/cannot move|backed up|lives in this browser/.test(t); }));
        await E(() => { setTab('chats'); createRoom(); }); await sleep(200); await page.fill('#cn', 'Solo'); await page.click('#cc');
        ok(T + 'a new group with nobody known: the picker says who can be added', await W(p, () => /You can add people who opened your invite link/.test((document.querySelector('#scrim') || {}).innerText || ''), null, 20000), await dlg(p));
        x = await p.nox(); ok(T + 'no sideways scroll, group picker', !x.length, x); await E(() => closeOverlay());
        await page.goto(await E(() => EN.me.book.invite(location.href.split('#')[0]))); await sleep(500);
        ok(T + 'one\'s own invite link is refused in plain words', /It is your own invite link/.test(await dlg(p)), await dlg(p));
        await E(() => { closeOverlay(); openInviteDlg(); }); await page.fill('#cd', 'hello'); await page.click('#cdo'); await sleep(100);
        ok(T + 'Open an invite: something that is not a link is refused in plain words', /not an invite link/.test(await E(() => document.querySelector('#cdr').textContent)));
        x = await p.nox(); ok(T + 'no sideways scroll, open an invite', !x.length, x); ok(T + 'no console errors', !p.errors.length, p.errors);
      } catch (e) { C.threw(e, T); } finally { if (p) await p.ctx.close(); } }
    { const A = await S0.open({ name: 'Ada' }), link = await A.E(() => EN.me.book.invite(location.href.split('#')[0])), B = await S0.open({ fresh: true, hash: null });
      try { await B.page.goto(S0.URL + link.slice(link.indexOf('#'))); await B.page.waitForSelector('#onb [data-o="create"]');
        ok('a link on a first visit: the welcome says the chat comes once the identity is made', /You opened an invite link/.test(await B.E(() => document.querySelector('#onb').innerText)));
        await B.onboard('Ben'); await sleep(500);
        ok('after the steps, the chat with the sender is offered, asking a name', /Start a chat/.test(await dlg(B)) && await B.E(() => !!document.querySelector('#cn2')), await dlg(B));
        ok('no console errors', !A.errors.length && !B.errors.length, [A.errors, B.errors]); } finally { await A.ctx.close(); await B.ctx.close(); } }
    { const p = await S0.open({ fresh: true, hash: '#engine' }); try { await p.page.waitForSelector('#onb [data-o="create"]'); ok('#engine on a first visit: the welcome, and #engine leaves the address', await p.E(() => !location.hash)); } finally { await p.ctx.close(); } }
    { const p = await S0.open({ fresh: true, hash: null }); try {
      await p.ctx.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.setItem('hm-ui', '{"cur":"r1"}'); localStorage.setItem('hm-id', '{"created":true,"kit":true}'); localStorage.setItem('hm-lv', '{"r1":"mute"}');
        localStorage.setItem('hm-set', JSON.stringify({ name: 'Kai Lindqvist', avatar: 'data:x', showReceipts: true, typing: true, media: false, theme: 'dark', size: 18 })); indexedDB.open('uor-comms:holo-messenger-amara', 1); });
      await p.page.goto(S0.URL); await p.page.waitForSelector('#onb [data-o="create"]'); await sleep(1500);
      const st = await p.E(async () => ({ ui: localStorage.getItem('hm-ui'), id: localStorage.getItem('hm-id'), lv: localStorage.getItem('hm-lv'), set: JSON.parse(localStorage.getItem('hm-set')), dbs: (await indexedDB.databases()).map(d => d.name) }));
      ok('the old sample storage is deleted on load: hm-ui, hm-id, hm-lv, and the settings only sample mode used', !st.ui && !st.id && !st.lv && !['name', 'avatar', 'showReceipts', 'media'].some(k => k in st.set), st);
      ok('real settings stay: theme and text size', st.set.theme === 'dark' && st.set.size === 18, st.set);
      ok('the earlier in-tab engine database is deleted', !st.dbs.includes('uor-comms:holo-messenger-amara'), st.dbs); ok('no console errors', !p.errors.length, p.errors); } finally { await p.ctx.close(); } }
    for (const tamper of [null, 'engine.mjs', 'prism.mjs', 'keys.mjs', 'seal.mjs', 'vendor/noble/post-quantum/hybrid.js', 'transport.mjs', 'room-kernel.holo', 'manifest.json']) { let p; const T = tamper ? `tampered ${tamper}: ` : 'untampered local copy: ';
      try { p = await S0.open({ tamper, fresh: true, hash: null }); const { page, E } = p; let imports = 0, trust = 0;
        page.on('request', q => { if (/uor-comms\/engine\/.*\.m?js$/.test(q.url()) && q.resourceType() === 'script') imports++; if (/\/trust\.mjs$/.test(q.url())) trust++; });
        await page.goto(S0.URL); await page.waitForSelector('#onb [data-o="create"]'); await page.click('#onb [data-o="create"]');
        await page.waitForFunction(() => EN.ready === 1 || /could not be started/.test((document.querySelector('#onb') || {}).innerText || '') || !!document.querySelector('#onb #nm'), null, { timeout: 60000 });
        const st = await E(() => ({ on: EN.on, t: (document.querySelector('#onb') || {}).innerText || '' }));
        if (!tamper) ok(T + 'the engine starts from the checked bytes, no engine file fetched as a script, trust.mjs never fetched', st.on === 1 && imports === 0 && trust === 0, { on: st.on, imports, trust });
        else ok(T + 'the engine refuses to start, says what failed, and runs nothing', st.on === 0 && /could not be started/.test(st.t) && (tamper === 'manifest.json' ? /manifest/.test(st.t) : st.t.includes(tamper + ' has BLAKE3')) && /Try again/.test(st.t) && imports === 0, st.t.slice(0, 300));
        ok(T + 'no console errors', !p.errors.length, p.errors);
      } catch (e) { C.threw(e, T); } finally { if (p) await p.ctx.close(); } }
    // an import the loader does not allow, in prism.mjs, re-pinned so every BLAKE3 matches: still refused before anything runs, also with a comment between its words (review of 1e0bfc9, item 8)
    for (const [what, inject] of [['a dynamic import', 'import("https://example.test/x.mjs");'], ['a dynamic import with a comment before its parenthesis', 'import/**/("https://example.test/x.mjs");'], ['a re-export with a comment before its specifier', 'export * from/**/"https://example.test/x.mjs";']]) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hm-bypass-')); fs.cpSync(S0.engineDir, dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'prism.mjs'), fs.readFileSync(path.join(dir, 'prism.mjs'), 'utf8').replace('const encoder = new TextEncoder();', 'const encoder = new TextEncoder(); ' + inject));
      const { blake3Hex } = await import(require('url').pathToFileURL(path.join(__dirname, '..', '..', 'try/vendor/prism-code/src/index.mjs')).href), man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
      for (const n of Object.keys(man.files)) man.files[n] = blake3Hex(new Uint8Array(fs.readFileSync(path.join(dir, n))));
      man.version = blake3Hex(new TextEncoder().encode(Object.keys(man.files).sort().map(n => `${n} ${man.files[n]}\n`).join(''))); fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(man, null, 2));
      const S1 = await H.start({ engine: dir }); let p;
      try { p = await S1.open({ fresh: true, hash: null }); const { page, E } = p; await page.goto(S1.URL); await page.waitForSelector('#onb [data-o="create"]');
        await E(([v, c]) => { ENGV.version = v; ENGV.commit = c; }, [man.version, man.commit]); await page.click('#onb [data-o="create"]'); await page.waitForFunction(() => EN.ready === 1 || /could not be started/.test((document.querySelector('#onb') || {}).innerText || ''), null, { timeout: 60000 });
        const t = await E(() => [EN.on, document.querySelector('#onb').innerText]);
        ok(what + ' in prism.mjs, re-pinned: refused before anything runs', !t[0] && /prism\.mjs imports something this page does not check/.test(t[1]), t[1].slice(0, 200));
      } finally { if (p) await p.ctx.close(); await S1.stop(); fs.rmSync(dir, { recursive: true, force: true }); }
    }
    for (const n of [0, 50, 500]) { let p;
      try { p = await S0.open({ w: 1280 }); const { page, E } = p;
        await E(async n => { const e = EN.me.engine, g = await e.createRoom(); for (let i = 0; i < n; i++) await e.send(g, EN.lib.ct.encodeContent({ text: 'Message ' + i, sent: Date.now() })); }, n);
        const rs = []; for (let k = 0; k < 3; k++) { await page.reload(); await W(p, () => EN.ready === 1, null, 60000); rs.push(await E(() => ({ restore: Math.round(EN.restored.ms), shown: Math.round(EN.restored.all), msgs: S.rooms[0] ? S.rooms[0].ev.filter(e => e.t === 'm').length : 0, held: S.rooms[0] ? EN.me.engine.eventsOf(S.rooms[0].room).length : 0, more: S.rooms[0] ? S.rooms[0].more : null }))); }
        ok(`restore with ${n} messages: every event back in the engine, the newest window of at most 50 shown`, rs.every(r => r.held === n + 1 && r.msgs === Math.min(n, 49) + (n >= 50 ? 1 : 0) && r.more === (n + 1 > 50)), rs);
        console.log(`  restore ${n}: ` + rs.map(r => `restore() ${r.restore} ms, chats shown ${r.shown} ms`).join('; '));
        ok(`restore ${n}: no console errors`, !p.errors.length, p.errors);
      } catch (e) { C.threw(e, `restore ${n} `); } finally { if (p) await p.ctx.close(); } }
  } catch (e) { C.threw(e); } finally { await S0.stop(); C.done(); } })();
