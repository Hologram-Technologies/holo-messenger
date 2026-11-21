// What every suite shares: counting checks, waiting on the page, and the two steps most suites start with.
const sleep = ms => new Promise(f => setTimeout(f, ms));
exports.sleep = sleep;

/** ok(name, condition, detail): prints PASS or FAIL; done() prints the count and sets the exit code */
exports.counter = (prefix = '') => { let pass = 0, fail = 0;
  const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + prefix + n + (!c && x !== undefined ? '  ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); return !!c; };
  const threw = (e, where = '') => { fail++; console.log('FAIL ' + prefix + where + 'THREW ' + String(e && e.stack || e).slice(0, 1200)); };
  const done = () => { console.log(`${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0; };
  return { ok, threw, done, get fails() { return fail; } }; };

/** waits until f is true in the page; false after ms, never a throw */
exports.W = (p, f, a, ms = 30000) => p.page.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
exports.dlg = p => p.E(() => (document.querySelector('#scrim') || {}).innerText || '');
exports.closeAll = p => p.E(() => { closeOverlay(); for (const t of document.querySelectorAll('.toast')) t.remove(); });

/** B opens A's invite link and names A; A joins the direct chat and names B. Returns A's id for B */
exports.connect = async (A, B, nameOfA, nameOfB) => {
  const link = await A.E(() => EN.me.book.invite(location.href.split('#')[0]));
  await B.page.goto(link); await sleep(600); await B.page.fill('#cn2', nameOfA); await B.page.click('#ok');
  await exports.W(A, () => S.rooms.some(r => r.dm && r.invite && !U[r.dm].named));
  await A.E(() => previewRoom(S.rooms.find(r => r.dm && r.invite && !U[r.dm].named).id)); await sleep(300);
  await A.page.fill('#cn2', nameOfB); await A.page.click('#pj');
  await exports.W(A, n => S.rooms.some(r => r.dm && !r.invite && r.name === n), nameOfB);
  return A.E(n => Object.keys(U).find(k => U[k].n === n), nameOfB); };

/** the owner makes a group of the people (by the owner's ids) and each of the others joins. Returns the owner's room id */
exports.group = async (owner, ids, others, name) => {
  await owner.E(([ids, n]) => makeRoom({ name: n, topic: '', members: ['me', ...ids] }), [ids, name]); await sleep(500); await owner.E(() => closeOverlay());
  for (const P of others) { await exports.W(P, () => S.rooms.some(r => !r.dm && r.invite)); await P.E(() => previewRoom(S.rooms.find(r => !r.dm && r.invite).id, 'joining'));
    await exports.W(P, () => S.rooms.some(r => !r.dm && !r.invite)); await P.E(() => closeOverlay()); }
  await exports.W(owner, ([n, k]) => { const r = S.rooms.find(x => x.rname === n); return r && r.members.length === k; }, [name, ids.length + 1]);
  return owner.E(n => S.rooms.find(x => x.rname === n).id, name); };
