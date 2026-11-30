// Runs the suites one after another, each in its own process, and stops when the disk holding the OS temp folder has under 2 GB free.
// Usage: node run.cjs [suite ...]   (default: every local suite; real-ntfy only when --real-ntfy is given)
const { spawnSync, execSync } = require('child_process'), path = require('path'), os = require('os');
const ALL = ['compare-model.mjs', 'unit-engine.mjs', 'real.cjs', 'rules.cjs', 'start.cjs', 'typing.cjs', 'relay.cjs', 'settings.cjs', 'messages.cjs', 'paging.cjs', 'content.cjs', 'groups.cjs', 'receipts.cjs', 'emoji.cjs', 'prism.cjs', 'preview.cjs', 'invite.cjs', 'softfail.cjs', 'q.cjs', 'media.cjs', 'fixes.cjs', 'recovery.cjs', 'pins.cjs', 'kinds.cjs', 'polls.cjs', 'edits.cjs', 'threads.cjs', 'commands.cjs', 'export.cjs', 'calls.cjs', 'lists.cjs', 'chatsettings.cjs', 'applock.cjs', 'reading.cjs'];
const args = process.argv.slice(2), list = args.filter(a => !a.startsWith('--')), real = args.includes('--real-ntfy');
const suites = (list.length ? list : ALL).concat(real && !list.includes('real-ntfy.cjs') ? ['real-ntfy.cjs'] : []);
const free = () => { try { const out = execSync(process.platform === 'win32' ? `powershell -NoProfile -Command "(Get-PSDrive ${os.tmpdir()[0]}).Free"` : `df -k ${os.tmpdir()} | tail -1 | awk '{print $4*1024}'`).toString(); return +out.trim(); } catch (e) { return Infinity; } };
const results = [];
for (const s of suites) { const f = free(); if (f < 2 * 2 ** 30) { console.log(`STOP: ${(f / 2 ** 30).toFixed(1)} GB free, under 2 GB, before ${s}`); break; }
  const t0 = Date.now(), r = spawnSync(process.execPath, [path.join(__dirname, s), ...(s === 'real-ntfy.cjs' ? ['--real-ntfy'] : [])], { encoding: 'utf8', maxBuffer: 64 * 2 ** 20 });
  const out = (r.stdout || '') + (r.stderr || ''), last = out.trim().split('\n').filter(l => /passed|differ|skipped/.test(l)).pop() || 'no result line';
  for (const l of out.split('\n')) if (/^(FAIL|JOIN-TIMING)/.test(l)) console.log(`  ${s}: ${l.slice(0, 300)}`);
  results.push([s, last, r.status, Math.round((Date.now() - t0) / 1000)]); console.log(`${s}: ${last} (${Math.round((Date.now() - t0) / 1000)} s)`); }
process.exitCode = results.some(r => r[2] !== 0) ? 1 : 0;
