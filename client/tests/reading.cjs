// Reading and writing in a chat, between two browsers (HM-SUR-094, HM-CAP-124, HM-FEA-120, HM-FEA-058): the day stays at the top of the chat while its messages scroll under it; one sound plays at a time; a long text can have a box half the screen tall; a code block is drawn as written, with Copy.
// Usage: node reading.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 640, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    for (let i = 1; i <= 30; i++) await A.E(i => { document.querySelector('#ta').value = 'Line ' + i + '\nwith a second line'; send(); }, i);
    await W(B, () => S.rooms.find(r => r.id === S.cur).ev.filter(e => /^Line \d+/.test(e.body)).length === 30, null, 90000); await sleep(500);
    const day = () => B.E(() => { const tl = document.querySelector('#tl'), t = tl.getBoundingClientRect().top, d = [...tl.querySelectorAll('.day:not(.new)')].find(x => Math.abs(x.getBoundingClientRect().top - t) < 12); return { day: d && d.textContent, scrolled: tl.scrollTop }; });
    await B.E(() => { const tl = document.querySelector('#tl'); tl.scrollTop = tl.scrollHeight / 2; }); await sleep(300);
    const mid = await day();
    ok('halfway up a long chat, its day stays at the top of the chat', mid.day === 'Today' && mid.scrolled > 200, mid);
    await B.E(() => { const tl = document.querySelector('#tl'); tl.scrollTop = tl.scrollHeight; }); await sleep(300);
    const end = await day();
    ok('at the newest message too', end.day === 'Today', end);
    ok('it never takes a press meant for a message under it', await B.E(() => getComputedStyle(document.querySelector('#tl .day:not(.new)')).pointerEvents === 'none'));
    // one sound at a time (HM-CAP-124): starting a sound in the chat pauses the one playing
    const both = await B.E(async () => { const n = 8000 * 3, b = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));   // three seconds of a tone as a WAV, standing in for two sound files sent in the chat
      w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128 + 60 * Math.sin(i / 4));
      const url = URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })), a = [0, 1].map(() => { const x = document.createElement('audio'); x.className = 'media'; x.controls = true; x.muted = true; x.src = url; document.querySelector('#tl').append(x); return x; });
      await a[0].play(); await new Promise(f => setTimeout(f, 300)); const first = !a[0].paused; await a[1].play(); await new Promise(f => setTimeout(f, 300)); const r = [first, a[0].paused, !a[1].paused]; a.forEach(x => { x.pause(); x.remove(); }); return r; });
    ok('a sound plays; starting a second pauses the first', both[0] && both[1] && both[2], both);
    // a bigger box for a long text (HM-FEA-120)
    const box = () => B.E(() => { const t = document.querySelector('#ta'), b = document.querySelector('#tall'); return { h: t.getBoundingClientRect().height, shown: !b.hidden, pressed: b.getAttribute('aria-pressed'), label: b.getAttribute('aria-label') }; });
    await B.E(() => { const t = document.querySelector('#ta'); t.value = 'one line'; t.dispatchEvent(new Event('input', { bubbles: true })); });
    ok('with a short text there is no Bigger box button', !(await box()).shown);
    await B.E(() => { const t = document.querySelector('#ta'); t.value = 'a\nb\nc'; t.dispatchEvent(new Event('input', { bubbles: true })); });
    const small = await box();
    ok('from three lines, Bigger box shows', small.shown && small.label === 'Bigger box' && small.pressed === 'false', small);
    await B.E(() => document.querySelector('#tall').click()); await sleep(100);
    const big = await box(), half = await B.E(() => innerHeight / 2);
    ok('pressed, the box is half the screen tall, and the button says Smaller box', Math.abs(big.h - half) < 2 && big.label === 'Smaller box' && big.pressed === 'true', [big, half]);
    await B.E(() => document.querySelector('#tall').click()); await sleep(100);
    ok('pressed again, the box is back to its lines', (await box()).h < 120 && (await box()).label === 'Bigger box');
    await B.E(() => document.querySelector('#tall').click()); await B.E(() => send()); await sleep(200);
    ok('sending puts the box back to one line', (await box()).h < 60 && !(await box()).shown);
    // code blocks (HM-FEA-058): between two lines of three backticks, drawn as written, with Copy
    await A.E(() => { document.querySelector('#ta').value = 'See this:\n```\nconst a = 1 < 2 && "<b>";\n  indented\n```\nafter'; send(); });
    await A.E(() => { document.querySelector('#ta').value = 'left open ```\nnot code'; send(); });
    await W(B, () => S.rooms.find(r => r.id === S.cur).ev.some(e => /^left open/.test(e.body)), null, 60000); await sleep(300);
    const cb = await B.E(() => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => /^See this/.test(e.body)), m = document.querySelector(`.msg[data-id="${e.id}"] .body`), c = m.querySelector('.cb code');
      const o = S.rooms.find(r => r.id === S.cur).ev.find(e => /^left open/.test(e.body)); return { code: c && c.textContent, tags: c && c.children.length, text: m.innerText, open: document.querySelector(`.msg[data-id="${o.id}"] .body`).innerText, cbs: document.querySelectorAll(`.msg[data-id="${o.id}"] .cb`).length }; });
    ok('a code block is drawn as written, markup in it as text, with the words around it', cb.code === 'const a = 1 < 2 && "<b>";\n  indented' && cb.tags === 0 && /See this:/.test(cb.text) && /after/.test(cb.text), cb);
    ok('three backticks left open stay as typed', cb.cbs === 0 && /left open ```/.test(cb.open), cb);
    await B.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: S0.ORIGIN });
    const copied = await B.E(async () => { const e = S.rooms.find(r => r.id === S.cur).ev.find(e => /^See this/.test(e.body)), b = document.querySelector(`.msg[data-id="${e.id}"] [data-cbcopy]`); b.click(); await new Promise(f => setTimeout(f, 300)); return [b.textContent, (await navigator.clipboard.readText()).replace(/\r\n/g, "\n")]; });   // a Windows clipboard gives CR LF
    ok('Copy puts the code alone on the clipboard and says Copied', copied[0] === 'Copied' && copied[1] === 'const a = 1 < 2 && "<b>";\n  indented', copied);
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
