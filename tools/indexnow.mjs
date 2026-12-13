// Tell Bing (and the other IndexNow engines: Yandex, Seznam, Naver) which pages changed, after an upload.
//   node tools/indexnow.mjs            every URL in site/sitemap.xml
//   node tools/indexnow.mjs /about/    only the paths given
// The key is the name of the one 32-character .txt file in site/ (it must be live at the site root first).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://pastatrade101.com';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const keyFile = fs.readdirSync(root).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('no IndexNow key file in site/');
const key = keyFile.slice(0, -4);
const args = process.argv.slice(2);
const urlList = args.length
  ? args.map((p) => SITE + (p.startsWith('/') ? p : `/${p}`))
  : [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const live = await fetch(`${SITE}/${keyFile}`).then((r) => (r.ok ? r.text() : ''));
if (live.trim() !== key) throw new Error(`${SITE}/${keyFile} is not live yet: upload the site first`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok) { console.log(await res.text()); process.exitCode = 1; }
