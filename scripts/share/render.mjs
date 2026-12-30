/* Suu — paylaşım resimlerini Chrome ile çizer. Ek paket gerekmez (Node 22+ ve Chrome yeter;
   GitHub'ın ubuntu makinesinde ikisi de kurulu gelir).
   Girdi (stdin): [{ out: "assets/og/blog/x.jpg", thumb: "….webp" (varsa), ...card.js tarifi }] */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../..');
const jobs = JSON.parse(readFileSync(0, 'utf8'));
const chrome = [process.env.CHROME_BIN, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
if (!chrome) { console.error('Chrome bulunamadı (CHROME_BIN ile yolu ver).'); process.exit(2); }

const profile = mkdtempSync(join(tmpdir(), 'suu-share-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const browserWs = await new Promise((ok, no) => {
  let s = ''; const t = setTimeout(() => no(new Error('Chrome 30 sn içinde açılmadı')), 30000);
  proc.stderr.on('data', d => { s += d; const m = s.match(/DevTools listening on (ws:\S+)/); if (m) { clearTimeout(t); ok(m[1]); } });
  proc.on('exit', c => no(new Error(`Chrome kapandı (${c})\n${s.slice(-600)}`)));
});

function connect(url) {
  return new Promise((ok, no) => {
    const ws = new WebSocket(url), wait = new Map(); let id = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); const w = wait.get(m.id); if (!w) return; wait.delete(m.id); clearTimeout(w.t); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); };
    ws.onerror = () => no(new Error('Chrome bağlantısı kurulamadı'));
    ws.onopen = () => ok((method, params = {}, sessionId) => new Promise((ok, no) => {
      const n = ++id; wait.set(n, { ok, no, t: setTimeout(() => { wait.delete(n); no(new Error(method + ' yanıt vermedi')); }, 10000) }); ws.send(JSON.stringify({ id: n, method, params, sessionId }));
    }));
  });
}

let failed = 0;
try {
  const send = await connect(browserWs), queue = jobs.slice();
  const worker = async () => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const cdp = (m, p) => send(m, p, sessionId);
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    await cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
    await cdp('Page.navigate', { url: pathToFileURL(join(HERE, 'card.html')).href });
    const js = async x => { const r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; !(await js("document.readyState==='complete' && typeof window.card==='function'")); i++) { if (i > 100) throw new Error('kart sayfası açılmadı'); await new Promise(r => setTimeout(r, 50)); }
    for (let j; (j = queue.shift());) {
      try {
        await js(`window.card(${JSON.stringify(j)})`);
        const shot = async (path, opt) => {
          const { data } = await cdp('Page.captureScreenshot', opt), out = resolve(ROOT, path);
          mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, Buffer.from(data, 'base64'));
        };
        if (j.thumb) await shot(j.thumb, { format: 'webp', quality: 82, clip: { x: 0, y: 0, width: 1200, height: 630, scale: .5 } });
        await shot(j.out, j.out.endsWith('.png') ? { format: 'png' } : { format: 'jpeg', quality: 88 });
      } catch (e) {
        if (!j.again) { queue.push({ ...j, again: true }); continue; }   // bir kez daha dene
        failed++; console.error(`✗ ${j.out}: ${e.message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, worker));
} catch (e) { failed = failed || 1; console.error(e.message); }
proc.removeAllListeners('exit'); const gone = new Promise(r => proc.once('exit', r)); proc.kill(); await gone;
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(`${jobs.length - failed}/${jobs.length} resim çizildi`);
process.exit(failed ? 1 : 0);
