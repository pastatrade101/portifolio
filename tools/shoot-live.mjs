#!/usr/bin/env node
// Screenshots of live public pages for the portfolio case studies.
// node tools/shoot-live.mjs tools/shots.json raw-shots
// Each job: { name, url, w, h, dpr, mobile, full, maxH, tallH, scrollY, selector, clickText, wait, reduced, run }
// clickText: press the first button or link with exactly this text before the shot (a tab, a section)
// transparent: no page background (alpha PNG); clip: a selector, the shot is that element's box (mockups)
// tallH: the page from its top, tallH CSS px tall, at the w x h viewport (100vh heroes keep the viewport's height)
// Cookie banners are removed from the DOM before the shot (nothing is accepted or declined).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const outDir = process.argv[3] || 'raw-shots';
const only = process.argv[4] ? new RegExp(process.argv[4]) : null;
fs.mkdirSync(outDir, { recursive: true });

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-shoot-'));
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  '--no-default-browser-check', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`,
  'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(p) {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}${p}`); return await r.json(); } catch { await sleep(250); }
  }
  throw new Error('chrome did not start');
}

const targets = await json('/json/list');
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map();
const listeners = new Set();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else for (const l of listeners) l(m);
});
function send(method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res, rej) => pending.set(id, (m) => (m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result))));
}
function waitEvent(name, ms) {
  return new Promise((res) => {
    const t = setTimeout(() => { listeners.delete(fn); res(false); }, ms);
    const fn = (m) => { if (m.method === name) { clearTimeout(t); listeners.delete(fn); res(true); } };
    listeners.add(fn);
  });
}
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;

const CLEAN = `(() => {
  const re = /cookie|analytics|help shape|we use cookies|privacy policy/i;
  let removed = 0;
  const fixedish = (el) => { const p = getComputedStyle(el).position; return p === 'fixed' || p === 'sticky'; };
  for (const el of [...document.querySelectorAll('body *')]) {
    if (!el.isConnected || !fixedish(el)) continue;
    const t = (el.innerText || '').trim();
    if (re.test(t) && t.length < 900) { el.remove(); removed++; continue; }
    const r = el.getBoundingClientRect();
    if (r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9 && t.length < 5) { el.remove(); removed++; }
  }
  for (const d of document.querySelectorAll('dialog[open]')) { if (re.test(d.innerText || '')) { d.remove(); removed++; } }
  for (const el of [document.documentElement, document.body]) { el.style.overflow = ''; el.style.position = ''; }
  document.body.classList.forEach((c) => { if (/modal|lock|no-scroll|overflow/i.test(c)) document.body.classList.remove(c); });
  return removed;
})()`;

await send('Page.enable');
await send('Runtime.enable');
for (const j of jobs) {
  if (only && !only.test(j.name)) continue;
  const w = j.w || 1440, h = j.h || 900, dpr = j.dpr || 2, mobile = !!j.mobile;
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await send('Emulation.setUserAgentOverride', {
    userAgent: mobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
      : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
  // reduced: pages that fade sections in on scroll (and out again off screen) show them at once
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: j.reduced ? 'reduce' : 'no-preference' }] });
  await send('Emulation.setDefaultBackgroundColorOverride', j.transparent ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
  const loaded = waitEvent('Page.loadEventFired', 40000);
  // __ROOT__ in a url is this folder (file:// mockup pages, run from the project root)
  await send('Page.navigate', { url: j.url.replace('__ROOT__', process.cwd()) });
  await loaded;
  await sleep(j.wait || 4000);
  let removed = await evaluate(CLEAN);
  // walk the page so lazy pictures load, then come back
  await evaluate(`(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 180)); } scrollTo(0, 0); })()`);
  await sleep(1200);
  removed += await evaluate(CLEAN);
  if (j.clickText) {
    const hit = await evaluate(`(() => { const el = [...document.querySelectorAll('button, a')].find((e) => e.textContent.trim() === ${JSON.stringify(j.clickText)}); if (el) el.click(); return !!el; })()`);
    if (!hit) console.warn(j.name, 'nothing to click:', j.clickText);
    await sleep(800);
  }
  if (j.selector) {
    const y = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(j.selector)}); if (!el) return null; const r = el.getBoundingClientRect(); return Math.max(0, r.top + scrollY - ${j.offset || 0}); })()`);
    if (y == null) console.warn(j.name, 'selector not found', j.selector);
    else await evaluate(`scrollTo(0, ${y})`);
  } else if (j.scrollY) await evaluate(`scrollTo(0, ${j.scrollY})`);
  // run: page script before the shot (SmartClass: its YouTube film shows as its own poster, since headless
  // Chrome cannot play it and leaves a black box)
  if (j.run) { await evaluate(j.run); await sleep(1500); }
  await sleep(1500);
  removed += await evaluate(CLEAN);
  let shot;
  if (j.clip) {
    const r = await evaluate(`(() => { const b = document.querySelector(${JSON.stringify(j.clip)}).getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; })()`);
    shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...r, scale: 1 } });
  } else if (j.tallH) {
    // fromScroll: the tall shot starts where the selector or scrollY left the page, not at its top
    const y0 = j.fromScroll ? await evaluate('scrollY') : 0;
    shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: y0, width: w, height: j.tallH, scale: 1 } });
  } else if (j.full) {
    const H = Math.min(await evaluate('document.documentElement.scrollHeight'), j.maxH || 12000);
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: H, deviceScaleFactor: dpr, mobile });
    await sleep(1500);
    await evaluate(CLEAN);
    shot = await send('Page.captureScreenshot', { format: 'png' });
  } else {
    shot = await send('Page.captureScreenshot', { format: 'png' });
  }
  const file = path.join(outDir, `${j.name}.png`);
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  console.log(`${j.name}  ${w}x${h}@${dpr}${j.full ? ' full' : ''}  banners removed: ${removed}`);
}
ws.close();
chrome.kill('SIGTERM');
await sleep(500);
fs.rmSync(prof, { recursive: true, force: true });
