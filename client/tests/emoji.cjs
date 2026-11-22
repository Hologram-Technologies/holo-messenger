// Emoji drawn as the pinned Twemoji graphics (docs/emoji.md, E-01 to E-09): in message text, emoji-only messages, reactions and the pill, the
// quick-reaction row, the picker, chat-list previews and names, at the study's sizes; the message box plain text; nothing fetched until an emoji
// is shown and nothing from another origin; a tampered shard and a missing graphic fall back to the system's emoji; copy, search, the message's
// bytes and the accessibility tree keep the Unicode text. Usage: node emoji.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'emoji', 'v17.0.3'), PIN = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').match(/EMOJI_INDEX = "([0-9a-f]{64})"/)[1];
const INDEX = JSON.parse(fs.readFileSync(path.join(DIR, PIN + '.json'), 'utf8')), shardOf = n => INDEX.shards.filter(([f]) => f <= n).pop()[1];
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  const watch = P => { const seen = []; P.ctx.on('request', q => seen.push(q.url())); return seen; };
  const emojiReq = seen => [...new Set(seen.filter(u => /emoji|twemoji|\.svg(\?|$)/i.test(u) && !u.startsWith('blob:') && !u.startsWith('data:')))];
  const near = (a, b) => Math.abs(a - b) < 0.6;
  try {
    const A = await S0.open({ name: 'Ada', hash: null }), seenA = watch(A); all.push(A);
    await A.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: S0.ORIGIN });
    await A.page.goto(S0.URL); await A.page.waitForSelector('#onb [data-o="create"]', { timeout: 20000 }); await A.onboard();
    const B = await S0.open({ name: 'Ben', w: 412, h: 860, touch: true }); all.push(B); const { E } = A;
    const bid = await connect(A, B, 'Ada', 'Ben'), did = await E(b => S.rooms.find(r => r.dm === b).id, bid);
    await E(id => openRoom(id), did); await B.E(() => openRoom(S.rooms.find(r => r.dm).id)); await sleep(500);
    ok('nothing about emoji is fetched until an emoji is shown', emojiReq(seenA).length === 0, emojiReq(seenA));

    const say = async (P, t) => { await P.E(t => { const a = document.querySelector('#ta'); a.value = t; a.dispatchEvent(new Event('input', { bubbles: true })); send(); }, t);
      await W(A, t => R(S.cur).ev.some(e => e.body === t && e.addr), t, 20000); await W(B, t => R(S.cur).ev.some(e => e.body === t), t, 20000);
      const id = await P.E(t => R(S.cur).ev.find(e => e.body === t).id, t), b = await B.E(t => R(S.cur).ev.find(e => e.body === t).id, t); return [`#tl .msg[data-id="${id}"]`, `#tl .msg[data-id="${b}"]`]; };
    const imgs = (P, sel) => P.E(sel => [...document.querySelectorAll(sel)].map(i => ({ alt: i.alt, aria: i.getAttribute('aria-label'), w: i.getBoundingClientRect().width, src: i.src.slice(0, 5), ok: i.complete && i.naturalWidth > 0, fs: parseFloat(getComputedStyle(i.parentElement).fontSize) })), sel);
    const line = 'Party time 🎉 and ❤️ for 👍🏽';
    const [m1, m1b] = await say(A, line); await W(A, s => document.querySelectorAll(s + ' .body img.em').length >= 3, m1, 15000);
    const t1 = await imgs(A, m1 + ' .body img.em');
    ok('message text: each emoji is its graphic, from a checked blob', t1.length === 3 && t1.every(i => i.src === 'blob:' && i.ok), t1);
    ok('a skin tone and a selector are one graphic each (👍🏽, ❤️)', JSON.stringify(t1.map(i => i.alt)) === JSON.stringify(['🎉', '❤️', '👍🏽']), t1.map(i => i.alt));
    ok('message text: the graphic is the text\'s own size (14.2 px wide)', t1.every(i => near(i.w, i.fs) && near(i.fs, 14.2)), t1);
    ok('alt and aria-label carry the emoji itself', t1.every(i => i.alt === i.aria), t1);
    ok('the message\'s bytes are the Unicode text', await E(t => R(S.cur).ev.some(e => e.body === t), line));
    await W(B, s => document.querySelectorAll(s + ' .body img.em').length >= 3, m1b, 15000); const t1b = await imgs(B, m1b + ' .body img.em');
    ok('on a phone: 16 px in the other person\'s bubble', t1b.length === 3 && t1b.every(i => near(i.w, 16)), t1b);
    const req = emojiReq(seenA), own = S0.URL + 'emoji/v17.0.3/';
    ok('the index and the shards come from the page\'s own site, under the release path', req.length >= 2 && req.every(u => u.startsWith(own)) && req.includes(own + PIN + '.json'), req);
    ok('only the shards that hold a shown emoji are fetched', req.length - 1 === new Set(['1f389', '2764', '1f44d-1f3fd'].map(shardOf)).size, req);

    await A.page.evaluate( s => { const b = document.querySelector(s + ' .body'), r = document.createRange(); r.selectNodeContents(b); getSelection().removeAllRanges(); getSelection().addRange(r); }, m1);
    await A.page.keyboard.press('Control+C'); const clip = await E(() => navigator.clipboard.readText());
    ok('copying a selection gives the Unicode text', clip.includes(line), clip);
    const ax = await A.page.locator(m1 + ' .body').ariaSnapshot();
    ok('the accessibility tree reads the emoji, not a picture name', ax.includes('🎉') && ax.includes('👍🏽'), ax);

    await E(() => searchDlg('🎉')); const hit = await W(A, () => document.querySelectorAll('#sr [data-hit]').length === 1, null, 5000);
    const drawn = hit && await W(A, () => !!document.querySelector('#sr [data-hit] img.em[alt="🎉"]'), null, 8000);
    ok('search by an emoji finds the message, and the result draws it', drawn, await E(() => document.querySelector('#sr').innerHTML.slice(0, 300)));
    await E(() => closeOverlay());

    const [m2] = await say(A, '😀😀😀'); await W(A, s => document.querySelectorAll(s + ' .body.big img.em').length === 3, m2, 15000);
    const big = await imgs(A, m2 + ' .body.big img.em');
    ok('one to three emoji and nothing else: 32 px (Render.emojiOnlyLarge, Budget.emojiOnlySize)', big.length === 3 && big.every(i => near(i.w, 32)), big);
    const [m3] = await say(A, '😀😀😀😀'); await W(A, s => document.querySelectorAll(s + ' .body img.em').length === 4, m3, 15000);
    const four = await imgs(A, m3 + ' .body img.em');
    ok('four emoji stay at the text\'s size', await E(s => !document.querySelector(s + ' .body.big'), m3) && four.every(i => near(i.w, 14.2)), four);

    const pv = await W(A, id => document.querySelectorAll(`#rooms .ri[data-room="${id}"] .p img.em`).length === 4, did, 8000);
    const pvi = await imgs(A, `#rooms .ri[data-room="${did}"] .p img.em`);
    ok('chat-list preview: graphics at the preview\'s size (13 px wide)', pv && pvi.every(i => near(i.w, 13)), pvi);
    await E(([id, rid]) => { U[id].n = 'Ben 🌟'; R(rid).name = 'Ben 🌟'; drawList(); openRoom(rid); }, [bid, did]); await sleep(400);
    const nm = await imgs(A, `#rooms .ri[data-room="${did}"] .n img.em`), hd = await imgs(A, '#rbar .who b img.em');
    ok('names in the list and the header: the graphic at the name\'s size', nm.length === 1 && hd.length === 1 && near(nm[0].w, nm[0].fs) && near(hd[0].w, hd[0].fs), [nm, hd]);

    const mid = await E(t => R(S.cur).ev.find(e => e.body === t).id, line);
    await E(id => react(R(S.cur).ev.find(e => e.id === id), '👍'), mid);
    await W(A, id => !!document.querySelector(`.msg[data-id="${id}"] .rxc img.em`), mid, 15000);
    const p1 = await imgs(A, `.msg[data-id="${mid}"] .rxc img.em`);
    ok('reaction pill, one emoji: 13 px', p1.length === 1 && p1[0].alt === '👍' && near(p1[0].w, 13), p1);
    await B.E(b => react(R(S.cur).ev.find(e => e.body === b), '❤️'), line);
    await W(A, id => document.querySelectorAll(`.msg[data-id="${id}"] .rxc i img.em`).length === 2, mid, 15000);
    const p2 = await imgs(A, `.msg[data-id="${mid}"] .rxc i img.em`);
    ok('reaction pill, several emoji: 12 px in the stacked circles', p2.length === 2 && p2.every(i => near(i.w, 12)), p2);
    ok('the pill\'s label keeps the text', /👍/.test(await E(id => document.querySelector(`.msg[data-id="${id}"] .rxc`).getAttribute('aria-label'), mid)));

    await E(id => msgMenu([R(S.cur).ev.find(e => e.id === id)], document.querySelector(`.msg[data-id="${id}"] .bub`)), mid);
    await W(A, () => document.querySelectorAll('#menu .emo img.em').length === 6, null, 15000);
    const qr = await imgs(A, '#menu .emo img.em');
    ok('quick-reaction row: six graphics at 24 px', qr.length === 6 && qr.every(i => near(i.w, 24)), qr);
    ok('each reaction button keeps its label', await E(() => [...document.querySelectorAll('#menu .emo [data-q]')].filter(b => b.dataset.q).every(b => /^React with \p{RGI_Emoji}$/v.test(b.getAttribute('aria-label')))));
    await E(() => closeOverlay());

    await E(() => document.querySelector('[data-emoji]').click()); await W(A, () => { const l = [...document.querySelectorAll('#picker #eg img.em')]; return l.length > 30 && l.every(i => i.complete && i.naturalWidth > 0); }, null, 20000);   // a picture is measured once it has decoded: a grid drawn again holds new pictures still loading
    const pk = await imgs(A, '#picker #eg img.em');
    ok('the picker: every emoji its graphic, at 22 px', pk.length > 30 && pk.every(i => near(i.w, 22) && i.ok), [pk.length, pk.slice(0, 3)]);
    await A.page.click('#picker #eg button[data-e]'); await sleep(200);
    const ta = await E(() => ({ v: document.querySelector('#ta').value, tag: document.querySelector('#ta').tagName, inner: document.querySelectorAll('#ta img, #ta *').length }));
    ok('the message box stays plain text: the picked emoji is a character in a textarea', ta.tag === 'TEXTAREA' && /\p{RGI_Emoji}/v.test(ta.v) && ta.inner === 0, ta);
    await E(() => { closeOverlay(); const a = document.querySelector('#ta'); a.value = ''; a.dispatchEvent(new Event('input', { bubbles: true })); });

    const [m4] = await say(A, 'Eye 👁️‍🗨️ here'); await sleep(1500);
    const eye = await E(s => { const b = document.querySelector(s + ' .body'), i = b.querySelector('img.em'); return { imgs: b.querySelectorAll('img.em').length, alt: i && i.alt, text: b.textContent }; }, m4);
    ok('a joined sequence the release files without U+FE0F (1f441-200d-1f5e8) is found by the second lookup and drawn whole', eye.imgs === 1 && eye.alt === '👁️‍🗨️' && eye.text.startsWith('Eye  here'), eye);
    ok('a name in no shard is a missing graphic', await E(() => new Promise(f => { emFile('1f600-ffff'); const t = setInterval(() => { const v = EM.files.get('1f600-ffff'); if (v !== null) { clearInterval(t); f(v === 0); } }, 50); })));
    await E(() => EM.files.set(emName('🎈'), 0));   // as if the set had no file for the balloon
    const [m4b] = await say(A, 'A missing 🎈 graphic'); await sleep(800);
    const miss = await E(s => { const b = document.querySelector(s + ' .body'); return { imgs: b.querySelectorAll('img.em').length, text: b.textContent }; }, m4b);
    ok('an emoji with no graphic is drawn by the system, as text', miss.imgs === 0 && miss.text.includes('🎈'), miss);
    const [m5] = await say(A, 'Smile 😀︎ in text'); await sleep(800);
    ok('the text selector U+FE0E keeps an emoji as text', await E(s => document.querySelector(s + ' .body').querySelectorAll('img.em').length === 0, m5));
    const [m6] = await say(A, 'Copyright © 2026 and #1'); await sleep(800);
    ok('characters that default to text (©, #, digits) stay text', await E(s => document.querySelector(s + ' .body').querySelectorAll('img.em').length === 0, m6));
    ok('no emoji request left the page\'s own site', emojiReq(seenA).every(u => u.startsWith(own)) && !seenA.some(u => /jsdelivr|twemoji\.|cdnjs|unpkg|twimg|maxcdn/.test(u)), emojiReq(seenA));

    // A browser whose copy of one shard has one byte changed, inside 😀's own SVG and still a drawable picture: that shard's emoji stay the system's, the others are drawn.
    const bad = shardOf('1f600'), good = shardOf('1f389');
    ok('the two emoji of the tamper check sit in different shards', bad !== good, [bad, good]);
    const T = await S0.open({ name: 'Tam', hash: null }), seenT = watch(T); all.push(T);
    await T.ctx.route(`**/messenger/emoji/v17.0.3/${bad}.json`, async route => { const r = await route.fetch(), b = Buffer.from(await r.body()); const j = b.indexOf('cx=\\"1', b.indexOf('"1f600":')); b[j + 5] ^= 1; route.fulfill({ response: r, body: b }); });
    await T.page.goto(S0.URL); await T.page.waitForSelector('#onb [data-o="create"]', { timeout: 20000 }); await T.onboard(); await sleep(500);
    ok('a fresh browser: nothing fetched before an emoji is shown', emojiReq(seenT).length === 0, emojiReq(seenT));
    await T.E(() => { const d = document.createElement('p'); d.id = 'emt'; d.textContent = '😀 🎉'; document.body.append(d); });
    await W(T, () => document.querySelectorAll('#emt img.em').length === 1, null, 15000); await sleep(800);
    const tm = await T.E(() => ({ alts: [...document.querySelectorAll('#emt img.em')].map(i => i.alt), text: document.querySelector('#emt').textContent }));
    ok('a tampered shard: its emoji stays the system\'s, the checked one is drawn', JSON.stringify(tm.alts) === '["🎉"]' && tm.text.includes('😀'), tm);
    ok('a failed check is not retried: the tampered shard was asked for once', seenT.filter(u => u.endsWith(bad + '.json')).length === 1, emojiReq(seenT));

    for (const [nm, P] of [['A', A], ['B', B]]) { const x = await P.nox(); ok(`${nm}: no sideways scroll`, !x.length, x); }
    ok('no console errors', !A.errors.length && !B.errors.length && !T.errors.length, [A.errors, B.errors, T.errors]);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
