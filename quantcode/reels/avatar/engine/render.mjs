// Rendert scene.html frame-genau ueber ein eigenes Headless-Chrome (separates Wegwerf-Profil).
//   node render.mjs <workdir> stills 0.1,5,12     -> still_*.jpg
//   node render.mjs <workdir> video               -> video_noaudio.mp4
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [work, mode, arg] = process.argv.slice(2);
const profile = path.join(work, 'headless-profile');
fs.rmSync(profile, { recursive: true, force: true });
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
if (!CHROME) throw new Error('Kein Chrome/Edge/Chromium gefunden (CHROME_PATH setzen)');
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--hide-scrollbars', '--window-size=1080,1920',
  pathToFileURL(path.join(work, 'scene.html')).href,
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let port;
for (let i = 0; i < 150 && !port; i++) {
  try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); }
}
let target;
for (let i = 0; i < 100 && !target; i++) {
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  target = list.find((t) => t.type === 'page' && t.url.includes('scene.html'));
  if (!target) await sleep(100);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => {
  const m = await send('Runtime.evaluate', { expression, returnByValue: true });
  if (m.result.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails.exception?.description || m.result.exceptionDetails));
  return m.result.result.value;
};
const frame = async (t) => Buffer.from((await evaluate(`render(${t}); document.getElementById('c').toDataURL('image/jpeg',0.94)`)).split(',')[1], 'base64');

try {
  for (let i = 0; i < 100; i++) { if (await evaluate("typeof DATA!=='undefined' && typeof init==='function' && typeof CHARS!=='undefined'")) break; await sleep(100); }
  const dur = await evaluate('init()');
  if (mode === 'stills') {
    for (const [n, t] of arg.split(',').entries()) fs.writeFileSync(path.join(work, `still_${String(n).padStart(2, '0')}.jpg`), await frame(Number(t)));
    console.log('stills ok', dur);
  } else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', path.join(work, 'video_noaudio.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round(dur * 30);
    for (let i = 0; i < n; i++) {
      const buf = await frame(i / 30);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 300 === 0) console.log(`frame ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('video ok', n);
  }
} finally {
  ws.close();
  chrome.kill();
}
process.exit(0);
