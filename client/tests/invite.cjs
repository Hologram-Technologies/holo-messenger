// Opening an invite link, from Ilya's two-device check on the live page: no notifications prompt over a naming step, and a direct chat's invitation
// worded as a chat, never a group. Usage: node invite.cjs
const H = require('./lib/harness.cjs'), { counter, W, dlg, sleep } = require('./lib/check.cjs');
// Notification.permission "default" (headless Chromium answers "denied"), the browser's prompt held open until the test answers it, and the page's own offer allowed
const PERM = () => { try { let p = 'default'; Object.defineProperty(Notification, 'permission', { configurable: true, get: () => p });
  Notification.requestPermission = () => new Promise(ok => { window.__asking = true; window.__answer = v => { p = v; window.__asking = false; ok(v); }; });
  if (!sessionStorage.getItem('hm-perm')) { sessionStorage.setItem('hm-perm', 1); const o = JSON.parse(localStorage.getItem('hm-set') || '{}'); o.promptOff = false; localStorage.setItem('hm-set', JSON.stringify(o)); } } catch (e) {} };
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    // 1. the invitee, on a fresh profile: the first run's Turn on opens the browser's prompt; the link's naming step waits until it is answered
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ fresh: true, hash: null, w: 412, h: 860, touch: true }); all.push(A, B);
      await B.ctx.addInitScript(PERM);
      const link = await A.E(() => EN.me.book.invite(location.href.split('#')[0]));
      await B.page.goto(link); await B.page.waitForSelector('#onb [data-o="create"]'); await B.page.click('#onb [data-o="create"]');
      await B.page.waitForSelector('#onb #nm', { timeout: 60000 }); await B.page.fill('#nm', 'Ben'); await B.page.keyboard.press('Enter');
      await B.page.waitForSelector('#onb [data-o="ok"]'); await B.page.click('#onb [data-o="ok"]');
      ok('the first run asks about notifications before the link is taken', await W(B, () => /Notifications/.test((document.querySelector('#onb') || {}).innerText || '') && !!document.querySelector('#onb [data-o="on"]'), null, 20000));
      await B.page.click('#onb [data-o="on"]'); await sleep(1500);
      const asking = await B.E(() => ({ asking: !!window.__asking, dialog: (document.querySelector('#scrim') || {}).innerText || '', name: !!document.querySelector('#cn2') }));
      ok('while the browser\'s notifications prompt is open, the "Start a chat" naming step is not shown under it', asking.asking && !asking.name && !asking.dialog, asking);
      await B.E(() => window.__answer('granted'));
      ok('once the prompt is answered, the naming step opens', await W(B, () => /Start a chat/.test((document.querySelector('#scrim') || {}).innerText || '') && !!document.querySelector('#cn2'), null, 20000), await dlg(B));
      await W(B, () => EN.me.transport.peers().length > 0, null, 30000); await sleep(600); await B.page.fill('#cn2', 'Ada'); await B.page.click('#ok');   // once Ada's browser is met, as connect() waits after opening a link
      // 2. the inviter: a direct chat's invitation says chat everywhere: the chat list, the card, the composer and previewRoom
      ok('Ada receives the invitation as a direct chat', await W(A, () => S.rooms.some(r => r.dm && r.invite), null, 30000), [await A.E(() => S.rooms.map(r => [r.name, !!r.dm, !!r.invite])), await B.E(() => [S.rooms.map(r => [r.name, !!r.dm, !!r.invite]), (document.querySelector('#scrim') || {}).innerText || '', EN.me.transport.peers().length]), B.errors]);
      await A.E(() => { setTab('chats'); drawList(); }); await sleep(300);
      const row = await A.E(() => { const b = document.querySelector('#rooms .rw.inv'); return b ? b.innerText : ''; });
      ok('the chat list row: "… invited you to a chat"', /invited you to a chat/.test(row) && !/group/i.test(row), row);
      await A.E(() => openRoom(S.rooms.find(r => r.dm && r.invite).id)); await sleep(400);
      const card = await A.E(() => ({ tile: document.querySelector('#tl').innerText, comp: document.querySelector('#comp').innerText }));
      ok('the card in the chat: "… invited you to a chat", with no member count', /invited you to a chat/.test(card.tile) && !/\b\d+ (person|people)\b/.test(card.tile) && !/group/i.test(card.tile), card.tile);
      ok('the composer: "Join this chat to send messages."', /Join this chat to send messages\./.test(card.comp) && !/group/i.test(card.comp), card.comp);
      await A.E(() => previewRoom(S.rooms.find(r => r.dm && r.invite).id)); await sleep(300);
      const pv = await dlg(A);
      ok('the invitation dialog: "… invited you to a chat", with no member count', /invited you to a chat/.test(pv) && !/\b\d+ (person|people)\b/.test(pv) && !/group/i.test(pv), pv);
      await A.page.fill('#cn2', 'Ben'); await A.page.click('#pj');
      ok('Ada joins the chat', await W(A, () => S.rooms.some(r => r.dm && !r.invite && r.name === 'Ben'), null, 30000));
      // 3. the page's own "Turn on notifications?" offer waits while a dialog is open, and shows once it closes
      await A.E(() => { S.set.promptOff = false; applySet(); setTab('chats'); S.cur = null; drawRoom(); }); await A.ctx.addInitScript(PERM); await A.E(PERM);
      await A.E(() => nameDlg(Object.keys(U).find(k => U[k].n === 'Ben'))); await sleep(300);
      await B.E(() => { openRoom(S.rooms.find(r => r.dm && !r.invite).id); document.querySelector('#ta').value = 'Hello while you name me'; send(); });
      await W(A, () => S.rooms.some(r => r.ev.some(e => e.body === 'Hello while you name me')), null, 30000); await sleep(2500);
      const offer = () => A.E(() => [...document.querySelectorAll('.toast')].some(t => /Turn on notifications\?/.test(t.innerText)));
      ok('while a naming dialog is open, "Turn on notifications?" does not show', await A.E(() => !!document.querySelector('#scrim')) && !(await offer()), await A.E(() => [...document.querySelectorAll('.toast')].map(t => t.innerText.slice(0, 60))));
      await A.E(() => closeOverlay());
      ok('once the dialog is closed, the offer shows', await W(A, () => [...document.querySelectorAll('.toast')].some(t => /Turn on notifications\?/.test(t.innerText)), null, 5000));
      for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
    }
    // 3. Start chat pressed before the two browsers have met (Ilya's two-device check): the page waits for the inviter and says so, then opens the chat by itself
    { const A = await S0.open({ name: 'Ada' }), B = await S0.open({ name: 'Ben' }); all.push(A, B);
      const home = A.page.url(), link = await A.E(() => EN.me.book.invite(location.href.split('#')[0]));
      await A.page.goto('about:blank');   // Ada is offline: her browser is closed when Ben opens her link
      await B.page.goto(link); await B.page.waitForSelector('#cn2', { timeout: 30000 }); await B.page.fill('#cn2', 'Ada'); await B.page.click('#ok'); await sleep(800);
      const waiting = await dlg(B);
      ok('pressed before Ada is reachable: "Reaching Ada…", not "You cannot reach this person yet"', /Reaching Ada/.test(waiting) && !/cannot reach/.test(waiting), waiting);
      await A.page.goto(home); await W(A, () => EN.ready === 1, null, 60000);   // Ada comes back
      ok('once they meet, the chat opens by itself on Ben\'s side', await W(B, () => S.rooms.some(r => r.dm && !r.invite && r.name === 'Ada'), null, 60000), await dlg(B));
      ok('and Ada receives it as an invitation', await W(A, () => S.rooms.some(r => r.dm && r.invite), null, 30000));
      ok('the refusal never showed', !/cannot reach/.test(await dlg(B)));
      for (const [n, p] of [['A', A], ['B', B]]) ok(`${n}: no console errors`, !p.errors.length, p.errors);
    }
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
