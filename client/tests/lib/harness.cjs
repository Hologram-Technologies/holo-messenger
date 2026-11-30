// The test harness: a local server for the page (client/index.html as bootstrap/page.mjs publishes it, at /messenger/, with the rules holo and its
// loader from the published site, cached once), a local ntfy subset (POST /ntfy/<topic>, GET /ntfy/<topics>/sse)
// that can carry nothing between two labelled browsers (no direct path), and browser contexts with separate
// storage whose engine files come from a checked local copy, or from uor-foundation.github.io when asked.
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { execSync } = require('child_process');
const REPO = path.join(__dirname, '..', '..', '..'); const OWN = process.env.HM_PAGE || path.join(REPO, 'client', 'index.html'); let PAGE = OWN;   /* HM_PAGE and HM_ENGINE: a copy of the page pinned to an engine that is not published yet, and the folder that holds that engine, to try it before it is */   // setPage serves another copy of the page at the same origin (a store made by an older page)
const SITE = 'https://hologram-technologies.github.io/holo-messenger/', CACHE = path.join(os.tmpdir(), 'holo-messenger-site');
const MIME = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.holo': 'application/octet-stream', '.wasm': 'application/wasm' };
const sleep = ms => new Promise(f => setTimeout(f, ms));
const playwright = () => { try { return require('playwright'); } catch (e) { return require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); } };   // the repository's devDependency if installed, else the machine's global one

/** app.holo from the published site, cached once (the build that makes it needs the SDK, which runs only in CI), and beside it the worker runtime the page loads,
 *  packaged from this repository's try/vendor/prism-code by bootstrap/worker-runtime.mjs as pages.yml packages it, so the tests run the runtime this commit publishes */
async function site() {
  const holo = path.join(CACHE, 'app.holo');
  if (!fs.existsSync(holo)) { const r = await fetch(SITE + 'app.holo', { cache: 'no-store' }); if (!r.ok) throw new Error('app.holo: the published site answered ' + r.status); fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(holo, Buffer.from(await r.arrayBuffer())); }
  const out = path.join(os.tmpdir(), 'holo-messenger-site-local'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); fs.copyFileSync(holo, path.join(out, 'app.holo'));
  await (await import(require('url').pathToFileURL(path.join(REPO, 'bootstrap', 'worker-runtime.mjs')).href)).prepareWorkerRuntime(out, path.join(REPO, 'try', 'vendor'));
  return out;
}

/** The Prism frame as pages.yml publishes it at /messenger/frame/: frame/publish.mjs run on the locked files client/prism-frame.lock lists, for the host it names, with the terser package-lock.json pins
 *  (installed once by npm ci in <OS temp>/holo-messenger-frame, never in the repository). Kept by the frame's SHA-256 */
function terserDir() { const tools = path.join(os.tmpdir(), 'holo-messenger-frame', 'tools'); fs.mkdirSync(tools, { recursive: true });
  if (!fs.existsSync(path.join(tools, 'node_modules', 'terser'))) { for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(REPO, f), path.join(tools, f)); execSync('npm ci --ignore-scripts --no-audit --no-fund', { cwd: tools, stdio: 'ignore' }); }
  return tools; }
async function frameSite() {
  const lock = JSON.parse(fs.readFileSync(path.join(REPO, 'client', 'prism-frame.lock'), 'utf8')), base = path.join(os.tmpdir(), 'holo-messenger-frame'), out = path.join(base, lock.published);
  if (fs.existsSync(path.join(out, 'current.json'))) return { dir: out, lock };
  const tools = terserDir(), src = path.join(tools, 'src');
  fs.rmSync(src, { recursive: true, force: true });
  for (const f of [...lock.files.map(f => f.path), ...fs.readdirSync(path.join(REPO, 'frame', 'backdrops')).map(f => 'frame/backdrops/' + f)]) { fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true }); fs.copyFileSync(path.join(REPO, f), path.join(src, f)); }
  execSync(`node "${path.join(src, 'frame', 'publish.mjs')}" "${out}" test`, { env: { ...process.env, PRISM_FRAME_HOST: lock.host }, stdio: 'ignore' });
  return { dir: out, lock };
}

