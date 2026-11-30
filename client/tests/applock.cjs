// App lock on one browser (HM-CAP-197, HM-FEA-230, HM-JRN-070, HM-JRN-071, HM-SUR-264, HM-SUR-265, HM-SUR-266): a PIN set twice and kept only as a
// salted slow hash; the PIN screen on opening and after the time chosen without use; a growing wait after wrong PINs, kept across a reload; the
// privacy cover while the page is hidden; changing and turning off with the PIN; the other tab's notice waiting behind the PIN screen. Usage: node applock.cjs
const H = require('./lib/harness.cjs'), { counter, W, sleep } = require('./lib/check.cjs');
(async () => { const S0 = await H.start(), C = counter(), { ok } = C, all = [];
  try {
    const A = await S0.open({ name: 'Ada', w: 320, h: 720, touch: true }); all.push(A);
    const privacy = async () => { await A.E(() => { closeOverlay(); setTab('you'); settings('privacy'); }); await sleep(300); };
    const fill = async (o) => { for (const [k, v] of Object.entries(o)) await A.page.fill('#' + k, v); await A.page.click('#pok'); await sleep(1500); return A.E(() => (document.querySelector('#pw') || {}).textContent || ''); };
    const locked = () => A.E(() => !!document.querySelector('#lock #lkp') && document.querySelector('#app').inert === true);
    const unlock = async pin => { await A.page.fill('#lkp', pin); await A.page.click('#lku'); await sleep(1500); };
    const reload = async () => { await A.page.reload(); await W(A, () => typeof STARTED !== 'undefined' && STARTED === 1, null, 60000); await sleep(800); };

    await privacy();
    ok('Privacy offers App lock, off, saying it hides the chats and adds no encryption', await A.E(() => /App lock/.test(document.querySelector('#you').innerText) && /adds no encryption/.test(document.querySelector('#you').innerText) && !!document.querySelector('[data-lk="on"]')));
    await A.E(() => document.querySelector('[data-lk="on"]').click()); await sleep(300);
    ok('the setup says what it protects and that the PIN cannot be recovered', /hides your chats from someone using this device/.test(await A.E(() => document.querySelector('#scrim').innerText)) && /cannot be recovered/.test(await A.E(() => document.querySelector('#scrim').innerText)));
    ok('three digits are refused', /4 to 12 digits/.test(await fill({ p1: '123', p2: '123' })));
    ok('a PIN easy to guess is refused: one digit repeated, or digits in a row', /Too easy to guess/.test(await fill({ p1: '0000', p2: '0000' })) && /Too easy to guess/.test(await fill({ p1: '123456', p2: '123456' })) && /Too easy to guess/.test(await fill({ p1: '9876', p2: '9876' })));
    ok('two PINs that differ are refused', /not the same/.test(await fill({ p1: '2580', p2: '2581' })));
    await fill({ p1: '2580', p2: '2580' });
    const kept = await A.E(() => localStorage.getItem('hm-lock') || '');
    ok('turned on: a salt and a 600,000-round hash are kept, never the PIN', /"salt":"[A-Za-z0-9+/=]{24}"/.test(kept) && /"n":600000/.test(kept) && /"h":"[A-Za-z0-9+/=]{44}"/.test(kept) && !kept.includes('2580'), kept);
    ok('nor is it among the settings shared with your other devices', !(await A.E(() => JSON.stringify(S.set))).includes('2580') && !(await A.E(() => 'lk' in S.set || 'pin' in S.set)));

    await reload();
    ok('on opening, the PIN screen covers the page and nothing under it can be reached', await locked() && /Enter your PIN/.test(await A.E(() => document.querySelector('#lock').innerText)));
    await unlock('1111');
    ok('a wrong PIN says so', await A.E(() => document.querySelector('#lkw').textContent) === 'Wrong PIN.' && await locked());
    await unlock('1112'); await unlock('1113');
    const wait = await A.E(() => [document.querySelector('#lkw').textContent, document.querySelector('#lkp').disabled]);
    ok('the third wrong PIN in a row brings a wait of 5 s, the PIN field off meanwhile', /^Too many wrong tries\. Try again in [45] s\.$/.test(wait[0]) && wait[1], wait);
    await reload();
    ok('a reload keeps the wait', /Too many wrong tries/.test(await A.E(() => document.querySelector('#lkw').textContent)) && await A.E(() => document.querySelector('#lkp').disabled));
    await W(A, () => !document.querySelector('#lkp').disabled, null, 8000);
    await unlock('2580');
    ok('the right PIN, after the wait, opens the page', !(await A.E(() => !!document.querySelector('#lock'))) && await A.E(() => !document.querySelector('#app').inert));
    ok('and the count of wrong tries starts again', await A.E(() => JSON.parse(localStorage.getItem('hm-lock')).fails) === 0);

    // after a time without use
    await privacy(); await A.E(() => document.querySelector('[data-lkidle="1"]').click()); await sleep(200);
    ok('Lock after: the five times, 1 min chosen', await A.E(() => [...document.querySelectorAll('[data-lkidle]')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join()) === 'When opened,1 min*,5 min,15 min,1 hour');
    await A.E(() => { LKlast = Date.now() - 30000; }); await sleep(11000);
    ok('half a minute without use does not lock', !(await locked()));
    await A.E(() => { LKlast = Date.now() - 61000; }); await W(A, () => !!document.querySelector('#lock #lkp'), null, 15000);
    ok('a minute without use locks', await locked());
    await unlock('2580');

    // the privacy cover
    const hide = h => A.E(h => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await hide(true);
    ok('while the page is hidden, the chats are covered', await A.E(() => document.documentElement.classList.contains('lkc') && getComputedStyle(document.querySelector('#app')).visibility === 'hidden'));
    await hide(false);
    ok('back after a moment: uncovered, not locked', await A.E(() => !document.documentElement.classList.contains('lkc')) && !(await locked()));
    await hide(true); await A.E(() => { LKhid = LKlast = Date.now() - 120000; }); await hide(false);
    ok('back after two minutes away: locked', await locked());
    await unlock('2580');

    // the other tab's notice waits behind the PIN screen
    await A.E(() => { appLock(); lockScreen('moved'); }); await sleep(200);
    ok('another tab taking over does not replace the PIN screen', await locked());
    await unlock('2580');
    ok('after the PIN, the notice that another tab took over shows', /You moved to another tab/.test(await A.E(() => (document.querySelector('#lock') || {}).innerText || '')));
    await A.E(() => lockScreen(null));

    // change and turn off, each with the PIN
    await privacy(); await A.E(() => document.querySelector('[data-lk="change"]').click()); await sleep(300);
    ok('Change asks the PIN in use: a wrong one is refused', /Wrong PIN/.test(await fill({ pc: '0000', p1: '1357', p2: '1357' })));
    await fill({ pc: '2580', p1: '1357', p2: '1357' });
    await A.E(() => appLock()); await unlock('2580');
    ok('after a change, the old PIN no longer opens', await locked());
    await unlock('1357');
    ok('the new one does', !(await locked()));
    await privacy(); await A.E(() => document.querySelector('[data-lk="off"]').click()); await sleep(300); await fill({ pc: '1357' });
    ok('Turn off with the PIN removes what was kept', await A.E(() => localStorage.getItem('hm-lock')) === null);
    await reload();
    ok('and the page opens with no PIN', !(await locked()));
    ok('nothing wider than a 320 px phone', (await A.nox()).length === 0, await A.nox());
    ok('no console errors', !A.errors.length, A.errors);
  } catch (e) { C.threw(e); }
  for (const p of all) await p.ctx.close().catch(() => {}); await S0.stop(); C.done(); })();
