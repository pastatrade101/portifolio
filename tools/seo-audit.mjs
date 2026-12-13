// SEO audit for the built site: run after `node tools/build.mjs`.
//   node tools/seo-audit.mjs [folder=site] [--links]
// Per page: title (60 at most), description (70-160), canonical, one h1, images without alt,
// JSON-LD that parses, breadcrumbs; then duplicates, the internal link graph (links from the page body,
// leaving out the nav and footer), broken internal links and pages missing from the sitemap.
// Exits non-zero on any issue, so it can guard a deploy.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'site');
const showLinks = process.argv.includes('--links');
const SITE = 'https://pastatrade101.com';
const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    if (f.startsWith('.') || f === 'media' || f === 'assets') continue;
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push(p);
  }
})(dir);

const urlOf = (file) => '/' + path.relative(dir, path.dirname(file)).split(path.sep).filter(Boolean).map((s) => s + '/').join('');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const issues = [];
const info = new Map();
const bodyLinks = new Map();
const allLinks = new Map();

for (const file of pages) {
  const url = urlOf(file);
  const html = fs.readFileSync(file, 'utf8');
  const bad = (m) => issues.push(`${url}: ${m}`);
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
  const h1 = (html.match(/<h1\b/g) || []).length;
  const noAlt = (html.match(/<img\b(?![^>]*\balt=)[^>]*>/g) || []).length;
  const lds = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const types = [];
  for (const raw of lds) { try { const o = JSON.parse(raw); const g = o['@graph'] || [o]; for (const n of g) types.push([].concat(n['@type']).join('+')); } catch { bad('JSON-LD does not parse'); } }
  if (!title) bad('no title'); else if (title.length > 60) bad(`title ${title.length} chars: "${title}"`);
  if (!desc) bad('no description'); else if (desc.length < 70 || desc.length > 160) bad(`description ${desc.length} chars`);
  if (canon !== SITE + url) bad(`canonical ${canon || 'missing'}`);
  if (h1 !== 1) bad(`${h1} h1`);
  if (noAlt) bad(`${noAlt} img without alt`);
  if (/noindex/.test(html)) bad('noindex');
  if (url !== '/' && !types.includes('BreadcrumbList')) bad('no BreadcrumbList');
  if (url !== '/' && !/class="crumbs"/.test(html)) bad('no visible breadcrumbs');
  const main = html.replace(/<header\b[\s\S]*?<\/header>/, '').replace(/<footer\b[\s\S]*?<\/footer>/, '');
  const links = (h) => [...h.matchAll(/<a\b[^>]*\bhref="([^"#]*)(#[^"]*)?"[^>]*>/g)].map((m) => m[1]).filter((h) => h && !/^(https?:|mailto:|tel:|\/\/)/.test(h))
    .map((h) => path.posix.normalize(path.posix.join(url, h)).replace(/index\.html$/, '')).map((h) => (h.endsWith('/') || /\.[a-z0-9]+$/i.test(h) ? h : h + '/'));
  bodyLinks.set(url, [...new Set(links(main))].filter((h) => h !== url));
  allLinks.set(url, [...new Set(links(html))]);
  info.set(url, { title, desc, types, words: main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length });
}

const urls = [...info.keys()].sort();
const dup = (k) => { const m = new Map(); for (const u of urls) { const v = info.get(u)[k]; m.set(v, [...(m.get(v) || []), u]); } for (const [v, us] of m) if (v && us.length > 1) issues.push(`duplicate ${k}: ${us.join(', ')}`); };
dup('title'); dup('desc');
for (const [u, ls] of allLinks) for (const l of ls) if (!/\.[a-z0-9]+$/i.test(l) && !info.has(l)) issues.push(`${u}: broken link ${l}`);
const sitemap = fs.existsSync(path.join(dir, 'sitemap.xml')) ? fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8') : '';
for (const u of urls) if (!sitemap.includes(`<loc>${SITE}${u}</loc>`)) issues.push(`${u}: not in sitemap.xml`);
for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt']) if (!fs.existsSync(path.join(dir, f))) issues.push(`missing /${f}`);

const inbound = new Map(urls.map((u) => [u, 0]));
for (const [u, ls] of bodyLinks) for (const l of ls) if (inbound.has(l) && l !== u) inbound.set(l, inbound.get(l) + 1);
console.log('page'.padEnd(30), 'body-out', 'body-in', 'words', 'json-ld');
for (const u of urls) console.log(u.padEnd(30), String(bodyLinks.get(u).filter((l) => info.has(l)).length).padStart(8), String(inbound.get(u)).padStart(7), String(info.get(u).words).padStart(5), info.get(u).types.join(', '));
if (showLinks) for (const u of urls) console.log(`\n${u}\n  -> ${bodyLinks.get(u).filter((l) => info.has(l)).join(' ')}`);
console.log(`\n${urls.length} pages, ${issues.length} issues`);
for (const i of issues) console.log('  ' + i);
process.exitCode = issues.length ? 1 : 0;