/** engine: 'pinned' (the page's pin, downloaded and checked), a folder, or null for the published files. realNtfy: the real ntfy.sh, not the local subset */
exports.start = async ({ engine = process.env.HM_ENGINE || 'pinned', realNtfy = false, camera = false } = {}) => {   // the page always runs the Prism frame
  const FR = await frameSite(), cache = await site(), FE = await import(require('url').pathToFileURL(path.join(__dirname, '..', 'fetch-engine.mjs')).href);
  const engineDir = engine === 'pinned' ? await FE.fetchEngine((await FE.pinned()).version) : engine;
  const man = process.env.HM_REPIN && engine !== 'pinned' && JSON.parse(fs.readFileSync(path.join(engineDir, 'manifest.json'), 'utf8')), REPIN = man && `const ENGV = { version: "${man.version}", commit: "${man.commit}"`;   // HM_REPIN=1 with HM_ENGINE: the page is served pinned to that folder's engine (one not published yet, such as uor-comms #71's calls); the file is not changed, and an older page a suite serves (setPage) keeps its own pin
  const PG = await import(require('url').pathToFileURL(path.join(REPO, 'bootstrap', 'page.mjs')).href), own = String(fs.readFileSync(OWN));   // the page as pages.yml publishes it (bootstrap/page.mjs), so the suites run the bytes that ship; an older page a suite serves (setPage) is served as it was
  const SERVED = Buffer.from(await PG.servedPage(REPIN ? own.replace(/const ENGV = \{ version: "[0-9a-f]{64}", commit: "[0-9a-f]{40}"/, REPIN) : own, require(path.join(terserDir(), 'node_modules', 'terser')).minify));
  const streams = new Map(), blocked = new Set(), held = new Map(), sockets = new Map(); let posts = 0;   // held and sockets: the frame's relay, ntfy's GET <topic>/json?poll=1 and wss <topic>/ws, so a Prism id's devices meet
  const srv = http.createServer(async (q, s) => {
    const [p0, qs] = q.url.split('?'), p = decodeURIComponent(p0), who = new URLSearchParams(qs || '').get('who') || '', nt = p.match(/^\/ntfy\/([A-Za-z0-9_,-]{1,4000})(\/sse|\/json)?$/);
    if (nt && q.method === 'POST') { let body = ''; for await (const c of q) body += c; posts++;
      const ev = JSON.stringify({ id: String(Date.now()), time: 0, event: 'message', topic: nt[1], message: body });
      for (const r of streams.get(nt[1]) || []) if (!blocked.has(who + '|' + r.who)) r.write(`data: ${ev}\n\n`);
      const h = held.get(nt[1]) || []; h.push(ev); if (h.length > 200) h.shift(); held.set(nt[1], h); for (const ws of sockets.get(nt[1]) || []) ws.send(ev);
      return s.writeHead(200, { 'content-type': 'application/json' }).end('{}'); }
    if (nt && nt[2] === '/json') return s.writeHead(200, { 'content-type': 'application/x-ndjson', 'access-control-allow-origin': '*' }).end((held.get(nt[1]) || []).join('\n'));
    if (nt && nt[2]) { s.who = who; s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' }); s.write(`data: ${JSON.stringify({ event: 'open', topic: nt[1] })}\n\n`);
      for (const t of nt[1].split(',')) { const set = streams.get(t) || new Set(); set.add(s); streams.set(t, set); q.on('close', () => set.delete(s)); } return; }
    const emo = path.join(REPO, 'client', 'emoji'), fr = FR ? FR.dir : emo, f = p === '/messenger/' || p === '/messenger/index.html' ? PAGE : p.startsWith('/messenger/emoji/') ? path.join(emo, p.slice(17)) : FR && p.startsWith('/messenger/frame/') ? path.join(fr, p.slice(17)) : path.join(cache, p);   // the emoji graphics and the Prism frame are served beside the page, as pages.yml publishes them
    if (f !== PAGE && !path.resolve(f).startsWith(path.resolve(f.startsWith(emo) ? emo : f.startsWith(fr) ? fr : cache))) { s.writeHead(403); return s.end(); }
    fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end('nf'); } if (f === OWN) b = SERVED; s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); }); });
  await new Promise(f => srv.listen(0, '127.0.0.1', f));
  const ORIGIN = `http://127.0.0.1:${srv.address().port}`, URL = ORIGIN + '/messenger/', browser = await playwright().chromium.launch(camera ? { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } : {}); let seq = 0;   // camera: a made-up camera and microphone, allowed without a prompt, for the camera checks of media.cjs alone
  // A phone says so in its user agent, as the page reads it (touch, above Composer.enterWith); touch and a small screen alone are a touch-screen computer.
  const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
  const open = async (o = {}) => {
    const P = {}; P.engineDir = o.engine || engineDir;   // useEngine(dir) points this browser at another engine copy, as an upgrade does
    const ctx = await browser.newContext({ viewport: { width: o.w || 1280, height: o.h || 860 }, colorScheme: o.scheme || 'light', hasTouch: !!o.touch, isMobile: !!o.touch, ...(o.touch ? { userAgent: PHONE } : {}) });
    if (P.engineDir) await ctx.route('https://uor-foundation.github.io/uor-comms/engine/**', route => { const n = route.request().url().split('/engine/')[1].split('/').slice(1).join('/'); let b; try { b = fs.readFileSync(path.join(P.engineDir, n)); } catch (e) { return route.fulfill({ status: 404, body: 'nf' }); }
      if (o.tamper === n) { b = Buffer.from(b); b[n === 'manifest.json' ? b.indexOf('"commit"') + 2 : 200] ^= 1; }   // one byte flipped: the loader must refuse it. n is the path in the version folder, vendor/noble/... included
      route.fulfill({ status: 200, body: b, headers: { 'access-control-allow-origin': '*', 'content-type': n.endsWith('.json') ? 'application/json' : 'application/octet-stream' } }); });
    if (FR) await ctx.route(FR.lock.host + '**', route => { const f = path.join(FR.dir, route.request().url().slice(FR.lock.host.length).split('?')[0]); if (!path.resolve(f).startsWith(path.resolve(FR.dir)) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });   // the frame's own host, as published
      route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*', 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
    if (!realNtfy) await ctx.routeWebSocket(/^wss:\/\/ntfy\.sh\//, ws => { const t = new globalThis.URL(ws.url()).pathname.split('/')[1], set = sockets.get(t) || new Set(); set.add(ws); sockets.set(t, set); ws.onClose(() => set.delete(ws)); });   // the frame's relay socket hears what the local ntfy subset is sent
    if (!realNtfy) await ctx.addInitScript(([base, who]) => { const F = window.fetch, to = u => String(u).startsWith('https://ntfy.sh/') ? base + String(u).slice(16) + (String(u).includes('?') ? '&' : '?') + 'who=' + who : u;
      window.fetch = (u, x) => F(to(u), x); const ES = window.EventSource; window.EventSource = class extends ES { constructor(u, x) { super(to(u), x); } }; }, [ORIGIN + '/ntfy/', o.label || '']);
    await ctx.addInitScript(offer => { try { const s = JSON.parse(localStorage.getItem('hm-set') || '{}'); if (!('promptOff' in s)) { s.promptOff = true; s.passAsked = !offer; localStorage.setItem('hm-set', JSON.stringify(s)); } } catch (e) {} }, !!o.offer);   // no notification or pass-on offer unless a test asks for it
    if (o.ringFor) await ctx.addInitScript(ms => { window.HM_RINGFOR = ms; }, o.ringFor);   // a call unanswered ends after this many ms (the engine's ringFor) instead of 45 s, so calls.cjs waits seconds; the page never sets it
    if (!o.q) await ctx.addInitScript(() => { try { if (!localStorage.getItem('hm-q')) localStorage.setItem('hm-q', '{"off":1}'); } catch (e) {} });   // Q's chat only where a suite asks for it (q.cjs): the others test the page as a person's chats alone
    const page = await ctx.newPage(), errors = [];
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text().slice(0, 300)); });
    page.on('pageerror', e => errors.push('pageerror ' + String(e.message).slice(0, 300) + ' at ' + String(e.stack || '').split('\n').slice(1, 4).map(l => l.trim()).join(' < ').slice(0, 400)));   // the message and where it was thrown
    const E = (f, a) => page.evaluate(f, a);
    const nox = () => E(() => { const bad = [], de = document.documentElement; if (de.scrollWidth > de.clientWidth + 1) bad.push('html ' + de.scrollWidth + '>' + de.clientWidth);   // nothing wider than the screen
      for (const el of document.querySelectorAll('body *')) { if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; if (el.closest('svg,[hidden],#flt,.tabs')) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
        if (r.right > innerWidth + 1 || r.left < -1) bad.push('off ' + el.tagName + '#' + el.id + '.' + String(el.className).slice(0, 30)); } return [...new Set(bad)].slice(0, 12); });
    Object.assign(P, { ctx, page, errors, E, nox, useEngine: d => { P.engineDir = d; } });
    P.onboard = async (name = o.name || 'P' + (++seq)) => {   // the first run as a person does it: welcome, Create my Prism ID, a name, the notice
      await page.click('#onb [data-o="create"]'); await page.waitForSelector('#onb #nm', { timeout: 60000 }); await page.fill('#nm', name); await page.keyboard.press('Enter');
      await page.waitForSelector('#onb [data-o="ok"]', { timeout: 20000 }); await page.click('#onb [data-o="ok"]'); await page.waitForFunction(() => EN.ready === 1 && !document.querySelector('#onb'), null, { timeout: 60000 }); };
    if (o.hash !== null) { await page.goto(URL + (o.hash || '')); if (!o.fresh) { await page.waitForSelector('#onb [data-o="create"]', { timeout: 20000 }); await P.onboard(); } }
    return P; };
  return { open, URL, ORIGIN, engineDir, frame: FR, setPage: f => { PAGE = f || OWN; }, posts: () => posts, block: (a, b) => { blocked.add(a + '|' + b); blocked.add(b + '|' + a); }, unblock: () => blocked.clear(),
    stop: async () => { await browser.close(); for (const set of streams.values()) for (const r of set) r.end(); srv.close(); } };
};
exports.sleep = sleep;
