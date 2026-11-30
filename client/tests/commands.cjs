// Slash commands between two browsers (HM-CAP-093, HM-FEA-118, HM-SUR-105, HM-FEA-223, HM-FEA-111, HM-FEA-059, HM-FEA-009), sent-message history (HM-CAP-088, HM-SUR-112) and the formatting toolbar (HM-SUR-115): typing / lists them,
// /help lists them in a dialog, an unknown command or one without its text sends nothing and says why, /spoiler hides its text until tapped,
// /whois opens a person's card, Ctrl+Alt+Up and Down step through what was sent, and a format pressed again comes off. Usage: node commands.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep, connect } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben', w: 320, h: 720, touch: true }); all.push(A, B);
    await connect(A, B, 'Ada', 'Ben');
    for (const p of [A, B]) await p.E(() => openRoom(S.rooms.find(r => r.dm).id));
    const type = (P, t) => P.E(t => { const ta = document.querySelector('#ta'); ta.value = t; send(); }, t);
    const count = P => P.E(() => S.rooms.find(r => r.id === S.cur).ev.filter(e => e.t === 'm').length);
    const has = (P, f) => W(P, f => S.rooms.find(r => r.id === S.cur).ev.some(e => e.addr && new Function('e', 'return ' + f)(e)), f, 60000);

    const pop = await A.E(() => { const ta = document.querySelector('#ta'); ta.value = '/'; ta.setSelectionRange(1, 1); suggest(); const l = S.pop ? S.pop.items.map(i => i.html) : []; S.pop = null; drawPop(); ta.value = ''; return l; });
    ok('typing / lists the five commands, each with what it does', pop.length === 5 && ['me', 'shrug', 'spoiler', 'help', 'whois'].every((c, i) => pop[i].startsWith(`<b>/${c}</b>`) && pop[i].length > c.length + 12), pop);

    const n0 = await count(A);
    await type(A, '/help'); await sleep(300);
    const help = await A.E(() => [...document.querySelectorAll('#scrim [data-cmd]')].map(p => p.innerText));
    ok('/help opens Commands, listing each command with how to type it', help.length === 5 && /\/me text/.test(help[0]) && /\/whois a name/.test(help[4]) && /Open a person's card/.test(help[4]), help);
    ok('/help sends nothing and empties the box', await count(A) === n0 && await A.E(() => document.querySelector('#ta').value === ''));
    await A.E(() => closeOverlay());

    await type(A, '/frobnicate now'); await sleep(300);
    ok('an unknown command sends nothing and says so, with the commands', /\/frobnicate is not a command\. Nothing was sent\./.test(await dlg(A)) && await A.E(() => document.querySelectorAll('#scrim [data-cmd]').length) === 5 && await count(A) === n0, await dlg(A));
    await A.E(() => document.querySelector('#astext').click());
    ok('Send as a message sends it as typed', await has(B, "e.body === '/frobnicate now'"));

    await type(A, '/me'); await sleep(300);
    ok('/me without text sends nothing and says it needs text', /\/me needs text after it\./.test(await dlg(A)) && !await A.E(() => !!document.querySelector('#astext')), await dlg(A));
    await A.E(() => closeOverlay());

    await type(A, '/usr/bin is a folder');
    ok('a text that only starts with a slash is sent as it is', await has(B, "e.body === '/usr/bin is a folder'"));

    await type(A, '/spoiler the butler did it');
    ok('/spoiler sends its text marked as a spoiler', await has(B, "e.body === '||the butler did it||'"));
    const sp = id => B.E(id => { const b = document.querySelector(`.msg[data-id="${id}"] .spoil`); return b && { on: b.classList.contains('on'), color: getComputedStyle(b).color, label: b.getAttribute('aria-label') }; }, id);
    const sid = await B.E(() => S.rooms.find(r => r.id === S.cur).ev.find(e => e.body === '||the butler did it||').id);
    const before = await sp(sid);
    ok('Ben sees it hidden, with a label that says so', before && !before.on && before.color === 'rgba(0, 0, 0, 0)' && /Hidden text/.test(before.label), before);
    await B.E(id => document.querySelector(`.msg[data-id="${id}"] .spoil`).click(), sid); await sleep(200);
    const after = await sp(sid);
    ok('a tap shows it', after && after.on && after.color !== 'rgba(0, 0, 0, 0)', after);

    await type(A, '/whois Ben'); await sleep(400);
    ok('/whois Ben opens Ben\'s card', await A.E(() => { const t = (document.querySelector('#scrim') || {}).innerText || ''; return /Ben/.test(t) && /Message/.test(t) && !!document.querySelector('#scrim [data-avbig]'); }), await dlg(A));
    await A.E(() => closeOverlay());
    await type(A, '/whois Zed'); await sleep(300);
    ok('/whois for no one known says so', /No one you know is called Zed\./.test(await dlg(A)), await dlg(A));
    await A.E(() => closeOverlay());
    // sent-message history (HM-CAP-088, HM-SUR-112): Ctrl+Alt+Up and Down step through what was sent in this chat
    const val = () => A.E(() => document.querySelector('#ta').value), key = async k => { await A.page.keyboard.press('Control+Alt+' + k); await sleep(80); };
    const cur = await A.E(() => S.cur);
    await A.page.focus('#ta'); await A.E(() => { document.querySelector('#ta').value = 'a draft'; });
    await key('ArrowUp'); const h1 = await val(); await key('ArrowUp'); const h2 = await val();
    ok('Ctrl+Alt+Up recalls the last text sent here, then the one before', h1 === '/spoiler the butler did it' && h2 === '/usr/bin is a folder', [h1, h2]);
    ok('it stays in this chat: the key does not move to another chat', await A.E(() => S.cur) === cur);
    await key('ArrowDown'); const d1 = await val(); await key('ArrowDown'); const d2 = await val();
    ok('Ctrl+Alt+Down steps back, and past the newest gives the draft again', d1 === '/spoiler the butler did it' && d2 === 'a draft', [d1, d2]);
    for (let i = 0; i < 5; i++) await key('ArrowUp');
    ok('Up stops at the oldest text sent', await val() === '/frobnicate now', await val());
    await A.E(() => { document.querySelector('#ta').value += ' and more'; }); await key('ArrowDown');
    ok('a recalled text you changed is never replaced', await val() === '/frobnicate now and more', await val());
    await A.E(() => { document.querySelector('#ta').value = ''; });
    ok('nothing sent is kept in the browser\'s storage for it', await A.E(() => !JSON.stringify({ ...localStorage }).includes('butler')));
    // the formatting toolbar toggles (HM-SUR-115): a format pressed again on a marked selection takes the marks off
    const fm = k => A.E(k => { fmt(k); const t = document.querySelector('#ta'); return [t.value, t.value.slice(t.selectionStart, t.selectionEnd)]; }, k);
    await A.E(() => { const t = document.querySelector('#ta'); t.value = 'say hi now'; t.focus(); t.setSelectionRange(4, 6); });
    const b1 = await fm('b'), b2 = await fm('b'), c1 = await fm('e'), c2 = await fm('e');
    ok('Bold marks the selection, and Bold again takes the marks off, the same words still selected', b1[0] === 'say **hi** now' && b1[1] === 'hi' && b2[0] === 'say hi now' && b2[1] === 'hi', [b1, b2]);
    ok('Code the same', c1[0] === 'say `hi` now' && c2[0] === 'say hi now', [c1, c2]);
    await A.E(() => { document.querySelector('#ta').value = ''; });
    ok('on a 320 px phone nothing is wider than the screen', (await B.nox()).length === 0, await B.nox());
    for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
