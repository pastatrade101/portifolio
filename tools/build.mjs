// Writes every page of the portfolio into site/ from tools/content.mjs.
// node tools/build.mjs
// Deal (design-taste-frontend, 3 Dec 2026): kind service; hero film (home), split (inner pages);
// palette cobalt-on-sand; type Newsreader / Hanken Grotesk; nav-centre; close-type; footer-columns
// Restyle (4 Dec 2026, the user's call after Dribbble portfolio references): Hanken Grotesk display with Newsreader
// italic for one emphasis word, the logo's orange as the accent, soft radius, pill buttons with an orange disc,
// a pill nav, a portrait-led hero (the suit portrait) on home and a word-highlight statement for #about.
// (footer-visit re-dealt: no street address to show); rhythm dark-band; buttons arrow; mark arc;
// moments photo-chapters (home) and picture-develops (home and every inner page).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { person, projects, toolNames } from './content.mjs';
import { PRICE, prices, faq, services, industryPage, related } from './services.mjs';

// client reviews (#reviews on the home page): written through each client's own link (/review/<code>) and
// published from the SEO Check admin (seo.pastatrade101.com/admin/reviews). Baked in here so the page carries
// them without JavaScript; assets/reviews.js refreshes them in the browser. REVIEWS_URL= (empty) skips the fetch.
const REVIEWS_URL = process.env.REVIEWS_URL ?? 'https://seo.pastatrade101.com/api/reviews';
async function loadReviews() {
  const none = { items: [], count: 0, average: null };
  if (!REVIEWS_URL) return none;
  try {
    const res = await fetch(REVIEWS_URL, { signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    console.log(`reviews: ${data.count} published`);
    return data;
  } catch (e) {
    console.warn(`reviews: not loaded (${e.message}); the section starts hidden and the browser fills it`);
    return none;
  }
}
const reviews = await loadReviews();
// the browser's own module draws the cards here too, so the baked list and the live one match; read as a module
// from its source (a plain .js file outside a "type": "module" package makes Node warn)
const { cardHtml, summaryHtml } = await import(`data:text/javascript;base64,${fs.readFileSync(new URL('../site/assets/reviews.js', import.meta.url)).toString('base64')}`);

// graphics & motion design (#graphics on the home page): the work uploaded in the SEO Check admin
// (seo.pastatrade101.com/admin/whatsapp/work), the same files the WhatsApp assistant sends. Baked in like the reviews;
// assets/graphics.js refreshes it in the browser from the same public list. WORK_URL= (empty) skips the fetch.
const WORK_LIVE = 'https://seo.pastatrade101.com/api/work';
const WORK_URL = process.env.WORK_URL ?? WORK_LIVE;
async function loadWork() {
  const none = { groups: [], items: [], count: 0 };
  if (!WORK_URL) return none;
  try {
    const res = await fetch(WORK_URL, { signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    console.log(`graphics: ${data.count} shown`);
    return data;
  } catch (e) {
    console.warn(`graphics: not loaded (${e.message}); the section starts hidden and the browser fills it`);
    return none;
  }
}
// the latest Shorts and videos of the owner's YouTube channel, for the Motion & video tab (the portal reads the
// channel's public feeds). YT_URL= (empty) skips the fetch.
const YT_LIVE = 'https://seo.pastatrade101.com/api/youtube';
const YT_URL = process.env.YT_URL ?? YT_LIVE;
const YT_CHANNEL = 'https://www.youtube.com/@pastatrade101';
async function loadYoutube() {
  if (!YT_URL) return null;
  try {
    const res = await fetch(YT_URL, { signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    console.log(`graphics: ${data.shorts.length} Shorts and ${data.videos.length} videos from YouTube`);
    return data;
  } catch (e) {
    console.warn(`graphics: YouTube not loaded (${e.message}); the browser fills it`);
    return null;
  }
}
const { tabsHtml, listHtml, sigOf, merge } = await import(`data:text/javascript;base64,${fs.readFileSync(new URL('../site/assets/graphics.js', import.meta.url)).toString('base64')}`);

// the uploaded work and the channel's videos, as the page shows them
const work = merge(await loadWork(), await loadYoutube());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const YEAR = 2026;
const MAIN = 'Request a quote';
// the portfolio is the main site; the Pastatrade101 app moves to app.pastatrade101.com (DEPLOY.md)
const SITE = 'https://pastatrade101.com';
// a file's URL with a short hash of its content, so a browser never keeps an old reel or poster after an update
const busted = (rel) => `${rel}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(root, rel))).digest('hex').slice(0, 8)}`;
// the section entrances (tools/reveal.js, the owner's ask on 13 Dec 2026) ship as assets/reveal.js
fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'reveal.js'), path.join(root, 'assets/reveal.js'));
// the floating WhatsApp button's script (tools/wa-float.js, the owner's ask on 16 Dec 2026) ships as assets/wa-float.js
fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'wa-float.js'), path.join(root, 'assets/wa-float.js'));
// a fact whose value is a count (never a price, a year or a date) ticks up with the kit's [data-m-count]
const countable = (k, v) => /^(Up to )?\d/.test(v) && !/price|year|since|store/i.test(k) && !/^(19|20)\d\d\b/.test(v);
const factDd = (k, v) => `<dd${countable(k, v) ? ' data-m-count' : ''}>${esc(v)}</dd>`;

const ICON = {
  'svelte-kit': { w: 33, h: 40, cls: '', file: 'svelte' }, typescript: { w: 40, h: 40, cls: '' }, tailwindcss: { w: 40, h: 24, cls: 'ic-land' },
  nodejs: { w: 35, h: 40, cls: '' }, express: { w: 40, h: 12, cls: 'ic-wide ic-ink' }, fastify: { w: 40, h: 26, cls: 'ic-land ic-ink' },
  postgres: { w: 39, h: 40, cls: '' }, supabase: { w: 39, h: 40, cls: '' }, docker: { w: 40, h: 29, cls: 'ic-land' },
  cloudflare: { w: 40, h: 18, cls: 'ic-wide' }, claude: { w: 40, h: 40, cls: '' }, photoshop: { w: 40, h: 39, cls: '' },
  'after-effects': { w: 40, h: 39, cls: '' }, flutter: { w: 33, h: 40, cls: '' }, python: { w: 40, h: 40, cls: '' },
  premiere: { w: 40, h: 39, cls: '' }, indesign: { w: 40, h: 39, cls: '' }, github: { w: 40, h: 39, cls: 'ic-ink' }, caddy: { w: 40, h: 40, cls: '' },
  rust: { w: 40, h: 40, cls: 'ic-ink' }, laravel: { w: 39, h: 40, cls: '' }, react: { w: 40, h: 36, cls: '' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// a link to a client's live site: its own address, in a new tab, with the out arrow
const OUT = '<svg class="out" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5h5.5V8M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const liveLink = (x, cls = 'link link--out') => `<a class="${cls}" href="${x.url}" target="_blank" rel="noopener" aria-label="${esc(x.host)} (opens in a new tab)">${esc(x.host)}${OUT}</a>`;
const arrow = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
// every screenshot shows its page's full width from the top, so only a page's foot is ever cut.
// A 16:10 frame takes the plain capture (1600x1000); a frame up to 4:5 (a chapter stage, a develop)
// the -tall one (1600x2000); a hero picture, as tall as the hero on any screen, the -hero one (1280x2560)
// a work tile, as tall as its screen leaves, the -tile one (820x1640)
const shot = (p, src, kind) => `${p}media/shots/${src}${kind === 'hero' ? '-hero' : kind === 'tile' ? '-tile' : kind ? '-tall' : ''}.jpg`;

// two phone screenshots per case study (390x844 captures of the live pages, 600x1299)
const PHONES = {
  'seo-check': [['sc-home-m', 'SEO Check start page on a phone'], ['sc-report-m', 'SEO Check report on a phone']],
  goldfinch: [['gf-home-m', 'Goldfinch Adventures home page on a phone'], ['gf-plan-m', 'Goldfinch Adventures trip planner on a phone']],
  zuvoyra: [['zv-home-m', 'Zuvoyra home page on a phone'], ['zv-planner-m', 'Zuvoyra safari trip planner on a phone']],
  key2africa: [['k2a-home-m', 'Key2Africa Safaris home page on a phone'], ['k2a-plan-m', 'Key2Africa trip planner on a phone']],
  emnel: [['em-home-m', 'Emnel Adventures home page on a phone'], ['em-plan-m', 'Emnel quote planner on a phone']],
  kstar: [['ks-home-m', 'Kstar International home page on a phone'], ['ks-rap-m', 'KSTAR Rap Competition 2026 page on a phone']],
  smartclass: [['scl-home-m', 'SmartClass home page on a phone'], ['scl-register-m', 'SmartClass sign-up page on a phone']],
  zamunda: [['zm-home-m', 'Zamunda home page on a phone'], ['zm-safaris-m', 'Zamunda safari tours page on a phone']],
  pazuri: [['pz-home-m', 'Kilimanjaro Pazuri home page on a phone'], ['pz-room-m', 'Kilimanjaro Pazuri room page on a phone']],
};
const phones = (p, list) => `<div class="phones">${list.map(([src, alt]) => `<figure class="phone"><img src="${p}media/shots/${src}.jpg" alt="${esc(alt)}" width="600" height="1299" loading="lazy"></figure>`).join('')}</div>`;

// a phone app's screens (750x1630, rendered from the app's own gallery with example travellers), on its warm ground
const appShots = (p, list, eager = false) => list.map(([src, alt]) => `<figure class="app-shot"><img src="${p}media/shots/${src}.jpg" alt="${esc(alt)}" width="750" height="1630"${eager ? '' : ' loading="lazy"'}></figure>`).join('');
const APP_CSS = `
/* a phone app: its screens stand on the app's own warm ground, running past the panel's foot */
.app-stage { --app-ground: #ecd9cc; position: relative; display: flex; justify-content: center; gap: clamp(12px, 1.7vw, 24px); box-sizing: border-box; min-width: 0; overflow: hidden;
  align-items: flex-start; align-items: safe center; border-radius: 28px; background: var(--app-ground); padding: clamp(20px, 2.2vw, 32px) clamp(16px, 1.9vw, 28px); }
.app-shot { flex: 1 1 0; min-width: 0; margin: 0; aspect-ratio: 750 / 1630; box-sizing: border-box; border: 5px solid #1b1714; border-radius: clamp(20px, 2.3vw, 32px); overflow: hidden; background: #f6f4f0;
  box-shadow: 0 34px 60px -34px rgb(70 30 10 / .6); }
.app-shot > img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; }
`;

// a laptop and phone mockup: [name, width, height, alt], a see-through WebP in media/shots
function mockFig(p, [name, w, h, alt], cls, first) {
  return `<figure class="mock ${cls}"><img src="${p}${busted(`media/shots/${name}.webp`)}" alt="${esc(alt)}" width="${w}" height="${h}"${first ? ' fetchpriority="high"' : ' loading="lazy"'}></figure>`;
}

function chip(p, id, lg = true) {
  const ic = ICON[id];
  // a tool without an icon file: its name alone
  if (!ic) return `<span class="ic-chip ic-chip--text${lg ? ' ic-chip--lg' : ''}">${esc(toolNames[id])}</span>`;
  return `<span class="ic-chip${lg ? ' ic-chip--lg' : ''}"><img class="ic ${ic.cls}" src="${p}assets/icons/tools/${ic.file || id}.svg" alt="" width="${ic.w}" height="${ic.h}">${esc(toolNames[id])}</span>`;
}

// structured data: only what the page itself shows (schema.org JSON-LD)
const PERSON_ID = `${SITE}/#person`;
const personRef = { '@type': 'Person', '@id': PERSON_ID, name: person.name, url: `${SITE}/` };
const ld = (data) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;
// an answer's text for the FAQPage data: its sentences without the link that follows them
const plain = (html) => html.replace(/\s*<a\b[^>]*>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
// row and answer text is HTML with {p} for the path to the site root
const fill = (html, p) => html.replaceAll('{p}', p);

/* ------------------------------------------------------------------ search: titles, the entity graph, breadcrumbs, in-text links
   (the steps of zuvoyra/docs/seo-implementation-guide.md that fit a static site; check with `node tools/seo-audit.mjs site`) */
// Search shows about 60 characters of a title: a longer one drops its "· Pastory Joseph" or "by Pastory Joseph" ending
// in <title>. Social cards keep the full title.
const BRAND_END = new RegExp(` (?:·|by) ${person.name}$`);
const searchTitle = (t) => (t.length > 60 ? t.replace(BRAND_END, '') : t);
// A meta description of 160 characters at most: cut at a sentence end past 60% of the limit, else at a word, never
// mid-word, with an ellipsis. Social cards keep the full text.
function clampDescription(s, max = 160) {
  s = s.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = cut.lastIndexOf('. ');
  if (end > max * 0.6) return cut.slice(0, end + 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:\-–—]+$/, '')}…`;
}
const HOME_DESCRIPTION = `${person.name}, web designer and developer in Tanzania, based in Dodoma and Arusha: websites, web apps and automation for tour operators, hotels and businesses.`;
// The site and the person behind it, on every page: every page and piece of work points to these ids.
// Deliberately not a LocalBusiness: there is no office to visit. No ratings or reviews anywhere.
const CITIES = ['Dodoma', 'Arusha'];
const AREA_SERVED = [{ '@type': 'Country', name: 'Tanzania' }, ...CITIES.map((c) => ({ '@type': 'City', name: c }))];
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: person.name, inLanguage: 'en', publisher: { '@id': PERSON_ID } };
const PERSON = { '@type': 'Person', '@id': PERSON_ID, name: person.name, url: `${SITE}/`, image: `${SITE}/media/portrait.jpg`, description: HOME_DESCRIPTION,
  jobTitle: 'Website designer and developer', telephone: person.tel, knowsLanguage: ['en', 'sw'],
  // where I work: two cities, no street address and no office (clients meet online or at their own office)
  address: CITIES.map((c) => ({ '@type': 'PostalAddress', addressLocality: c, addressCountry: 'TZ' })),
  workLocation: CITIES.map((c) => ({ '@type': 'City', name: c, address: { '@type': 'PostalAddress', addressLocality: c, addressCountry: 'TZ' } })),
  areaServed: [...CITIES.map((c) => ({ '@type': 'City', name: c })), { '@type': 'Country', name: 'Tanzania' }],
  knowsAbout: ['Website design', 'Web development', 'Safari and tour operator websites', 'Hotel and villa websites', 'Web apps and dashboards', 'Business automation', 'Technical SEO'] };

// Breadcrumbs: Home, then the page's hub, then the page. A project sits under the service it shows (its first related link).
const CRUMB = { 'safari-website-design': 'Safari websites', 'hotel-website-design': 'Hotel websites', 'web-app-development': 'Web apps', 'business-automation': 'Business automation', 'website-redesign': 'Website redesign', industries: 'Industries' };
const serviceOf = (slug) => ((related[slug] || [])[0] || ['web-app-development/'])[0].split('#')[0];
const projectCrumbs = (x) => { const s = serviceOf(x.slug); return [[CRUMB[s.replace(/\/$/, '')], s], [x.name, `work/${x.slug}/`]]; };
const crumbsNav = (p, crumbs) => (crumbs.length ? `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${p || './'}">Home</a></li>${crumbs.map(([name, href], i) => (i === crumbs.length - 1
  ? `<li><span aria-current="page">${esc(name)}</span></li>` : `<li><a href="${p}${href}">${esc(name)}</a></li>`)).join('')}</ol></nav>` : '');
// a block waiting for its entrance (tools/reveal.js adds html.m-rv only when it will run them)
const REVEAL_CSS = `html.m-rv [data-rv]:not(.is-rv) { opacity: 0; }
@media print { html.m-rv [data-rv] { opacity: 1 !important; } }
/* a phone or a tablet: every section as tall as its words and pictures, no empty screen under a short
   list (the owner asked, 14 Dec 2026); the moments keep the heights they pin to */
@media (max-width: 1023px) {
  html main > :is(section, .section):not(.hero, .section--hero, [data-moment]), html footer.closing { min-height: 0; }
  html main > :is(section, .section) > .wrap > .fill { flex: 0 0 auto; }
}
@media (max-width: 639px) { :root { --padt: 80px; --padb: 40px; } }
/* the free SEO check breathes: a soft ring leaves its Free chip every few seconds */
@media (prefers-reduced-motion: no-preference) {
  .btn--seo > .btn__free { position: relative; animation: seo-breathe 3.2s cubic-bezier(.4, 0, .2, 1) infinite; }
  @keyframes seo-breathe {
    0% { box-shadow: 0 0 0 0 rgb(247 147 26 / .55); }
    60%, 100% { box-shadow: 0 0 0 10px rgb(247 147 26 / 0); }
  }
}`;
const CRUMBS_CSS = `
.crumbs { margin-bottom: var(--s-5); font-size: var(--t-small, 0.875rem); line-height: 1.4; color: var(--muted); }
.crumbs ol { display: flex; flex-wrap: wrap; gap: var(--s-1) var(--s-2); margin: 0; padding: 0; list-style: none; }
.crumbs li { display: flex; gap: var(--s-2); }
.crumbs li + li::before { content: "/"; color: var(--line-strong); }
.crumbs a { text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 3px; transition: color var(--dur) var(--ease), text-decoration-color var(--dur) var(--ease); }
.crumbs a:hover { color: var(--ink); text-decoration-color: currentColor; }
.crumbs [aria-current] { color: var(--ink); }
/* a name in the body text that opens its page (autolink, below) */
.text-link { text-decoration: underline; text-decoration-color: var(--line-strong); text-underline-offset: 3px; transition: text-decoration-color var(--dur) var(--ease); }
.text-link:hover { text-decoration-color: currentColor; }
/* no underlines anywhere (the user's rule, 15 Dec 2026): an arrow link reads by its arrow and weight, a name in a
   sentence by the accent colour, the bar's words by their pill. This switches off every line the kit draws:
   text-decoration, motion.css's drawn background line, and the nav's hover and current-page bars */
html :is(a, button, summary, .link, .text-link, .btn), html :is(a, button, summary, .link, .text-link, .btn):is(:hover, :focus-visible) { text-decoration: none !important; }
html :is(.link, .m-link, .text-link, .ly-link, p a:not(.btn), .footer ul a, .footer .link, .crumbs a),
html :is(.link, .m-link, .text-link, .ly-link, p a:not(.btn), .footer ul a, .footer .link, .crumbs a):is(:hover, :focus-visible) { background-image: none !important; }
html .credits > summary::after { text-decoration: none !important; }
main p a:is(.text-link, :not([class])), main .text-link { color: color-mix(in oklab, var(--accent) 82%, var(--ink)); font-weight: 500; transition: color var(--dur) var(--ease); }
main p a:is(.text-link, :not([class])):hover, main .text-link:hover { color: var(--accent); }
html .nav__link::before, html .nav__link[aria-current="page"]::after { display: none !important; }
@media (min-width: 1024px) { .nav--centre .nav__link:hover:not([aria-current="page"]) { background: color-mix(in oklab, var(--ink) 4%, var(--bg)); } }
.nav.is-open .nav__link[aria-current="page"] { color: var(--accent); }`;

// Names in the body text that open their page. Only the first mention of each target on a page is linked; a page never
// links to itself; names match whole words, longest first (never inside a domain such as app.pastatrade101.com).
// Never inside a link, a heading, the hero, a row's name, a button row, the facts or the footer. A paragraph or list
// item that already links a target keeps its own link and gets no second one, and a link in the body text claims its target.
const LINK_TARGETS = [
  ['work/goldfinch/', ['Goldfinch Adventures', 'Goldfinch']],
  ['work/zuvoyra/', ['Zuvoyra']],
  ['work/key2africa/', ['Key2Africa Safaris', 'Key2Africa']],
  ['work/emnel/', ['Emnel Adventures', 'Emnel']],
  ['work/zamunda/', ['Zamunda Tours &amp; Safaris', 'Zamunda']],
  ['work/pazuri/', ['Kilimanjaro Pazuri', 'Pazuri']],
  ['work/seo-check/', ['SEO Check']],
  ['work/makutano-sites/', ['Makutano Sites']],
  ['safari-website-design/#planners', ['trip planners', 'trip planner', 'quote planners', 'quote planner'], true],
  ['safari-website-design/', ['safari and tour operator websites', 'tour operator websites', 'tour operator website', 'safari company websites', 'safari company website', 'safari websites', 'safari website', 'tour company websites', 'tour company website'], true],
  ['hotel-website-design/', ['hotel, lodge and villa websites', 'hotel websites', 'hotel website', 'villa websites', 'villa website', 'lodge websites', 'lodge website'], true],
  ['web-app-development/', ['custom web apps', 'custom web app', 'web apps', 'web app'], true],
  ['website-redesign/', ['website redesign', 'moved over from Wix', 'moved from Wix', 'redesign'], true],
  ['business-automation/', ['business automation'], true],
];
const ALIASES = LINK_TARGETS.flatMap(([href, names, anyCase = false]) => names.map((name) => ({ href, name, anyCase }))).sort((a, b) => b.name.length - a.name.length);
const ALIAS_RE = new RegExp(`(?<![\\p{L}\\p{N}./@-])(${ALIASES.map((a) => a.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}]|\\.\\p{L})`, 'giu');
const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const NO_LINK = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'figure', 'dl', 'nav', 'header', 'footer', 'script', 'style', 'svg', 'label', 'select', 'textarea', 'template', 'summary', 'form']);
const NO_LINK_CLASS = /\b(rows__name|hero-facts|next-link|btn-row|pt-dock|tile|closing|checks|plan__lists|plan__text)\b/;
function autolink(html, p, self) {
  const parts = html.split(/(<!--[\s\S]*?-->|<[^>]+>)/);
  const local = (href) => (p && href.startsWith(p) ? href.slice(p.length) : href.replace(/^\.\//, ''));
  const claimed = new Set();
  const stack = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    if (part[0] === '<') {
      if (part.startsWith('<!--')) continue;
      const m = part.match(/^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/);
      if (!m) continue;
      const name = m[2].toLowerCase();
      if (m[1]) { const at = stack.map((e) => e.name).lastIndexOf(name); if (at >= 0) stack.length = at; continue; }
      // a link in the body text claims its target; the breadcrumbs, the hero and the button rows do not
      const href = name === 'a' && stack.some((e) => e.name === 'main') && !stack.some((e) => e.skip) && (part.match(/\bhref="([^"]*)"/) || [])[1];
      if (href) claimed.add(local(href));
      if (VOID.has(name) || part.endsWith('/>')) continue;
      const cls = (part.match(/\bclass="([^"]*)"/) || [])[1] || '';
      const entry = { name, skip: NO_LINK.has(name) || (name === 'section' && /\bhero\b/.test(cls)) || NO_LINK_CLASS.test(cls) };
      if (name === 'p' || name === 'li') {   // the links this paragraph or item already has
        entry.has = new Set();
        const open = new RegExp(`^<${name}[\\s>]`);
        for (let j = i + 1, depth = 0; j < parts.length; j++) {
          const t = parts[j];
          if (!t || t[0] !== '<') continue;
          if (open.test(t)) depth++;
          else if (t === `</${name}>`) { if (!depth) break; depth--; }
          const h = t.match(/^<a\b[^>]*\bhref="([^"]*)"/);
          if (h) entry.has.add(local(h[1]));
        }
      }
      stack.push(entry);
      continue;
    }
    if (!stack.some((e) => e.name === 'main') || stack.some((e) => e.skip) || !stack.some((e) => e.has)) continue;
    const has = new Set(stack.filter((e) => e.has).flatMap((e) => [...e.has]));
    parts[i] = part.replace(ALIAS_RE, (match) => {
      const a = ALIASES.find((x) => (x.anyCase ? x.name.toLowerCase() === match.toLowerCase() : x.name === match));
      if (!a || claimed.has(a.href) || has.has(a.href) || a.href.split('#')[0] === self) return match;
      claimed.add(a.href);
      return `<a class="text-link" href="${p}${a.href}">${match}</a>`;
    });
  }
  return parts.join('');
}

// The project most like this one, for the row under a case study: the same service first, then the most tools in
// common (never the next project, which that row links already).
function similarTo(x, next) {
  const tools = new Set(x.tools || []);
  return projects.filter((y) => y !== x && y !== next)
    .map((y) => ({ y, score: (serviceOf(y.slug) === serviceOf(x.slug) ? 10 : 0) + (y.tools || []).filter((t) => tools.has(t)).length }))
    .sort((a, b) => b.score - a.score)[0].y;
}
const workLd = (x) => {
  const url = `${SITE}/work/${x.slug}/`;
  const image = x.hero ? { image: `${SITE}/${shot('', x.hero.src, 'hero')}` } : {};
  const client = (x.facts.find(([k]) => k === 'Client') || [])[1];
  return ld(x.own
    ? { '@type': 'WebApplication', '@id': `${url}#work`, name: x.name, description: x.lead, url: x.url, mainEntityOfPage: url, operatingSystem: 'Web',
      applicationCategory: 'BusinessApplication', creator: { '@id': PERSON_ID }, ...image,
      ...(/\bfree\b/i.test(x.lead) ? { offers: { '@type': 'Offer', price: 0, priceCurrency: 'TZS' } } : {}) }
    : { '@type': 'CreativeWork', '@id': `${url}#work`, name: `${x.name}: ${x.kind}`, headline: x.h1, description: x.lead, url, genre: x.kind,
      creator: { '@id': PERSON_ID }, about: { '@type': 'Organization', name: client || x.name, url: x.url }, ...image });
};

function head({ p, title, description, page = '', moments = [], css = '', jsonld = '', crumbs = [], pageType = 'WebPage', mainId = '' }) {
  const url = `${SITE}/${page}`;
  const shareAlt = `${person.name}: websites and web apps, built in Tanzania`;
  const graph = [WEBSITE, PERSON,
    { '@type': pageType, '@id': `${url}#webpage`, url, name: title, description: clampDescription(description), inLanguage: 'en', isPartOf: { '@id': `${SITE}/#website` }, author: { '@id': PERSON_ID },
      ...(crumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}), ...(mainId ? { mainEntity: { '@id': mainId } } : {}) },
    ...(crumbs.length ? [{ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [['Home', ''], ...crumbs].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}/${href}` })) }] : [])];
  return `<!doctype html>
<html lang="en" data-type="service" data-radius="soft" data-buttons="pill" data-motion>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(searchTitle(title))}</title>
<meta name="description" content="${esc(clampDescription(description))}">
<meta property="og:site_name" content="${esc(person.name)}">
<meta property="og:locale" content="en_GB">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}/${page}">
<meta property="og:image" content="${SITE}/assets/brand/social/og-image-light.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(shareAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/assets/brand/social/og-image-light.png">
<meta name="twitter:image:alt" content="${esc(shareAlt)}">
<link rel="icon" href="${p}favicon.ico" sizes="48x48">
<link rel="icon" href="${p}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${p}assets/brand/favicon/apple-touch-icon.png">
<link rel="manifest" href="${p}assets/brand/favicon/site.webmanifest">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${SITE}/${page}">
<meta name="site-kind" content="other">
<meta name="page-type" content="service">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${p}assets/system.css">
<link rel="stylesheet" href="${p}assets/ui/cards.css">
<link rel="stylesheet" href="${p}${busted('assets/motion/motion.css')}">
<link rel="stylesheet" href="${p}assets/layout/layout.css">
<link rel="stylesheet" href="${p}assets/icons/icon.css">
<style>
:root {
  --p-bg: #ffffff; --p-surface: #f4f3f1; --p-ink: #12151b; --p-muted: #5a5f6b;
  --p-accent: #a8530a; --p-accent-ink: #ffffff; --p-action: #12151b; --p-action-ink: #ffffff;
  --p-inv-bg: #12151b; --p-inv-surface: #1c2028; --p-inv-ink: #f1ede6; --p-inv-muted: #a4a8b2;
  --p-inv-accent: #f7931a; --p-inv-accent-ink: #12151b; --p-inv-action: #f1ede6; --p-inv-action-ink: #12151b;
  --font-display: "Hanken Grotesk", system-ui, sans-serif;
  --font-text: "Hanken Grotesk", system-ui, sans-serif;
  --font-accent: "Newsreader", Georgia, serif;
  --brand-orange: #f7931a;
  --display-weight: 500;
  --display-tracking: -0.032em;
  --display-tracking-xl: -0.045em;
  --ly-scale: 1;
}
</style>
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),900)</script>
<link rel="modulepreload" href="${p}assets/system.js">
<link rel="modulepreload" href="${p}${busted('assets/motion/motion.js')}">
${moments.length ? `<script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
<link rel="modulepreload" href="${p}assets/moments/moments.js">
<link rel="modulepreload" href="${p}assets/moments/lib.js">
${moments.map((m) => `<link rel="modulepreload" href="${p}assets/moments/${m}/moment.js">`).join('\n')}` : ''}
<style>
/* the look (the user's Dribbble references): one emphasis word in Newsreader italic */
:is(h1, h2) em { font-family: var(--font-accent); font-style: italic; font-weight: 400; letter-spacing: -0.01em; }
/* the primary: a pill with the logo's orange disc and a dark arrow at its end */
html[data-buttons="pill"] .btn--primary { padding-inline: 22px 6px; gap: 14px; }
html[data-buttons="pill"] .btn--primary:not(:has(> .m-arrow)) { padding-right: 6px; }
.btn--primary > .m-arrow, html[data-buttons="pill"] .btn--primary:not(:has(> .m-arrow))::after {
  box-sizing: border-box; width: 32px; height: 32px; margin: 0; border-radius: 50%; background-color: var(--brand-orange); color: #12151b; }
.btn--primary > .m-arrow { padding: 10px; }
html[data-buttons="pill"] .btn--primary:not(:has(> .m-arrow))::after { -webkit-mask: none; mask: none;
  background: var(--brand-orange) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.5 6h8.5M6.5 2.5 10 6l-3.5 3.5' fill='none' stroke='%2312151b' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 12px no-repeat; }
.btn--secondary > .m-arrow { display: none; }
/* the closing bar: the disc grows with it */
html[data-buttons="pill"] .btn--primary.btn--xl { padding-right: 10px; }
.btn--primary.btn--xl > .m-arrow { width: 56px; height: 56px; padding: 19px; stroke-width: 1.6; }
.btn--primary.btn--xl.btn--wide > .m-arrow { width: 64px; height: 64px; padding: 22px; }
@media (max-width: 639px) { .btn--primary.btn--xl > .m-arrow, .btn--primary.btn--xl.btn--wide > .m-arrow { width: 36px; height: 36px; padding: 12px; } html[data-buttons="pill"] .btn--primary.btn--xl { padding-right: 6px; } }
/* WhatsApp: the tinted pill, WhatsApp's own icon as the disc at its start (the primary's disc mirrored);
   on a phone it keeps its pill where a row turns other secondaries into text links */
html[data-buttons="pill"] .btn--wa { padding-inline: 6px 22px; gap: 12px; }
.btn--wa > img { width: 32px; height: 32px; flex: none; }
@media (max-width: 639px) { .btn-row > .btn--secondary.btn--wa { background: color-mix(in oklab, var(--ink) 8%, var(--bg)); text-decoration: none; } }
/* the floating WhatsApp button (the owner, 16 Dec 2026): the same pill, fixed at the bottom right of every page but the
   review form; a round WhatsApp button on a phone, where a pill would cover the end of every line. assets/wa-float.js
   hides it while another WhatsApp button is on the screen or a form field has focus; without script it stays. */
/* :root .btn.wa-float outranks the motion kit's html:not([data-motion="off"]) .btn { position: relative } */
:root .btn.wa-float {
  position: fixed; right: calc(var(--s-4) + env(safe-area-inset-right)); bottom: calc(var(--s-4) + env(safe-area-inset-bottom)); z-index: 45;
  box-shadow: 0 8px 28px rgb(18 21 27 / 0.16), 0 1px 3px rgb(18 21 27 / 0.10);
  transition: opacity 200ms var(--ease), transform 200ms var(--ease), visibility 0s, background-color var(--dur) var(--ease);
}
:root .btn.wa-float[data-hidden] { opacity: 0; transform: translateY(12px); visibility: hidden; pointer-events: none;
  transition: opacity 200ms var(--ease), transform 200ms var(--ease), visibility 0s 200ms; }
@media (max-width: 639px) {
  html[data-buttons] .btn.wa-float { width: 56px; height: 56px; padding: 0; gap: 0; border-radius: 50%; }
  .wa-float > span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
}
@media (prefers-reduced-motion: reduce) { :root .btn.wa-float, :root .btn.wa-float[data-hidden] { transform: none; transition: none; } }
@media print { .wa-float { display: none; } }
/* the close: WhatsApp and the phone under the big button */
.closing__direct { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-3) var(--s-5); margin: 0; }
.closing__direct > span { color: var(--muted); }
.closing__direct > .closing__where { flex-basis: 100%; font-size: var(--t-small); }
.replier__tel { justify-self: start; margin-top: var(--s-1); }
/* the bar's links: a pill of their own (desktop), the page in a lighter pill; the underline still draws on hover */
@media (min-width: 1024px) {
  .nav--centre .nav__links { align-self: center; gap: 2px; }
  .nav--centre .nav__item { height: auto; }
  .nav--centre .nav__link { height: 36px; padding: 0 18px; border-radius: 999px; }
  .nav--centre .nav__link::before { left: 18px; right: 18px; bottom: 8px; height: 1.5px; }
  .nav--centre .nav__link[aria-current="page"] { background: color-mix(in oklab, var(--ink) 7%, var(--bg)); }
  .nav--centre .nav__link[aria-current="page"]::after { display: none; }
}
/* page CSS, inside visuals only */
.develop { margin: 0; border-radius: var(--r-lg); overflow: hidden; height: min(560px, var(--ly-fit, 560px)); background: var(--surface); }
.develop > img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; }
@media (max-width: 1023px) { .develop { height: auto; aspect-ratio: 4 / 3; margin-top: var(--s-7); } }
/* a site screenshot is never cut at its sides: anchored at the page's top, only its foot is cut */
.hero-visual > .frame__img, .tile__media > img, .frame--shot > img, [data-moment="photo-chapters"] .mo-ph__pic > img { object-position: 50% 0; }
.frame--shot:not(.frame--fill) { --ratio: 62.5%; }
/* the reel, once played: the frame takes the film's own shape (16:9 on the container's width, its foot
   and controls always above the fold) and the hero shrinks to it, so no ground shows under or
   beside the film; the headline box waits. When the film ends the poster, the box and the play button
   come back (the script under the footer) */
.hero--film:has(.hero__media > video) { height: auto; min-height: 0; }
.hero--film:has(.hero__media > video) > .wrap { height: auto; }
.hero--film .hero__media:has(> video) { flex: none; height: auto; min-height: 0; aspect-ratio: 16 / 9; width: min(100%, calc((100svh - var(--nav) - var(--hgap) - 24px) * 16 / 9)); margin-inline: auto; background: var(--surface); }
.hero--film .hero__media > video { object-fit: contain; z-index: 3; }
.hero--film .hero__media:has(> video) > .hero__over { display: none; }
/* a site screenshot sits in a browser window: a slim bar with the site's own address over the page, so it
   reads as the live website. The page shows from its top, full width; only its foot is cut */
.browser { --bh: 30px; --chrome: color-mix(in srgb, var(--surface) 55%, var(--bg)); --dot: color-mix(in srgb, var(--ink) 16%, transparent);
  position: relative; overflow: clip; border-radius: var(--r-md); background: var(--surface);
  box-shadow: 0 0 0 1px var(--line), 0 1px 2px rgb(18 21 27 / .05), 0 28px 56px -32px rgb(18 21 27 / .32); }
.browser::after, main [data-moment="photo-chapters"].is-live .mo-ph__stage::after {
  content: attr(data-host); position: absolute; inset: 0 0 auto; z-index: 2; box-sizing: border-box; height: var(--bh, 30px);
  padding: 0 72px; font: 500 11px/var(--bh, 30px) var(--font-text); letter-spacing: .02em; text-align: center; color: var(--muted);
  white-space: nowrap; overflow: hidden; border-bottom: 1px solid var(--line);
  background: radial-gradient(circle at 16px 50%, var(--dot) 3px, transparent 3.5px), radial-gradient(circle at 28px 50%, var(--dot) 3px, transparent 3.5px),
    radial-gradient(circle at 40px 50%, var(--dot) 3px, transparent 3.5px), var(--chrome); }
.browser > picture { display: contents; }
.browser img, figure.browser > img, .tile__media.browser img, .frame.browser > .frame__img {
  position: absolute; left: 0; top: var(--bh); width: 100%; height: calc(100% - var(--bh)); max-width: none;
  object-fit: cover; object-position: 50% 0; transform-origin: 50% 0; }
@media (hover: hover) and (pointer: fine) { a.tile:hover .tile__media.browser img { transform: scale(1.03); } }
.tile__media.browser img { transition: transform 600ms var(--ease); }
/* the dark band's chapters stage is one window too: the bar over the stacked pages */
main [data-moment="photo-chapters"].is-live .mo-ph__stage { --bh: 30px; --chrome: color-mix(in srgb, var(--surface) 70%, var(--bg)); --dot: color-mix(in srgb, var(--ink) 22%, transparent); border-radius: var(--r-md); }
main [data-moment="photo-chapters"].is-live .mo-ph__stage::after { content: attr(data-host); }
main [data-moment="photo-chapters"].is-live .mo-ph__stage > .mo-ph__pic { inset: var(--bh) 0 0 0; }
[data-moment="photo-chapters"] .mo-ph__pic { border-radius: var(--r-md); }
/* its chapter card: a card of its own over the window on a tablet and a phone; on a desktop the words take
   the left four columns (the h2 at the top, the chapter at the foot) and the window the right eight */
html main [data-moment="photo-chapters"].is-live .mo-ph__panel { background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 24px 48px -24px rgb(0 0 0 / .55); }
@media (min-width: 1024px) {
  html main [data-moment="photo-chapters"][data-moment].is-live > .mo-ph { --side: calc((100% - 11 * var(--gutter)) / 3 + 3 * var(--gutter)); grid-template-rows: minmax(0, 1fr); }
  html main [data-moment="photo-chapters"].is-live .mo-ph__head { grid-area: 1 / 1; z-index: 2; align-self: start; width: var(--side); max-width: none; }
  html main [data-moment="photo-chapters"].is-live .mo-ph__stage { grid-area: 1 / 1; overflow: visible; background: none; border-radius: 0; }
  html main [data-moment="photo-chapters"].is-live .mo-ph__stage::before { content: ""; position: absolute; inset: 0 0 0 calc(var(--side) + var(--gutter)); border-radius: var(--r-md); background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
  html main [data-moment="photo-chapters"].is-live .mo-ph__stage::after { left: calc(var(--side) + var(--gutter)); border-radius: var(--r-md) var(--r-md) 0 0; }
  html main [data-moment="photo-chapters"].is-live .mo-ph__stage > .mo-ph__pic { inset: var(--bh) 0 0 calc(var(--side) + var(--gutter)); overflow: hidden; border-radius: 0 0 var(--r-md) var(--r-md); }
  html main [data-moment="photo-chapters"].is-live .mo-ph__panel { left: 0; bottom: 0; width: var(--side); padding: 0; background: none; box-shadow: none; border-radius: 0; }
}
.ic-chip { border-radius: var(--r-sm); }
.ic-chip.ic-chip--text { padding-inline: 16px; }
/* device mockups: the devices stand on the page itself (no frame), centred in their column */
.mock { margin: 0; display: flex; align-items: center; justify-content: center; align-self: center; }
.mock > img { display: block; width: 100%; height: auto; max-height: 100%; object-fit: contain; }
.hero-split > .hero-visual.mock { align-self: stretch; }
@media (max-width: 1023px) { .hero-split > .hero-visual.mock { flex: none; height: auto; min-height: 0; } }
@media (max-width: 639px) { .ic-chip.ic-chip--text { padding-inline: 12px; } }
/* the work: six client sites in two rows of three, each a window with its name and status under it */
:is(#work, #more-work) .work-rows { display: grid; row-gap: var(--s-6); }
:is(#work, #more-work) .tile { gap: var(--s-3); container-type: inline-size; }
:is(#work, #more-work) .tile__media { aspect-ratio: 16 / 10; }
:is(#work, #more-work) .tile__head > h3 { font: 500 17px/1.3 var(--font-text); letter-spacing: -0.005em; }
:is(#work, #more-work) .tile__price { display: inline-flex; align-items: center; gap: 8px; font-size: var(--t-small); color: var(--muted); }
:is(#work, #more-work) .tile__price::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #2c9a5a; }
:is(#work, #more-work) .tile__price[data-status="Preview"]::before { background: #c8902a; }
:is(#work, #more-work) .tile > p { display: none; }
:is(#work, #more-work) .work-item { display: grid; align-content: start; gap: var(--s-2); min-width: 0; }
:is(#work, #more-work) .work-item > .link--out { justify-self: start; max-width: 100%; min-width: 0; overflow-wrap: anywhere; font-size: var(--t-small); color: var(--muted); }
:is(#work, #more-work) .work-item > .link--out:hover { color: var(--ink); }
.link--out::after { content: none; }
.link--out > .out, .btn > .out { width: 11px; height: 11px; flex: none; transition: transform var(--dur) var(--ease); }
@media (hover: hover) and (pointer: fine) { .link--out:hover > .out, .btn:hover > .out { transform: translate(2px, -2px); } }
.pt-links { display: flex; flex-wrap: wrap; gap: var(--s-2) var(--s-5); }
/* a case study's film link (SmartClass): a small orange play disc before the words */
.btn--video { gap: 10px; padding-left: 8px; }
.btn--video > .btn__play { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--brand-orange); color: #12151b; flex: none; }
.btn--video > .btn__play > svg { width: 11px; height: 11px; margin-left: 2px; }
@media (min-width: 1024px) { :is(#work, #more-work, #graphics) .section-head--row > p { flex: 0 0 calc((100% - 11 * var(--gutter)) / 12 * 5 + 4 * var(--gutter)); max-width: none; } }
/* a desktop screen holds both rows: the windows stay 16:10 and give way only on a short screen */
@media (min-width: 1280px) { :is(#work, #more-work) .tile__media { aspect-ratio: auto; height: min(62.5cqw, calc(50svh - 240px)); } }
/* a tablet and a phone: each site as a phone shows it (its 390px capture, from the top), no bar;
   three up on a tablet, two up on a phone (the two rows run as one) */
@media (max-width: 1023px) {
  :is(#work, #more-work) .tile__media { aspect-ratio: 390 / 640; }
  :is(#work, #more-work) .tile__media.browser { --bh: 0px; border-radius: 10px; }
  :is(#work, #more-work) .tile__media.browser::after { display: none; }
  :is(#work, #more-work) .grid > .work-item { grid-column: auto / span 4; }
  :is(#work, #more-work) .tile__head { flex-direction: column; align-items: flex-start; gap: 2px; }
}
@media (max-width: 639px) {
  :is(#work, #more-work) .work-rows { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-7) var(--gutter); }
  :is(#work, #more-work) .tile__media { aspect-ratio: 390 / 700; }
  :is(#work, #more-work) .work-rows > .grid { display: contents; }
  :is(#work, #more-work) .grid > .work-item { grid-column: auto; }
  :is(#work, #more-work) .tile__head > h3 { font-size: 16px; }
}
/* the row beyond safari: two tiles at half width each, taller windows (one row on the screen, not two) */
@media (min-width: 640px) { #more-work .grid > .work-item { grid-column: auto / span 6; } }
@media (min-width: 1280px) { #more-work .tile__media { height: min(62.5cqw, calc(100svh - 440px)); } }
@media (min-width: 640px) and (max-width: 1023px) { #more-work .tile__media { aspect-ratio: 390 / 520; } }
/* a list beside one window that shows the row's page (data-peek): tall captures on home and the industries
   page, 16:10 ones beside the planners; each window's address follows its picture (peekHosts, per page) */
:is(#services, #live) .frame--shot { --ratio: 80%; }
@media (max-width: 639px) { #live .frame--shot { --ratio: 56.25%; } #services .frame--shot { --ratio: 125%; } }
@media (max-width: 1023px) { :is(#services, #planners, #live) [data-peek] > .frame { order: -1; } }
/* the starting prices: three cards on soft white, the tourism card (most of the work) on the dark ground;
   the price set large, a button and what each includes */
#prices .card--plan { --card: #fbfaf7; display: flex; flex-direction: column; gap: var(--s-4); padding: clamp(24px, 2.2vw, 32px); border-radius: 24px; border-color: transparent; }
#prices .card--plan.is-featured { --card: var(--bg); background: var(--bg); color: var(--ink); box-shadow: none; }
#prices .plan__top { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); min-height: 28px; }
#prices .plan__top h3 { font-size: 18px; }
#prices .card--plan { position: relative; overflow: visible; }
#prices .badge { position: absolute; top: -14px; right: clamp(24px, 2.2vw, 32px); height: 28px; padding: 0 12px; background: var(--brand-orange); color: #12151b; font-size: 13px; font-weight: 500; white-space: nowrap; }
#prices .plan__who { color: var(--muted); margin-top: calc(-1 * var(--s-3)); }
#prices .plan__price { display: grid; gap: 2px; margin-top: var(--s-2); font: var(--display-weight) clamp(34px, 1.6vw + 18px, 44px)/1.05 var(--font-display); letter-spacing: var(--display-tracking-xl); }
#prices .plan__price > span { font: 500 var(--t-small)/1.4 var(--font-text); letter-spacing: 0; color: var(--muted); }
#prices .card--plan .btn { width: 100%; justify-content: space-between; }
#prices .card--plan .btn--secondary { justify-content: center; }
/* what the starting price includes (checkmarks), then any extras quoted on top (a plus in a ring), under small labels */
#prices .plan__lists { display: grid; gap: var(--s-3); padding-top: var(--s-4); border-top: 1px solid var(--line); }
#prices .plan__label { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; margin: 0; font-size: 12px; font-weight: 500; line-height: 1.4; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
#prices .plan__label--extra { margin-top: 6px; }
#prices .plan__label > span { font-size: 13px; font-weight: 400; letter-spacing: 0; text-transform: none; }
#prices .checks { gap: var(--s-2); }
#prices .checks li::before { background-color: var(--brand-orange); }
#prices .extras { display: grid; gap: var(--s-2); margin: 0; padding: 0; list-style: none; }
#prices .extras li { display: grid; grid-template-columns: 20px 1fr; gap: var(--s-3); align-items: start; }
/* the plus is drawn, two bars on the ring's exact centre (a "+" glyph sat low in its font's line) */
#prices .extras li::before { content: ""; width: 20px; height: 20px; margin-top: 2px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--line-strong);
  background: linear-gradient(var(--muted), var(--muted)) center / 8px 1.5px no-repeat, linear-gradient(var(--muted), var(--muted)) center / 1.5px 8px no-repeat; }
#prices .plan__note { margin: var(--s-2) 0 0; font-size: 15px; line-height: 1.5; color: var(--muted); }
/* what the prices leave out, as fine print at the head's right line (under the line on a tablet or phone) */
#prices .section-head .plans__costs { max-width: 44ch; font-size: var(--t-small); line-height: 1.5; color: var(--muted); }
#prices .plan__link { margin-top: auto; align-self: flex-start; }
/* in the narrow cards of a small laptop or tablet a long link breaks in two: balanced lines, the arrow kept after its last word */
@media (max-width: 1279px) { #prices .plan__link { display: inline-block; text-wrap: balance; } #prices .plan__link::after { display: inline-block; margin-left: 8px; } }
#prices .plan__text { display: none; color: color-mix(in oklab, var(--ink) 80%, var(--bg)); font-size: 15px; }
/* a phone: each card says what it includes in its one sentence, so the three stay within two screens */
@media (max-width: 639px) {
  #prices .plans { gap: var(--s-3); }
  #prices .card--plan { gap: var(--s-3); padding: 20px; border-radius: 20px; }
  #prices .card--plan.is-featured { margin-top: 10px; }
  #prices .plan__lists { display: none; }
  #prices .plan__text { display: block; }
  #prices .plan__who { display: none; }
  #prices .plan__price { margin-top: 0; font-size: 32px; }
}
/* the questions: numbered cards, three across, every answer open; a round portrait asks for the rest */
.faq.faq--cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--gutter); margin: 0; padding: 0; list-style: none; }
.faq.faq--cards > .faq__item { display: flex; flex-direction: column; gap: var(--s-3); padding: clamp(20px, 2vw, 28px); border: 0; border-radius: 24px; background: #fbfaf7; }
.faq.faq--cards > .faq__item:first-child { padding-top: clamp(20px, 2vw, 28px); }
.faq--cards .faq__n { display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: var(--brand-orange); color: #12151b; font: 500 13px/1 var(--font-text); }
.faq--cards .faq__item > h3 { font: 500 19px/1.3 var(--font-text); letter-spacing: -0.01em; }
.faq--cards .faq__item > p { color: color-mix(in oklab, var(--ink) 78%, var(--bg)); font-size: 15px; line-height: 1.55; }
.faq--cards .faq__item > p .link { color: var(--ink); }
.ask { display: inline-flex; align-items: center; gap: var(--s-3); padding: 6px 20px 6px 6px; border-radius: 999px; background: #fbfaf7; color: var(--ink); text-decoration: none;
  transition: transform var(--dur) var(--ease); }
.ask > img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; background: #1d2129; }
.ask > span { display: grid; gap: 2px; font-size: var(--t-small); color: var(--muted); }
.ask strong { font-weight: 500; font-size: var(--t-body); color: var(--ink); }
@media (hover: hover) and (pointer: fine) { .ask:hover { transform: translateY(-2px); } }
@media (max-width: 1023px) { .faq.faq--cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
/* a phone: one column of open answers on the page's ground, each closed by its rule, the number beside the question */
@media (max-width: 639px) {
  .faq.faq--cards { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .faq.faq--cards > .faq__item, .faq.faq--cards > .faq__item:first-child { display: grid; grid-template-columns: 28px minmax(0, 1fr); column-gap: 10px; row-gap: 6px;
    padding: 16px 0; border-radius: 0; background: none; border-bottom: 1px solid var(--line); }
  .faq.faq--cards > .faq__item:first-child { padding-top: 0; }
  .faq--cards .faq__n { width: 26px; height: 26px; font-size: 11px; margin-top: 1px; }
  .faq--cards .faq__item > h3 { font-size: 17px; }
  .faq--cards .faq__item > p { grid-column: 2; }
  #questions .section-head--row > div > p { display: none; }
}
/* a case study's way on: the service pages that describe its kind of work, then the next project */
#pages .next-link { display: flex; flex-wrap: wrap; gap: var(--s-2) var(--s-6); }
/* phone screenshots: two side by side, whole, at the phone's own 390:844 */
.phones { display: flex; gap: var(--gutter); align-items: flex-start; }
.phone { margin: 0; flex: 1 1 0; min-width: 0; aspect-ratio: 390 / 844; border-radius: 14px; overflow: hidden; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 28px 56px -32px rgb(18 21 27 / .32); }
.phone > img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; }
/* the contact page: who answers, a round cut-out beside the name */
.replier { display: flex; align-items: center; gap: var(--s-4); }
.replier > img { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; background: #1d2129; flex: none; }
.replier > p { display: grid; gap: 2px; margin: 0; }
.replier strong { font-weight: 500; }
.replier span { color: var(--muted); font-size: var(--t-small); }
/* a case study's #built (and a service page's #includes or #steps): its first screen's picture runs down to that screen's foot */
@media (min-width: 1024px) { :is(#built, #includes, #steps) .group > .grid > .develop { height: 100%; } }
/* on a phone the two groups stack and the section grows with them (as system.css does on a tablet) */
/* a tablet: the second group stays a pair (the rows and chips left, the two phones right), so the section
   keeps within two screens; the screenshots stay landscape */
@media (min-width: 640px) and (max-width: 1023px) {
  :is(#built, #includes, #steps) .wrap > .grid > .span-6 { grid-column: auto / span 6; }
  :is(#built, #includes, #steps) .develop { aspect-ratio: 16 / 10; }
}
#pages .next-link { margin-top: var(--s-7); }
@media (max-width: 639px) {
  :is(#built, #includes, #steps) .develop { aspect-ratio: 16 / 10; }
  :is(#built, #includes, #steps) .phone { aspect-ratio: 390 / 640; }
  :is(#built, #includes, #steps) { --hm: 1; }
  :is(#built, #includes, #steps) > .wrap { display: flex; flex-direction: column; row-gap: var(--s-6); height: auto; }
  :is(#built, #includes, #steps) > .wrap > *, :is(#built, #includes, #steps) .group > .grid { flex: none; }
}

/* a narrow phone: the bar's button a little tighter, so the name, the button and the menu keep slack */
@media (max-width: 419px) { .nav__actions .btn { padding-inline: 9px; } .nav__bar { column-gap: 6px; } }
/* under 375px the bar keeps the mark, the main button and the menu button; the name stays for screen readers */
/* the logo (assets/brand/web: the kit's files with the empty margin trimmed): the full logo in the nav, the mark alone under 400px (the full logo meets the quote button at 375), the logo with its tagline in the footer */
.nav__logo img.logo { height: 26px; width: auto; display: block; }
@media (max-width: 639px) { .nav__logo img.logo { height: 20px; } }
@media (max-width: 399px) { .nav__logo img.logo { height: 30px; } }
.footer .nav__logo img.logo { height: 52px; }
/* the portrait: a studio photograph cropped on the face, never through the hair; the frame's ground
   is the backdrop's dark so it never shows a light box while loading. Below 1024 it stands whole, in
   its own 3:4 shape, nothing cut */
figure.develop--portrait { background: #1d2129; }
figure.develop--portrait > img { object-fit: cover; object-position: 50% 8%; }
@media (max-width: 1023px) {
  figure.develop--portrait, .hero-split > figure.hero-visual.develop--portrait { flex: none; height: auto; aspect-ratio: 3 / 4; }
  figure.develop--portrait > img { object-position: 50% 0; }
  /* the About hero grows to hold the whole portrait under its words */
  main > .hero:has(.develop--portrait) { height: auto; min-height: 100vh; min-height: 100svh; }
  main > .hero:has(.develop--portrait) > .wrap { height: auto; }
}
/* the About hero's profile: four facts and the main tools, at the words' foot on a desktop (the facts on
   the portrait's bottom line), beside the portrait on a tablet; a phone leaves it out (the lead says the years) */
.hero-profile { display: flex; flex-direction: column; gap: var(--s-6); }
.hero-where { margin: var(--s-3) 0 0; color: var(--muted); }
/* a short laptop screen (900px tall): the location line takes the room the main tools had, so the hero keeps
   to one screen; the tools stay in "Tools I build with" below, and taller screens keep both */
@media (min-width: 1024px) and (max-height: 999px) { .hero-profile > .hero-stack { display: none; } }
.hero-profile > .hero-facts { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.hero-stack { display: grid; gap: var(--s-3); }
.hero-stack__label, .tool-group__name { margin: 0; font-size: var(--t-small); color: var(--muted); }
.tool-groups { display: grid; gap: var(--s-5); }
.tool-group { display: grid; gap: var(--s-3); }
@media (min-width: 1024px) {
  .hero-split > .hero-copy > .hero-profile { margin-top: auto; }
  .hero-profile > .hero-stack { order: -1; }
}
@media (max-width: 1023px) { .hero-profile { display: none; } }
/* a tablet: the About hero's words run across the top, then the profile (facts and tools) on the left and
   the whole portrait on the right, so all of it shares the first screen on even edges; home's #about
   stands words left, portrait right */
@media (min-width: 640px) and (max-width: 1023px) {
  .hero-text.hero-split:has(> .develop--portrait) { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 0 var(--gutter); align-items: start; }
  .hero-split:has(> .develop--portrait) > .hero-copy { display: contents; }
  .hero-split:has(> .develop--portrait) > .hero-copy > * { grid-column: 1 / -1; }
  .hero-split:has(> .develop--portrait) > .hero-copy > .hero-profile { display: flex; grid-column: 1 / span 5; grid-row: 5; margin-top: var(--s-6); }
  .hero-profile > .hero-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hero-profile .hero-facts > div, .hero-profile > .hero-stack { border-top: 1px solid var(--line); padding-top: var(--s-3); }
  /* the portrait on the right (he faces left, into the words), the larger part: seven columns to the
     profile's five, its whole 3:4 */
  .hero-split > figure.develop--portrait { grid-column: 6 / -1; grid-row: 5; margin-top: var(--s-6); }
  #about .grid > figure.develop--portrait { grid-column: 7 / span 6; margin-top: 0; }
  #about .grid > .span-6:first-child { grid-column: 1 / span 6; }
}
/* a tall tablet (820x1180): the portrait takes eight columns, so it fills the screen's height */
@media (min-width: 640px) and (max-width: 1023px) and (min-height: 1100px) {
  .hero-split:has(> .develop--portrait) > .hero-copy > .hero-profile { grid-column: 1 / span 4; }
  .hero-split:has(> .develop--portrait) .hero-profile > .hero-facts { grid-template-columns: minmax(0, 1fr); }
  .hero-split > figure.develop--portrait { grid-column: 5 / -1; }
}
@media (max-width: 639px) {
  .replier > img { width: 64px; height: 64px; }
  /* a phone: the tool chips a size down, so the tools and about sections keep within a screen and a half */
  .ic-chip--lg { height: 34px; padding: 0 12px 0 8px; gap: 8px; font-size: var(--t-small); }
  .ic-chip--lg > .ic { --ic-s: 18px; }
  .tool-groups { gap: var(--s-4); }
}
${CRUMBS_CSS}
${REVEAL_CSS}
${css}
</style>
${ld({ '@graph': graph })}
${jsonld}
</head>`;
}

function nav(p, current) {
  const item = (href, word, key) => `<div class="nav__item"><a class="nav__link" href="${href}"${current === key ? ' aria-current="page"' : ''}>${word}</a></div>`;
  return `<header class="nav nav--centre">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">Skip to content</a>
    <a class="nav__logo" href="${p || './'}"><picture><source media="(max-width: 399px)" srcset="${p}assets/brand/web/mark-simple.svg" width="30" height="30"><img class="logo" src="${p}assets/brand/web/logo-no-tagline.svg" alt="${esc(person.name)}" width="188" height="26"></picture></a>
    <nav class="nav__links" aria-label="Main">
      ${item(`${p}#work`, 'Work', 'work')}
      ${item(`${p}#services`, 'Services', 'services')}
      ${item(`${p}business-automation/`, 'Automation', 'business-automation')}
      ${item(`${p}about/`, 'About', 'about')}
      ${item(`${p}contact/`, 'Contact', 'contact')}
    </nav>
    <div class="nav__actions">
      <a class="btn btn--primary" href="${p}contact/#quote">${MAIN}</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>`;
}

// WhatsApp: the tinted pill with WhatsApp's own icon at its start (assets/icons/whatsapp.svg, logos:whatsapp-icon, CC0)
const waBtn = (p) => `<a class="btn btn--secondary btn--wa" href="${esc(person.chat)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp, ${esc(person.chatPhone)} (opens WhatsApp)"><img src="${p}assets/icons/whatsapp.svg" alt="" width="32" height="32">Chat on WhatsApp</a>`;
// the same button, floating at the bottom right (on every page that ends with scripts(), so not the review form)
const waFloat = (p) => `<a class="btn btn--secondary btn--wa wa-float" href="${esc(person.chat)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp, ${esc(person.chatPhone)} (opens WhatsApp)"><img src="${p}assets/icons/whatsapp.svg" alt="" width="32" height="32"><span>Chat on WhatsApp</span></a>`;

function footer(p, { closeH = 'Request a quote for your website', closeLine = 'Send what you sell, who books it and when you want to launch. I reply by email with a plan and a price.' } = {}) {
  const work = projects.map((x) => `<li><a href="${p}work/${x.slug}/">${esc(x.name)}</a></li>`);
  const serve = [...services, industryPage].map((s) => `<li><a href="${p}${s.slug}/">${esc(s.label)}</a></li>`);
  return `<footer class="footer closing" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--type">
      <div class="section-head">
        <h2 id="close-h">${esc(closeH)}</h2>
        <p>${esc(closeLine)}</p>
      </div>
      <a class="btn btn--primary btn--xl btn--wide" href="${p}contact/#quote">${MAIN}${arrow}</a>
      <p class="closing__direct"><span>Or reach me directly</span>${waBtn(p)}<a class="link" href="tel:${person.tel}">Call ${esc(person.phone)}</a><span class="closing__where">Based in Dodoma and Arusha · We meet online or at your office</span></p>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-3 stack-4">
          <a class="nav__logo" href="${p || './'}"><img class="logo" src="${p}assets/brand/web/logo.svg" alt="${esc(person.name)}" width="238" height="52" loading="lazy"></a>
          <p class="footer__lede">Web designer and developer in Dodoma and Arusha, Tanzania.</p>
        </div>
        <div class="span-3 footer__col"><h3>Services</h3><ul>${serve.join('')}</ul></div>
        <div class="span-2 footer__col"><h3>Work</h3><ul>${work.slice(0, 4).join('')}</ul></div>
        <div class="span-2 footer__col"><h3>More work</h3><ul>${work.slice(4).join('')}</ul></div>
        <div class="span-2 footer__col"><h3>Pages</h3><ul><li><a href="${p}#prices">Website prices</a></li><li><a href="${p}#questions">Questions</a></li><li><a href="${p}about/">About</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; ${YEAR} ${esc(person.name)}. Pastatrade101 is a brand of Makutano Digital.</span>
        <span>Product names and logos are trademarks of their owners.</span>
        <div class="socials"></div>
      </div>
    </div>
  </div>
</footer>`;
}

function scripts(p) {
  return `${waFloat(p)}
<script type="module" src="${p}assets/system.js"></script>
<script type="module" src="${p}${busted('assets/wa-float.js')}"></script>
<script type="module" src="${p}${busted('assets/motion/motion.js')}"></script>
<script type="module" src="${p}assets/layout/layout.js"></script>
<script type="module" src="${p}${busted('assets/reveal.js')}"></script>
</body>
</html>
`;
}

function write(rel, html) {
  if (rel.endsWith('index.html')) { const self = rel.replace(/index\.html$/, ''); html = autolink(html, '../'.repeat(self.split('/').length - 1), self); }
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log('wrote', rel);
}

/* ------------------------------------------------------------------ shared parts */
// a work tile: the site as a window (as a phone shows it below 1024), its name and status
const tile = (p, x) => `
          <div class="work-item span-4">
          <a class="tile" href="${p}work/${x.slug}/">
            <div class="tile__media browser" data-host="${esc(x.host)}"><picture><source media="(max-width: 1023px)" srcset="${p}media/shots/${PHONES[x.slug][0][0]}.jpg" width="600" height="1299"><img src="${shot(p, x.hero.src, 'tile')}" alt="${esc(x.hero.alt)}" width="820" height="1640" loading="lazy"></picture></div>
            <div class="tile__head"><h3>${esc(x.name)}</h3><span class="tile__price" data-status="${x.status}">${x.status}</span></div>
            <p>${esc(x.card)}</p>
          </a>
          ${liveLink(x)}
          </div>`;
// a peek window shows the address of the page on show: one rule for each row whose site differs from the first
const peekHosts = (id, items) => items.slice(1).filter((x) => x.host !== items[0].host)
  .map((x) => `#${id} .browser:has(> [data-peek-for="${x.key}"]:not([hidden]))::after { content: "${x.host}"; }`).join('\n');
const rowsOf = (list, p) => list.map(([n, t]) => `
            <li><span class="rows__name">${esc(n)}</span><p>${fill(t, p)}</p></li>`).join('');

/* ------------------------------------------------------------------ home */
// the clients' own app icons (media/logos, 96px, taken from their live sites 4 Dec 2026); a mark on a clear ground sits inset in its white tile
const LOGO_PAD = ['key2africa', 'emnel'];
// my own platform carries the portfolio's mark (the user's ask, 11 Dec), an SVG; the clients' icons are PNGs
const logoFile = (id) => `media/logos/${id}.${id === 'pastory-joseph' ? 'svg' : 'png'}`;
// every logo opens its project's page on this site (the user's ask, 11 Dec)
const logoProject = (id) => projects.find((x) => x.slug === (id === 'pastory-joseph' ? 'seo-check' : id));
// the hero's client dock: [project slug, the short name under its icon]; each opens that client's case study
const DOCK = [['goldfinch', 'Goldfinch'], ['zuvoyra', 'Zuvoyra'], ['key2africa', 'Key2Africa'], ['zamunda', 'Zamunda'], ['emnel', 'Emnel'], ['pazuri', 'Pazuri']];
const dock = (p) => `<ul class="pt-dock" aria-label="Clients">${DOCK.map(([slug, short], i) => `
              <li style="--i: ${i}"><a href="${p}work/${slug}/" aria-label="${esc(logoProject(slug).name)} project"><img class="pt-dock__logo${LOGO_PAD.includes(slug) ? ' pt-dock__logo--pad' : ''}" src="${p}${logoFile(slug)}" alt="" width="46" height="46"><span>${esc(short)}</span></a></li>`).join('')}
            </ul>`;
// the portrait hero: one dark card, the words left and the suit portrait right, its left edge fading into
// the card's ground (a phone: the portrait on top, fading down into the words); the reel's card at its foot
// #reviews (assets/reviews.js): soft cards of one height in a row that slides past three, the stars in a deep orange, initials on a soft tint
// the stars a review shows (assets/reviews.js starsHtml), here and on the review page
const STARS_CSS = `
.stars { display: inline-flex; gap: 2px; color: #c96d00; }
.stars svg { width: 18px; height: 18px; fill: currentColor; }
.stars svg.is-off { color: color-mix(in oklab, var(--ink) 16%, var(--surface)); }
`;
const REVIEWS_CSS = `${STARS_CSS}
#reviews[hidden] { display: none; }
/* the row: three cards in view (two on a tablet, one and a peek on a phone); more than fit, and it slides */
.reviews { display: flex; gap: var(--s-4); margin: -8px 0 -28px; padding: 8px 0 28px; list-style: none;
  overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; scrollbar-width: none; }
.reviews::-webkit-scrollbar { display: none; }
.reviews:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: var(--r-lg); }
.review { display: flex; flex: 0 0 86%; min-width: 0; scroll-snap-align: start; }
@media (min-width: 768px) { .review { flex-basis: calc((100% - var(--s-4)) / 2); } }
@media (min-width: 1100px) { .review { flex-basis: calc((100% - 2 * var(--s-4)) / 3); } }
/* a card: the logo's arc rippling out of a soft orange glow in the corner, as in the hero, and the quote on an
   orange disc like the buttons'; a soft fill, no edge */
.review__fig { position: relative; isolation: isolate; overflow: hidden; flex: 1; display: flex; flex-direction: column; gap: var(--s-5);
  box-sizing: border-box; margin: 0; padding: clamp(24px, 2.2vw, 32px); border-radius: var(--r-lg); background: var(--surface);
  transition: transform var(--dur, .3s) var(--ease, ease), box-shadow var(--dur, .3s) var(--ease, ease); }
.review__fig::before, .review__fig::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.review__fig::before { background: radial-gradient(70% 62% at 100% 0%, rgb(247 147 26 / .26), transparent 72%); }
.review__fig::after { background: repeating-radial-gradient(circle at 100% 0%, rgb(168 83 10 / .24) 0 1px, transparent 1.5px 16px);
  -webkit-mask-image: radial-gradient(70% 64% at 100% 0%, #000 14%, transparent 78%); mask-image: radial-gradient(70% 64% at 100% 0%, #000 14%, transparent 78%); }
.review:hover .review__fig { transform: translateY(-4px); box-shadow: 0 16px 30px -22px rgb(18 21 27 / .45); }
@media (prefers-reduced-motion: reduce) { .review:hover .review__fig { transform: none; } }
.review__head { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); }
.review__quote { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; background: var(--brand-orange, #f7931a); color: #12151b; }
.review__quote svg { width: 22px; height: 22px; fill: currentColor; }
/* four lines at most (a review is 60 to 280 characters); a short one a size larger, so the cards fill alike */
.review__text { margin: 0; font-size: 17px; line-height: 1.6; color: var(--ink); }
@media (min-width: 768px) { .review__text[data-size="l"] { font-size: clamp(18px, .4vw + 15px, 20px); line-height: 1.5; } }
.review__text p { margin: 0; white-space: pre-line; overflow-wrap: anywhere; }
.reviews .review__text p { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.review__who { display: flex; align-items: center; gap: var(--s-3); margin-top: auto; padding-top: var(--s-2); font-size: var(--t-small); line-height: 1.35; }
.review__more { flex: none; margin-left: auto; min-height: 44px; padding: 0 0 0 var(--s-2); border: 0; background: none; cursor: pointer;
  font: 500 var(--t-small)/1.2 var(--font-text); color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
/* the whole review, over the page */
.review-dialog { width: min(560px, calc(100vw - 32px)); max-height: calc(100dvh - 48px); padding: 0; border: 0; border-radius: var(--r-lg);
  background: var(--surface); color: var(--ink); box-shadow: 0 30px 60px -20px rgb(18 21 27 / .45); }
.review-dialog::backdrop { background: rgb(18 21 27 / .55); }
.review-dialog .review__fig { padding: clamp(24px, 4vw, 36px); }
.review-dialog .review__head { padding-right: 52px; }
.review-dialog__close { position: absolute; top: 14px; right: 14px; z-index: 2; display: grid; place-items: center; width: 44px; height: 44px;
  border: 0; border-radius: 50%; background: var(--bg); color: var(--ink); cursor: pointer; }
.review-dialog__close svg { width: 18px; height: 18px; }
.review-dialog__close:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.review__avatar { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; font: 600 15px/1 var(--font-text); letter-spacing: .02em; }
.review__avatar[data-tone="0"] { background: #fbe6d2; color: #7a3a05; }
.review__avatar[data-tone="1"] { background: #dcefe6; color: #1d5a42; }
.review__avatar[data-tone="2"] { background: #e2e8f5; color: #2b4a75; }
.review__avatar[data-tone="3"] { background: #f2e3ec; color: #74294f; }
.review__name { display: grid; gap: 2px; min-width: 0; }
.review__name strong { font-weight: 600; font-size: var(--t-body); color: var(--ink); }
.review__name span { color: var(--muted); }
.reviews__sum { display: flex; align-items: center; gap: var(--s-4); margin: 0; }
.reviews__sum:empty { display: none; }
.reviews__avg { font: var(--display-weight) clamp(44px, 2.4vw + 26px, 64px)/1 var(--font-display); letter-spacing: var(--display-tracking-xl); color: var(--ink); }
.reviews__of { display: grid; gap: var(--s-1); font-size: var(--t-small); color: var(--muted); }
/* the arrows under the row, only while it slides; each goes quiet at its end */
.reviews__nav { display: flex; justify-content: flex-end; gap: var(--s-2); margin-top: var(--s-5); }
.reviews__nav[hidden] { display: none; }
.reviews__btn { display: grid; place-items: center; width: 52px; height: 52px; border: 0; border-radius: 50%; cursor: pointer;
  background: var(--action); color: var(--action-ink); transition: background-color .15s, color .15s, transform .15s; }
.reviews__btn:hover:not(:disabled) { background: color-mix(in oklab, var(--action) 86%, var(--ink)); }
.reviews__btn:active:not(:disabled) { transform: scale(.94); }
.reviews__btn:disabled { background: var(--surface); color: color-mix(in oklab, var(--ink) 32%, transparent); cursor: default; }
.reviews__btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.reviews__btn svg { width: 20px; height: 20px; }
`;

// #graphics (assets/graphics.js): tabs in a soft pill whose dark marker slides to the chosen one; tiles of one shape
// in a row that slides like the reviews', a logo whole on its soft fill, the rest filling their frame; a video tile
// with a play mark; the work whole over the page in a dark dialog
const GRAPHICS_CSS = `
#graphics[hidden] { display: none; }
/* the kit's sections are columns that hold one screen: the tabs and the row never give up height to fit */
.gx-tabs, .gx-panel, .gx-nav { flex: none; }
/* the tabs, and on a laptop the row's arrows at their right; on a phone or a tablet the arrows go under the row */
.gx-bar { display: contents; }
.gx-bar > .gx-nav { order: 1; }
@media (min-width: 1024px) {
  .gx-bar { display: flex; flex: none; align-items: center; justify-content: space-between; gap: var(--s-4); margin: 0 0 var(--s-6); }
  .gx-bar > .gx-tabs { margin: 0; }
  .gx-bar > .gx-nav { order: 0; margin: 0; }
}
.gx-tabs { position: relative; display: flex; gap: 4px; width: max-content; max-width: 100%; margin: 0 0 var(--s-6); padding: 5px;
  border-radius: 999px; background: var(--surface); overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain; }
.gx-tabs::-webkit-scrollbar { display: none; }
.gx-tabs.is-more { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 44px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 44px), transparent); }
.gx-tabs__pill { position: absolute; top: 5px; bottom: 5px; left: 0; width: 0; border-radius: 999px; background: var(--action);
  box-shadow: 0 8px 18px -12px rgb(18 21 27 / .6); pointer-events: none; }
.gx-tabs.is-ready .gx-tabs__pill { transition: transform .5s cubic-bezier(.22, 1, .36, 1), width .5s cubic-bezier(.22, 1, .36, 1); }
.gx-tab { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; border: 0;
  border-radius: 999px; background: none; color: var(--muted); font: 500 15px/1 var(--font-text); white-space: nowrap; cursor: pointer; transition: color .3s; }
.gx-tab:hover { color: var(--ink); }
.gx-tab[aria-selected="true"] { color: var(--action-ink); }
.gx-tab:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.gx-tab__n { font-size: 12px; opacity: .72; font-variant-numeric: tabular-nums; }
/* one row that slides, as the reviews: a tile and a half on a phone, two and a half on a tablet, four on a laptop;
   on a wide screen the tiles take their height from the screen, so the section keeps to it */
.gx-grid { display: flex; gap: var(--s-4); margin: -8px 0 -28px; padding: 8px 0 28px; list-style: none;
  overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; scrollbar-width: none; }
.gx-grid::-webkit-scrollbar { display: none; }
.gx-grid:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: var(--r-lg); }
.gx { display: grid; flex: 0 0 62%; align-content: start; gap: var(--s-2); min-width: 0; scroll-snap-align: start; }
@media (min-width: 640px) { .gx { flex-basis: calc((100% - 2 * var(--s-4)) / 2.5); } }
@media (min-width: 1024px) { .gx { flex-basis: calc((100% - 3 * var(--s-4)) / 4); } }
@media (min-width: 1280px) { .gx { --th: clamp(200px, calc(100svh - 510px), 460px); flex-basis: calc(var(--th) * .8); } .gx .gx__media { aspect-ratio: auto; height: var(--th); } }
.gx[hidden] { display: none; }
.gx-nav { margin-top: var(--s-5); }
.gx__open { display: block; width: 100%; padding: 0; border: 0; border-radius: var(--r-lg); background: none; cursor: zoom-in; }
.gx__open:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.gx__media { position: relative; display: block; aspect-ratio: 4 / 5; overflow: hidden; border-radius: var(--r-lg); background: var(--surface);
  transition: transform .4s cubic-bezier(.22, 1, .36, 1), box-shadow .4s cubic-bezier(.22, 1, .36, 1); }
.gx__media > :is(img, video) { display: block; width: 100%; height: 100%; object-fit: cover; transition: scale .7s cubic-bezier(.22, 1, .36, 1); }
.gx__media[data-fit="contain"] > :is(img, video) { box-sizing: border-box; padding: 14%; object-fit: contain; }
/* a wide design: a double tile as tall as the others, the design whole on a blur of itself */
.gx-grid { container-type: inline-size; }
.gx.is-wide { flex-basis: 88%; }
.gx.is-wide .gx__media { aspect-ratio: auto; height: calc(62cqw * 1.25); }
@media (min-width: 640px) { .gx.is-wide { flex-basis: calc((100% - 2 * var(--s-4)) / 2.5 * 2 + var(--s-4)); } .gx.is-wide .gx__media { height: calc((100cqw - 2 * var(--s-4)) / 2.5 * 1.25); } }
@media (min-width: 1024px) { .gx.is-wide { flex-basis: calc((100% - 3 * var(--s-4)) / 4 * 2 + var(--s-4)); } .gx.is-wide .gx__media { height: calc((100cqw - 3 * var(--s-4)) / 4 * 1.25); } }
@media (min-width: 1280px) { .gx.is-wide { flex-basis: calc(var(--th) * 1.6 + var(--s-4)); } .gx.is-wide .gx__media { height: var(--th); } }
.gx__media[data-fit="wide"]::before { content: ""; position: absolute; inset: -15%; background: var(--gx-bg) center / cover; filter: blur(30px) saturate(1.15); opacity: .9; }
.gx__media[data-fit="wide"] > img { position: relative; box-sizing: border-box; padding: 0 6%; object-fit: contain; filter: drop-shadow(0 14px 22px rgb(0 0 0 / .35)); }
.gx__open:hover .gx__media { transform: translateY(-4px); box-shadow: 0 18px 32px -22px rgb(18 21 27 / .5); }
.gx__open:hover .gx__media > :is(img, video) { scale: 1.045; }
@media (prefers-reduced-motion: reduce) { .gx__open:hover .gx__media { transform: none; } .gx__open:hover .gx__media > :is(img, video) { scale: 1; } }
.gx__play { position: absolute; left: 12px; bottom: 12px; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%;
  background: rgb(18 21 27 / .62); color: #fff; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.gx__play svg { width: 16px; height: 16px; margin-left: 2px; fill: currentColor; }
.gx__cap { display: grid; gap: 2px; margin: 0; font-size: var(--t-small); line-height: 1.4; }
.gx__text { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
/* a YouTube Short: a tile as tall as the others, 9:16 */
.gx.is-tall { flex-basis: calc(62% * .703125); }
.gx.is-tall .gx__media { aspect-ratio: 9 / 16; }
@media (min-width: 640px) { .gx.is-tall { flex-basis: calc((100% - 2 * var(--s-4)) / 2.5 * .703125); } }
@media (min-width: 1024px) { .gx.is-tall { flex-basis: calc((100% - 3 * var(--s-4)) / 4 * .703125); } }
@media (min-width: 1280px) { .gx.is-tall { flex-basis: calc(var(--th) * .5625); } .gx.is-tall .gx__media { aspect-ratio: auto; } }
/* a square design (a post): a tile as tall as the others, 1:1 */
.gx.is-square { flex-basis: calc(62% * 1.25); }
.gx.is-square .gx__media { aspect-ratio: 1; }
@media (min-width: 640px) { .gx.is-square { flex-basis: calc((100% - 2 * var(--s-4)) / 2.5 * 1.25); } }
@media (min-width: 1024px) { .gx.is-square { flex-basis: calc((100% - 3 * var(--s-4)) / 4 * 1.25); } }
@media (min-width: 1280px) { .gx.is-square { flex-basis: var(--th); } .gx.is-square .gx__media { aspect-ratio: auto; } }
/* a YouTube video: its whole 16:9 thumbnail, as YouTube shows it, as tall as the other tiles (on a phone, the width of
   the screen instead) */
.gx.is-video { flex-basis: 88%; }
.gx.is-video .gx__media { aspect-ratio: 16 / 9; }
@media (min-width: 640px) { .gx.is-video { flex-basis: calc((100% - 2 * var(--s-4)) / 2.5 * 1.25 * 16 / 9); } }
@media (min-width: 1024px) { .gx.is-video { flex-basis: calc((100% - 3 * var(--s-4)) / 4 * 1.25 * 16 / 9); } }
@media (min-width: 1280px) { .gx.is-video { flex-basis: calc(var(--th) * 16 / 9); } .gx.is-video .gx__media { aspect-ratio: auto; } }
/* on a YouTube cover the play mark sits small in the corner, off the cover's words */
.gx[data-kind="youtube"] .gx__play { left: auto; right: 10px; bottom: 10px; width: 34px; height: 34px; }
.gx__kind { color: var(--muted); }
.gx__text { display: -webkit-box; overflow: hidden; color: var(--ink); -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
.gx-view { width: min(1100px, calc(100vw - 24px)); max-width: none; max-height: calc(100dvh - 24px); padding: 0; border: 0; overflow: hidden;
  border-radius: var(--r-lg); background: #12151b; color: #fff; box-shadow: 0 30px 70px -20px rgb(0 0 0 / .6); }
.gx-view::backdrop { background: rgb(18 21 27 / .72); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
@media (prefers-reduced-motion: no-preference) {
  .gx-view[open] { animation: gx-pop .42s cubic-bezier(.22, 1, .36, 1); }
  .gx-view[open]::backdrop { animation: gx-fade .3s ease; }
}
@keyframes gx-pop { from { opacity: 0; scale: .96; translate: 0 14px; } }
@keyframes gx-fade { from { opacity: 0; } }
.gx-view__fig { display: grid; margin: 0; }
.gx-view__media { display: grid; grid-template: minmax(0, 100%) / minmax(0, 100%); place-items: center; container-type: size; height: min(76dvh, 820px); overflow: hidden; background: #0c0e12; }
.gx-view__media > :is(img, video) { display: block; max-width: 100%; max-height: 100%; object-fit: contain; }
/* the largest 16:9 (a Short: 9:16) box that fits the viewer */
.gx-view__yt { width: min(100cqw, 100cqh * 16 / 9); aspect-ratio: 16 / 9; }
.gx-view__yt[data-short="1"] { width: min(100cqw, 100cqh * 9 / 16); aspect-ratio: 9 / 16; }
.gx-view__yt > iframe { display: block; width: 100%; height: 100%; border: 0; }
.gx-view__link { color: #fff; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.gx-view__link:hover { color: var(--accent); }
.gx-view__cap { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; padding: 14px 72px 18px 20px; font-size: 15px; line-height: 1.5; color: rgb(255 255 255 / .9); }
.gx-view__cap .gx__kind { color: rgb(255 255 255 / .6); }
.gx-view__cap .gx__text { display: block; overflow: visible; -webkit-line-clamp: none; color: inherit; }
.gx-view__close, .gx-view__nav { position: absolute; z-index: 2; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%;
  background: rgb(255 255 255 / .14); color: #fff; cursor: pointer; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); transition: background-color .2s; }
.gx-view__close:hover, .gx-view__nav:hover { background: rgb(255 255 255 / .26); }
.gx-view__close:focus-visible, .gx-view__nav:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.gx-view__close { top: 12px; right: 12px; }
.gx-view__nav { top: calc(min(76dvh, 820px) / 2 - 22px); }
.gx-view__nav[hidden] { display: none; }
.gx-view__nav--prev { left: 12px; }
.gx-view__nav--next { right: 12px; }
.gx-view svg { width: 20px; height: 20px; }
`;

// #graphics: the design work, on the home page. Starts hidden while none is shown; assets/graphics.js (withGraphics)
// fills and shows it in the browser from the portal's public list.
function graphicsSection() {
  return `  <section class="section" id="graphics" aria-labelledby="graphics-h" data-graphics data-src="${WORK_LIVE}" data-yt="${YT_LIVE}" data-sig="${sigOf(work.items)}"${work.count ? '' : ' hidden'}>
    <div class="wrap">
      <div class="section-head section-head--row">
        <div><h2 id="graphics-h">Design and motion that sell</h2></div>
        <p>Flyers, banners and covers for PMO-RALG, TAUSI and Makey &amp; Finance, plus 3D motion graphics for video. <a class="link" href="${YT_CHANNEL}" target="_blank" rel="noopener">See them on my YouTube channel</a></p>
      </div>
      <div class="gx-bar">
        <div class="gx-tabs" role="tablist" aria-label="Kinds of design work" data-graphics-tabs>${tabsHtml(work.groups, work.count)}</div>
        <div class="reviews__nav gx-nav" data-graphics-nav hidden>
          <button class="reviews__btn" type="button" aria-controls="gx-list" aria-label="Previous work" data-graphics-prev><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button class="reviews__btn" type="button" aria-controls="gx-list" aria-label="Next work" data-graphics-next><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
      </div>
      <div class="gx-panel" id="gx-panel" role="tabpanel" aria-labelledby="gx-tab-all" data-graphics-panel>
        <ul class="gx-grid" id="gx-list" aria-label="Design work" data-graphics-list>${listHtml(work.items)}
        </ul>
      </div>
    </div>
  </section>`;
}
const withGraphics = (p, html) => html.replace('</body>', `<script type="module" src="${p}${busted('assets/graphics.js')}"></script>\n</body>`);

// #reviews: the client reviews, on the home page and the About page. Starts hidden when none are published;
// assets/reviews.js (withReviews) fills and shows it in the browser from /review-api/.
function reviewsSection() {
  return `  <section class="section" id="reviews" aria-labelledby="reviews-h" data-reviews data-src="/review-api/" data-ids="${esc(reviews.items.map((r) => r.id).join(','))}" data-count="${reviews.count}"${reviews.count ? '' : ' hidden'}>
    <div class="wrap">
      <div class="section-head section-head--row">
        <div><h2 id="reviews-h">What clients say</h2><p>Business owners I built websites and apps for, in their own words. Each review comes through the client’s own link.</p></div>
        <p class="reviews__sum" data-reviews-sum>${summaryHtml(reviews.count, reviews.average)}</p>
      </div>
      <ul class="reviews" id="reviews-list" aria-label="Client reviews" data-reviews-list>${reviews.items.map(cardHtml).join('')}
      </ul>
      <div class="reviews__nav" data-reviews-nav hidden>
        <button class="reviews__btn" type="button" aria-controls="reviews-list" aria-label="Previous reviews" data-reviews-prev><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="reviews__btn" type="button" aria-controls="reviews-list" aria-label="Next reviews" data-reviews-next><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
    </div>
  </section>`;
}
const withReviews = (p, html) => html.replace('</body>', `<script type="module" src="${p}${busted('assets/reviews.js')}"></script>\n</body>`);
const homeCss = `
.hero--portrait .pt-card { border-radius: 0; background: var(--bg); color: var(--ink); }
/* full width (the user's ask, 13 Dec): the card runs edge to edge straight under the header, no rounded box;
   the wrap keeps the page's left line, so the words and the reel line up with the logo and the quote button */
main > .hero.hero--portrait { overflow-x: clip; padding: var(--nav) 0 var(--bar); }
.hero--portrait > .wrap { row-gap: 0; }
.hero--portrait .pt-card { overflow: clip; }   /* not a scroll box: a focused button or find-in-page cannot slide the portrait under the nav */
.hero--portrait .pt-card { margin-inline: calc((100% - 100vw) / 2); --edge: max(var(--gut), (100% - var(--container)) / 2); }
.hero--portrait .hero__media > picture > img.pt-card__pic { object-position: 100% 16%; }
.pt-card__copy { position: relative; z-index: 2; height: 100%; box-sizing: border-box; width: 58%;
  display: flex; flex-direction: column; justify-content: space-between; gap: 28px; padding: clamp(32px, 3.4vw, 48px) clamp(32px, 3.4vw, 48px) clamp(32px, 3.4vw, 48px) var(--edge); }
.pt-card__words { display: grid; gap: var(--s-5); margin-block: auto; }
.pt-card__words > .btn-row { margin-top: var(--s-2); }
.hero--portrait h1 { font-size: calc(var(--ly-h1) * 1.04); line-height: .98; max-width: 11ch; }
.hero--portrait .hero__lead { max-width: 44ch; color: color-mix(in oklab, var(--ink) 82%, var(--bg)); }
/* the light (the user's ask, 4 Dec: "glass, orange a bit blur, not black, some pattern"): soft orange glows
   behind the words, a warm tint that lifts the black, and the logo's arc as a pattern rippling out of the glow */
.hero--portrait .pt-card::before, .hero--portrait .pt-card::after { content: ""; position: absolute; z-index: 1; pointer-events: none; }
.hero--portrait .pt-card::before { inset: -12%; filter: blur(36px);
  background:
    radial-gradient(50% 62% at 2% 102%, rgb(247 147 26 / .66), transparent 70%),
    radial-gradient(38% 46% at 24% -4%, rgb(255 166 64 / .38), transparent 72%),
    radial-gradient(30% 38% at 52% 80%, rgb(247 120 26 / .24), transparent 70%),
    linear-gradient(90deg, rgb(96 54 24 / .62), rgb(96 54 24 / .3) 44%, transparent 64%); }
.hero--portrait .pt-card::after { inset: 0;
  background: repeating-radial-gradient(circle at 0% 100%, rgb(255 236 214 / .12) 0 1px, transparent 1.5px 30px);
  -webkit-mask-image: radial-gradient(75% 95% at 0% 100%, #000 15%, transparent 78%); mask-image: radial-gradient(75% 95% at 0% 100%, #000 15%, transparent 78%); }
/* the client dock (the user's ask, 11 Dec): six client app icons with their names under the buttons;
   no pane round them since 13 Dec (the user: "box inside box"), the icons sit on the hero's ground */
.pt-dock { display: flex; flex-wrap: wrap; gap: 14px 26px; margin: var(--s-3) 0 0; padding: 0; list-style: none; }
.pt-dock a { display: grid; justify-items: center; gap: 7px; color: var(--ink); text-decoration: none; font: 500 13px/1.25 var(--font-text); border-radius: 14px; }
.pt-dock__logo { width: 46px; height: 46px; box-sizing: border-box; border-radius: 14px; object-fit: contain; background: #fff;
  box-shadow: 0 0 0 1px rgb(255 255 255 / .14), 0 10px 18px -10px rgb(0 0 0 / .7); transition: transform var(--dur) var(--ease); }
.pt-dock__logo--pad { padding: 5px; }
.pt-dock a > span { white-space: nowrap; }
@media (hover: hover) and (pointer: fine) { .pt-dock a:hover > .pt-dock__logo { transform: translateY(-3px); } .pt-dock a:hover > span { color: var(--brand-orange); } }
.pt-dock a:active > .pt-dock__logo { transform: translateY(1px) scale(.97); }
.pt-dock a:focus-visible { outline: 2px solid var(--brand-orange); outline-offset: 4px; }
/* glass: the second button, the dock and the reel are frosted panes over the glow */
/* (the glass edge is an inner line, not a border: the page keeps one secondary look, a tinted pill) */
.hero--portrait .pt-card .btn--secondary { background: rgb(255 255 255 / .12); border-color: transparent; color: var(--ink); text-decoration: none;
  -webkit-backdrop-filter: blur(14px) saturate(150%); backdrop-filter: blur(14px) saturate(150%); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .24), inset 0 1px 0 rgb(255 255 255 / .16); }
.hero--portrait .pt-card .btn--secondary:hover { background: rgb(255 255 255 / .18); border-color: transparent; }
/* the third button: SEO Check, my free tool, with an orange "Free" tag */
.btn--seo { gap: 10px; padding-left: 8px; }
.btn--seo > .btn__free { display: inline-flex; align-items: center; height: 26px; padding: 0 10px; border-radius: 999px; background: var(--brand-orange); color: #12151b; font-size: var(--t-small); font-weight: 600; letter-spacing: .01em; }
.btn--seo > .out { width: 11px; height: 11px; opacity: .8; }
.btn--seo > .seo-short { display: none; }
.pt-card__facts { display: flex; margin: 0; width: fit-content; }
.pt-card__facts > div { display: grid; gap: 2px; padding-inline: 24px; border-left: 1px solid rgb(255 255 255 / .22); }
.pt-card__facts > div:first-child { padding-left: 0; border-left: 0; }
.pt-card__facts dt { font-size: var(--t-small); color: color-mix(in oklab, var(--ink) 80%, transparent); }
.pt-card__facts dd { margin: 0; font-weight: 500; }
.pt-reel { position: absolute; z-index: 3; right: var(--edge); bottom: clamp(32px, 3.4vw, 48px);
  display: flex; align-items: center; gap: 14px; padding: 6px 6px 6px 22px; border: 1px solid rgb(255 255 255 / .26); border-radius: 999px;
  background: linear-gradient(135deg, rgb(255 255 255 / .16), rgb(255 255 255 / .06)); -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .14), 0 18px 36px -22px rgb(0 0 0 / .6);
  color: var(--ink); font: 500 var(--t-body)/1.2 var(--font-text); text-align: left; cursor: pointer;
  transition: transform var(--dur) var(--ease), border-color var(--dur) var(--ease); }
.pt-reel__label { display: grid; gap: 2px; padding-right: 4px; }
.pt-reel__label small { font-size: var(--t-small); font-weight: 400; color: var(--muted); }
.pt-reel__disc { display: grid; place-items: center; width: 44px; height: 44px; margin-left: 6px; border-radius: 50%; background: var(--brand-orange); color: #12151b; }
.pt-reel__disc > svg { width: 15px; height: 15px; margin-left: 2px; }
@media (hover: hover) and (pointer: fine) { .pt-reel:hover { transform: translateY(-2px); border-color: color-mix(in oklab, var(--ink) 40%, transparent); } }
.pt-reel:active { transform: translateY(1px) scale(.985); }
.pt-reel:focus-visible { outline: 2px solid var(--brand-orange); outline-offset: 3px; }
/* shorter laptop windows: tighter words first, then the three facts step aside; the dock stays under the buttons */
@media (min-width: 1024px) and (max-height: 859px) { .pt-card__copy { padding-block: 32px; gap: 24px; } .pt-card__words { gap: var(--s-4); } .hero--portrait h1 { font-size: calc(var(--ly-h1) * .94); } }
@media (min-width: 1024px) and (max-height: 779px) { .pt-card__copy { padding-block: 24px; } .pt-card__facts { display: none; } }
@media (min-width: 1024px) and (max-height: 699px) { .pt-card__copy { padding-block: 20px; } .pt-card__words { gap: var(--s-3); } .hero--portrait h1 { font-size: calc(var(--ly-h1) * .8); } }
/* a tablet and a phone: the portrait on top, the words over its faded foot */
@media (max-width: 1023px) {
  .hero--portrait .hero__media > picture > img.pt-card__pic { height: 64%; top: 52px; object-position: 50% 6%;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 14%, #000 55%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 14%, #000 55%, transparent 100%); }
  .pt-card__copy { width: 100%; justify-content: flex-end; padding: 24px var(--edge) 32px; }
  /* the glow and the arcs sit under the words at the foot, below the portrait */
  .hero--portrait .pt-card::before { background:
    radial-gradient(72% 42% at 0% 104%, rgb(247 147 26 / .62), transparent 70%),
    radial-gradient(56% 30% at 100% 76%, rgb(255 166 64 / .3), transparent 70%),
    linear-gradient(0deg, rgb(96 54 24 / .62), rgb(96 54 24 / .24) 40%, transparent 58%); }
  .hero--portrait .pt-card::after { -webkit-mask-image: radial-gradient(110% 62% at 0% 100%, #000 15%, transparent 78%); mask-image: radial-gradient(110% 62% at 0% 100%, #000 15%, transparent 78%); }
  .pt-card__words { margin-block: 0; gap: var(--s-4); }
  .hero--portrait h1 { font-size: var(--ly-h1); max-width: none; }
  .hero--portrait .hero__lead { font-size: 16px; }
  .pt-card__facts { display: none; }
  .pt-reel { top: 16px; right: var(--edge); bottom: auto; padding: 6px 6px 6px 16px; gap: 8px; }
  .pt-reel__label small { display: none; }
  .pt-reel__disc { width: 36px; height: 36px; margin: 0; }
}
/* a phone: the portrait keeps its size and the words start under the face; the dock is one row of six */
@media (max-width: 639px) {
  .hero--portrait .hero__media > picture > img.pt-card__pic { height: 118vw; /* fades sooner: the headline sits over the white collar */
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 14%, #000 44%, rgb(0 0 0 / .42) 62%, transparent 92%); mask-image: linear-gradient(to bottom, transparent 0, #000 14%, #000 44%, rgb(0 0 0 / .42) 62%, transparent 92%); }
  .pt-card__copy { padding-top: 81vw; }
  /* the two actions side by side (the SEO one says "SEO check"), then the six clients on one line */
  .pt-card__words { gap: var(--s-6); }
  .pt-card__words > .btn-row { flex-direction: row; flex-wrap: wrap; align-items: stretch; gap: 10px; }
  .pt-card__words > .btn-row > .btn { flex: 1 1 auto; width: auto; min-width: 0; justify-content: center; font-size: 15px; padding-inline: 14px; }
  .pt-card__words > .btn-row > .btn--primary > .m-arrow { display: none; }   /* side by side there is no room for the disc */
  .pt-card__words > .btn-row > .btn--seo { gap: 8px; padding-left: 6px; }
  .pt-card__words > .btn-row > .btn--seo > .btn__free { height: 24px; padding: 0 8px; }
  .btn--seo > .seo-long { display: none; }
  .btn--seo > .seo-short { display: inline; }
  .pt-dock { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px 4px; margin-top: var(--s-2); }
  .pt-dock > li { display: grid; justify-items: center; }
  .pt-dock a { gap: 6px; font-size: clamp(10px, 2.9vw, 12px); }
  .pt-dock__logo { width: clamp(36px, 11vw, 44px); height: clamp(36px, 11vw, 44px); border-radius: 12px; }
}
/* a short tablet (768x1024): the portrait moves up so the headline starts under the chin */
@media (min-width: 640px) and (max-width: 1023px) and (max-height: 1100px) {
  .hero--portrait .hero__media > picture > img.pt-card__pic { top: 0;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 5%, #000 55%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 5%, #000 55%, transparent 100%); }
}
@media (min-width: 640px) and (max-width: 1023px) { .pt-card__copy { padding: 40px var(--edge); } .hero--portrait .hero__lead { font-size: var(--ly-lead); max-width: 52ch; } }
/* the reel: a dialog over the page, the film at 16:9 */
.reel-dialog { padding: 0; border: 0; border-radius: 16px; overflow: hidden; background: #000; width: min(92vw, calc(84svh * 16 / 9)); max-width: none; }
.reel-dialog::backdrop { background: rgb(10 12 16 / .82); }
.reel-dialog video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #000; }
.reel-dialog form { position: absolute; top: 12px; right: 12px; z-index: 2; margin: 0; }
.reel-dialog__close { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: rgb(255 255 255 / .9); color: #12151b; cursor: pointer; }
.reel-dialog__close > svg { width: 14px; height: 14px; }
${APP_CSS}
/* #app: the mobile app (the user's ask, 11 Dec): the words left, its enquiries and its email right */
.app-row > .app-copy { grid-column: 1 / span 6; display: flex; flex-direction: column; gap: var(--s-6); min-width: 0; }
.app-row > .app-stage { grid-column: 7 / -1; }
.app-get { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--s-4) var(--s-5); margin-top: auto; }
.app-get .ask > img { border-radius: 14px; background: none; }
.app-get .ask { padding-left: 14px; }
@media (min-width: 1024px) { .app-row { height: 100%; align-items: stretch; } }
@media (max-width: 1023px) {
  .app-row > .app-copy, .app-row > .app-stage { grid-column: 1 / -1; }
  .app-row > .app-stage { aspect-ratio: 4 / 3; margin-top: var(--s-6); }
}
@media (max-width: 639px) { .app-row > .app-stage { aspect-ratio: 1 / 1; } }
/* #services: the hierarchy in the accent (the user's ask, 4 Dec): a number and each build's name in the
   orange, its line in a softer ink, the clients muted under their own logos */
#services .rows { counter-reset: svc; }
#services .rows > li { counter-increment: svc; grid-template-columns: 2.2em minmax(0, 1fr) auto; }
@media (min-width: 640px) { #services .rows > li { padding-block: 13px; } #services .rows > li:first-child { padding-top: 0; } }
/* six rows (business automation joined 15 Dec): a little closer on a desktop, so the list ends inside its one screen */
@media (min-width: 1280px) { #services .rows > li { padding-block: 8px; } #services .rows > li:first-child { padding-top: 0; } }
#services .rows > li::before { content: counter(svc, decimal-leading-zero); grid-column: 1; grid-row: 1 / span 2;
  font: italic 400 22px/1.15 var(--font-accent); color: var(--accent); }
#services .rows__name { grid-column: 2; grid-row: 1; }
#services .rows > li > p { grid-column: 2; color: color-mix(in oklab, var(--ink) 74%, var(--bg)); }
#services .rows__name .link { color: color-mix(in oklab, var(--accent) 82%, var(--ink)); text-decoration-color: color-mix(in oklab, var(--accent) 40%, transparent); }
#services .rows__name .link:hover { text-decoration-color: var(--accent); }
#services [data-peek-to] .rows__name::after { background: var(--accent); }
#services [data-peek-to].is-on { border-bottom-color: var(--accent); }
#services .section-head .link { color: var(--accent); }
#services .who { grid-column: 3; grid-row: 1 / span 2; display: grid; justify-items: end; align-content: start; gap: 6px; }
.who__logos { display: flex; gap: 8px; }
.who__link { position: relative; display: block; flex: none; border-radius: 11px; transition: transform var(--dur) var(--ease); }
.who__link::after { content: ""; position: absolute; inset: -6px -4px; } /* a 44px tap target */
@media (hover: hover) and (pointer: fine) { .who__link:hover { transform: translateY(-2px); } }
.who__link:active { transform: translateY(1px) scale(.97); }
.who__link:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.who__logo { display: block; width: 36px; height: 36px; border-radius: 11px; object-fit: contain; background: #fff;
  box-shadow: 0 0 0 1px var(--line), 0 8px 16px -10px rgb(18 21 27 / .4); }
.who__logo--pad { padding: 5px; }
.who__names { font-size: var(--t-small); color: var(--muted); text-align: right; }
/* a phone: the clients go under the line (logos, then names), so the words keep the full column */
@media (max-width: 639px) {
  #services .rows > li { grid-template-columns: 1.9em minmax(0, 1fr) auto; }
  #services .rows > li::before { font-size: 19px; }
  #services .rows > li > p { grid-column: 2 / -1; }
  #services .who { grid-column: 3; grid-row: 1; align-self: start; max-width: none; }
  #services .who__logos, .who__logo { flex: none; }
  #services .who__names { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .who__logo { width: 32px; height: 32px; border-radius: 9px; }
}
/* #about: the statement lights up word by word; four real numbers under it, then the tools */
#about .mo-wh__text { margin-top: var(--s-6); font-size: clamp(26px, 2.5vw + 10px, 46px); line-height: 1.14; max-width: 1120px; }
.about-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: var(--gutter); row-gap: var(--s-6); margin: var(--s-8) 0 0; }
.about-stats > div { display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: var(--s-2); padding-top: var(--s-4); border-top: 1px solid var(--line); }
.about-stats dd { margin: 0; font: var(--display-weight) clamp(48px, 3.4vw + 26px, 84px)/1 var(--font-display); letter-spacing: var(--display-tracking-xl); }
.about-stats dt { font-size: var(--t-body); color: var(--muted); }
.about-foot { display: grid; justify-items: start; gap: var(--s-5); margin-top: var(--s-8); }
.about-foot > .ic-chip-row { max-width: 860px; }
@media (max-width: 767px) { .about-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } #about .mo-wh__text { margin-top: var(--s-5); } .about-stats, .about-foot { margin-top: var(--s-7); } }
${GRAPHICS_CSS}
${REVIEWS_CSS}`;
function home() {
  const p = '';
  // the clients' sites; my own products (own: true) and the app have their own sections
  const clients = projects.filter((x) => !x.own && !x.app && !x.more);
  // client work outside tourism (more: true): its own row under the safari grid
  const moreTiles = projects.filter((x) => x.more).map((x) => tile(p, x));
  const app = projects.find((x) => x.app);
  const seo = projects.find((x) => x.slug === 'seo-check');
  const tiles = clients.map((x) => tile(p, x));
  // what I build: each row opens its service page, the window shows a page built that way
  const label = Object.fromEntries([...services, industryPage].map((s) => [s.slug, s.label]));
  const kinds = [
    { key: 'tours', src: 'zv-safaris', host: 'zuvoyra.com', alt: 'Zuvoyra Tanzania safari tours page with lions on a road', href: 'safari-website-design/', name: label['safari-website-design'], line: 'Tours, stays and destination guides from one admin, in up to 16 languages.', who: 'Goldfinch, Key2Africa', logos: ['goldfinch', 'key2africa'] },
    { key: 'planner', src: 'k2a-plan', host: 'key2africasafaris.com', alt: 'Key2Africa trip planner choosing destination countries', href: 'safari-website-design/#planners', name: 'Trip planners and quote forms', line: 'Step-by-step planners that send the whole trip brief to your team.', who: 'Key2Africa, Emnel', logos: ['key2africa', 'emnel'] },
    { key: 'villa', src: 'pz-rooms', host: 'kilimanjaropazurivilla.com', alt: 'Kilimanjaro Pazuri rooms and rates page', href: 'hotel-website-design/', name: label['hotel-website-design'], line: 'Room pages with nightly rates, a gallery and an enquiry inbox.', who: 'Kilimanjaro Pazuri', logos: ['pazuri'] },
    { key: 'blog', src: 'zm-blog', host: 'tanzaniasafari.tours', alt: 'Zamunda safari travel guide blog', href: 'website-redesign/', name: label['website-redesign'], line: 'Old pages and blog posts carried over from Wix, then edited in your own admin.', who: 'Zamunda', logos: ['zamunda'] },
    { key: 'apps', src: 'sc-report', host: 'seo.pastatrade101.com', alt: 'SEO Check report for pastatrade101.com: Technical SEO Health 99 out of 100, Strong foundation', href: 'web-app-development/', name: label['web-app-development'], line: 'Dashboards over your own data, staff sign-in, reports and an admin your team runs.', who: 'SEO Check, Makutano Sites', logos: ['pastory-joseph'] },
    { key: 'auto', src: 'mk-reply', host: 'Makutano Sites app', alt: 'Makutano Sites reply sheet: a first answer written in the traveller’s language, ready to send by WhatsApp or email', href: 'business-automation/', name: label['business-automation'], line: 'Enquiries answered faster, leads followed up and your tools connected.', who: 'Makutano Sites', logos: ['makutano-sites'] },
  ];
  const jsonld = ld({ '@graph': [
    { '@type': 'FAQPage', '@id': `${SITE}/#questions`, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) },
  ] });
  const html = `${head({ p, title: `Website design and development in Tanzania · ${person.name}`, page: '', description: HOME_DESCRIPTION, moments: ['word-highlight'], css: `${peekHosts('services', kinds)}
${homeCss}`, jsonld })}
<body>
<!-- type: service
     deal: hero film, nav nav-centre, close close-type, footer footer-columns (footer-visit re-dealt: no address),
     rhythm dark-band, buttons arrow, mark arc
     moments: word-highlight (#about)
     restyle 4 Dec: hero portrait (the suit photograph) on a dark card, pill buttons, pill nav -->
${nav(p, '')}

<main id="top">
  <section class="hero hero--portrait" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text hero__in">
      <div class="hero__media hero__fill ground-inverse pt-card">
        <picture><source media="(max-width: 1023px)" srcset="media/portrait-hero-sm.jpg 900w, media/portrait-hero.jpg 1500w" sizes="100vw"><img class="pt-card__pic" src="media/portrait-wide.jpg" alt="${esc(person.name)}, web designer and developer in Tanzania, in a navy suit and tie" width="2200" height="1600" fetchpriority="high"></picture>
        <div class="pt-card__copy">
          <div class="pt-card__words">
            <h1 id="hero-h">Web designer and developer in <em>Tanzania</em></h1>
            <p class="hero__lead">I’m ${esc(person.name)}, a web developer in Dodoma and Arusha. I build websites, web apps and automations for businesses across Tanzania.</p>
            <div class="btn-row"><a class="btn btn--primary" href="contact/#quote">${MAIN}${arrow}</a><a class="btn btn--secondary btn--seo" href="${seo.url}" target="_blank" rel="noopener" aria-label="Free: check your site’s SEO with ${esc(seo.name)} (opens ${esc(seo.host)})"><span class="btn__free" aria-hidden="true">Free</span><span class="seo-long">Check your site’s SEO</span><span class="seo-short" aria-hidden="true">SEO check</span>${OUT}</a></div>
            ${dock(p)}
          </div>
          <dl class="pt-card__facts">
            <div><dt>Experience</dt><dd data-m-count>7 years</dd></div>
            <div><dt>Live sites</dt><dd data-m-count>${projects.filter((x) => !x.app).length}</dd></div>
            <div><dt>Websites</dt><dd>${esc(PRICE.business)}</dd></div>
          </dl>
        </div>
        <button class="pt-reel" type="button" data-play data-reel aria-haspopup="dialog">
          <span class="pt-reel__label">Play the reel<small>Seven sites, 0:32</small></span>
          <span class="pt-reel__disc"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 2.6v12.8c0 .8.9 1.3 1.6.9l10.3-6.4c.6-.4.6-1.3 0-1.7L6.1 1.7c-.7-.4-1.6.1-1.6.9Z" fill="currentColor"/></svg></span>
        </button>
      </div>
    </div></div>
    <dialog class="reel-dialog" aria-label="Reel: seven sites by ${esc(person.name)}">
      <form method="dialog"><button class="reel-dialog__close" aria-label="Close the reel"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></form>
      <video controls playsinline preload="none" poster="${busted('media/reel-poster.jpg')}" src="${busted('media/reel.mp4')}"></video>
    </dialog>
  </section>

  <section class="section" id="work" style="--hm: 2" aria-labelledby="work-h">
    <div class="wrap">
      <div class="section-head section-head--row">
        <div><h2 id="work-h">Safari company websites in Tanzania</h2></div>
        <p>Five tour operators and one villa. All six sites are live; I built them and I keep them running.</p>
      </div>
      <div class="work-rows">
        <div class="grid">${tiles.slice(0, 3).join('')}
        </div>
        <div class="grid">${tiles.slice(3).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="more-work" aria-labelledby="more-work-h">
    <div class="wrap">
      <div class="section-head section-head--row">
        <div><h2 id="more-work-h">Websites and web apps beyond safari</h2></div>
        <p>A website for a talent organisation and an online learning platform. Both are live; I built them and I keep them running.</p>
      </div>
      <div class="work-rows">
        <div class="grid">${moreTiles.join('')}
        </div>
      </div>
    </div>
  </section>

${graphicsSection()}

${reviewsSection()}

  <section class="section" id="app" aria-labelledby="app-h">
    <div class="wrap">
      <div class="grid app-row">
        <div class="app-copy">
          <div class="section-head"><h2 id="app-h">${esc(app.h1)}</h2><p>${esc(app.home.line)}</p></div>
          <ul class="rows">${rowsOf(app.home.rows, p)}
          </ul>
          <div class="app-get"><a class="link" href="work/${app.slug}/">See how the app works</a><a class="ask" href="${app.url}" target="_blank" rel="noopener" aria-label="Makutano Sites on the App Store (opens in a new tab)"><img src="media/logos/${app.slug}.png" alt="" width="192" height="192" loading="lazy"><span><strong>${esc(app.name)}</strong>Free on the App Store</span></a></div>
        </div>
        <div class="app-stage">${appShots(p, app.home.shots)}</div>
      </div>
    </div>
  </section>


  <section class="section" id="seo-check" aria-labelledby="seo-check-h">
    <div class="wrap">
      <div class="grid grid--top">
        <div class="span-6 stack-6">
          <div class="section-head"><h2 id="seo-check-h">${esc(seo.h1)}</h2><p>${esc(seo.home.line)}</p></div>
          <ul class="rows">${rowsOf(seo.home.rows, p)}
          </ul>
          <p class="pt-links"><a class="link" href="work/${seo.slug}/">Read the case study</a>${liveLink(seo)}</p>
        </div>
        ${mockFig(p, seo.mock.home, 'span-6 start-7', false)}
      </div>
    </div>
  </section>

  <section class="section" id="services" style="--hm: 2" aria-labelledby="services-h">
    <div class="wrap">
      <div class="section-head"><h2 id="services-h">Websites, web apps and automation</h2><p>Six kinds of work for businesses in Tanzania, each one live for a client or on my own platform. <a class="link" href="industries/">${esc(label.industries)}</a></p></div>
      <div class="grid grid--top" data-peek>
        <ul class="rows span-6">${kinds.map((k) => `
          <li data-peek-to="${k.key}"><span class="rows__name"><a class="link" href="${k.href}">${esc(k.name)}</a></span><p>${esc(k.line)}</p><span class="rows__value who"><span class="who__logos">${k.logos.map((l) => `<a class="who__link" href="${p}work/${logoProject(l).slug}/" aria-label="${esc(logoProject(l).name)} project"><img class="who__logo${LOGO_PAD.includes(l) ? ' who__logo--pad' : ''}" src="${p}${logoFile(l)}" alt="" width="36" height="36" loading="lazy"></a>`).join('')}</span><span class="who__names">${esc(k.who)}</span></span></li>`).join('')}
        </ul>
        <div class="frame frame--photo frame--shot browser span-6 start-7" data-host="${kinds[0].host}">${kinds.map((k, i) => `
          <img class="frame__img" data-peek-for="${k.key}" src="${shot(p, k.src, true)}" alt="${esc(k.alt)}" width="1600" height="2000"${i ? ' hidden' : ''}>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="prices" style="--hm: 2" aria-labelledby="prices-h">
    <div class="wrap">
      <div class="section-head section-head--row"><div><h2 id="prices-h">${esc(prices.h2)}</h2><p>${esc(prices.line)}</p></div><p class="plans__costs">${esc(prices.costs)}</p></div>
      <div class="grid grid--top plans">${prices.cards.map((c, i) => `
        <article class="card card--plan span-4${c.badge ? ' is-featured ground-inverse' : ''}" aria-labelledby="plan-${i}-h">
          <div class="plan__top"><h3 id="plan-${i}-h">${esc(c.name)}</h3>${c.badge ? `<span class="badge">${esc(c.badge)}</span>` : ''}</div>
          <p class="plan__who">${esc(c.who)}</p>
          <p class="plan__price"><span>From TZS</span>${esc(c.price.replace('From TZS ', ''))}</p>
          <a class="btn ${c.badge ? 'btn--primary' : 'btn--secondary'}" href="contact/#quote" aria-label="${MAIN} for a ${esc(c.name.toLowerCase())}">${MAIN}${c.badge ? arrow : ''}</a>
          <div class="plan__lists">
            <p class="plan__label" id="plan-${i}-in">Included</p>
            <ul class="checks" aria-labelledby="plan-${i}-in">${c.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${c.extras ? `
            <p class="plan__label plan__label--extra" id="plan-${i}-ex">Optional extras <span>Quoted separately</span></p>
            <ul class="extras" aria-labelledby="plan-${i}-ex">${c.extras.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${c.note ? `
            <p class="plan__note">${esc(c.note)}</p>` : ''}
          </div>
          <p class="plan__text">${esc(prices.plans.find(([n]) => n === c.name)[1])}</p>
          <a class="link plan__link" href="${c.link[0]}">${esc(c.link[1])}</a>
        </article>`).join('')}
      </div>
    </div>
  </section>

  <section class="section" id="questions" style="--hm: 2" aria-labelledby="questions-h">
    <div class="wrap">
      <div class="section-head section-head--row">
        <div><h2 id="questions-h">Questions about a new website</h2><p>What a site includes, who updates it, and how a quote works.</p></div>
        <a class="ask" href="contact/#quote"><img src="media/portrait-sq.jpg" alt="" width="240" height="240" loading="lazy"><span><strong>Another question?</strong>Ask it in the quote form</span></a>
      </div>
      <ol class="faq faq--cards">${faq.map(([q, a], n) => `
        <li class="faq__item"><span class="faq__n">${String(n + 1).padStart(2, '0')}</span><h3>${esc(q)}</h3><p>${fill(a, p)}</p></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="section" id="about" data-moment="word-highlight" aria-labelledby="about-h">
    <div class="wrap">
      <h2 id="about-h">${esc(person.name)}, web developer in Dodoma and Arusha</h2>
      <p class="mo-wh__text">For seven years I have taken sites from the first layout to the server they run on: SvelteKit pages, an API, a Postgres database and <strong>an admin your team uses every day.</strong></p>
      <dl class="about-stats">
        <div><dt>Itineraries on Zuvoyra</dt><dd data-m-count>102</dd></div>
        <div><dt>Languages on Key2Africa</dt><dd data-m-count>16</dd></div>
        <div><dt>I work in English and Kiswahili</dt><dd data-m-count>2</dd></div>
        <div><dt>Studied</dt><dd>BSc ICT</dd></div>
      </dl>
      <div class="about-foot">
        <div class="ic-chip-row">${['svelte-kit', 'typescript', 'tailwindcss', 'nodejs', 'express', 'laravel', 'rust', 'postgres', 'supabase', 'docker', 'flutter', 'python', 'claude', 'photoshop', 'after-effects'].map((id) => chip(p, id)).join('')}</div>
        <p><a class="link" href="about/">Read about how I work</a></p>
      </div>
    </div>
  </section>
</main>

${footer(p)}
<script>
// the reel: the hero's card opens it in a dialog; closing it (the button, Esc or a click outside) stops the film
{ const d = document.querySelector('.reel-dialog'), v = d && d.querySelector('video'), b = document.querySelector('[data-reel]');
  if (d && v && b) {
    b.addEventListener('click', () => { d.showModal(); v.play().catch(() => {}); });
    d.addEventListener('close', () => v.pause());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  } }
</script>
${withGraphics(p, withReviews(p, scripts(p)))}`;
  write('index.html', html);
}

/* ------------------------------------------------------------------ case studies */
// a phone: #built grows with its content; two projects need a nudge to stay one or two whole screens
const CASE_PHONE_CSS = {
  emnel: '@media (max-width: 639px) { #built { --hm: 2; } }',
};
function caseStudy(x, i) {
  const p = '../../';
  const next = projects[(i + 1) % projects.length];
  const crumbs = projectCrumbs(x);
  const html = `${head({ p, title: `${x.name}: ${x.kind} by ${person.name}`, description: x.description || x.lead, page: `work/${x.slug}/`, moments: ['picture-develops'], css: CASE_PHONE_CSS[x.slug] || '', crumbs, mainId: `${SITE}/work/${x.slug}/#work`, jsonld: workLd(x) })}
<body>
<!-- type: service; case study. deal as the home page; hero split (6/6); moment picture-develops (#built) -->
${nav(p, '')}

<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap">
      ${crumbsNav(p, crumbs)}
      <div class="hero-text grid hero-split">
        <div class="hero-copy span-6">
          <h1 id="hero-h">${esc(x.h1)}</h1>
          <p class="t-lead">${esc(x.lead)}</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="${p}contact/#quote">${MAIN}${arrow}</a>
            <a class="btn btn--secondary" href="${x.url}" target="_blank" rel="noopener">${esc(x.linkLabel || 'See the live site')}${OUT}</a>${x.video ? `
            <a class="btn btn--secondary btn--video" href="${x.video.url}" target="_blank" rel="noopener" aria-label="Watch the ${esc(x.name)} video on YouTube (opens in a new tab)"><span class="btn__play" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M4.5 2.6v12.8c0 .8.9 1.3 1.6.9l10.3-6.4c.6-.4.6-1.3 0-1.7L6.1 1.7c-.7-.4-1.6.1-1.6.9Z" fill="currentColor"/></svg></span>${esc(x.video.label)}</a>` : ''}
          </div>
          <dl class="hero-facts">${x.facts.map(([k, v]) => `
            <div><dt>${esc(k)}</dt>${factDd(k, v)}</div>`).join('')}
          </dl>
        </div>
        ${x.mock ? mockFig(p, x.mock.hero, 'hero-visual span-6 start-7', true) : `<div class="hero-visual frame frame--photo browser span-6 start-7" data-host="${esc(x.host)}">
          <img class="frame__img" src="${shot(p, x.hero.src, 'hero')}" alt="${esc(x.hero.alt)}" width="1280" height="2560" fetchpriority="high">
        </div>`}
      </div>
    </div>
  </section>

  <section class="section g2" id="built" aria-labelledby="built-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head"><h2 id="built-h">${esc(x.featuresH)}</h2><p>${esc(x.featuresLead)}</p></div>
        <div class="grid grid--top fill">
          <ul class="rows span-6">${x.features.slice(0, 3).map(([n, t]) => `
            <li><span class="rows__name">${esc(n)}</span><p>${esc(t)}</p></li>`).join('')}
          </ul>
          <figure class="develop browser span-6 start-7" data-host="${esc(x.host)}" data-moment="picture-develops"><img src="${shot(p, x.develop.src, true)}" alt="${esc(x.develop.alt)}" width="1600" height="2000" loading="lazy"></figure>
        </div>
      </div>
      <div class="grid grid--top">
        <div class="span-6 stack-6">
          <ul class="rows">${x.features.slice(3).map(([n, t]) => `
            <li><span class="rows__name">${esc(n)}</span><p>${esc(t)}</p></li>`).join('')}
          </ul>
          <div class="ic-chip-row">${x.tools.map((id) => chip(p, id)).join('')}</div>
        </div>
        <div class="span-6 start-7">${phones(p, PHONES[x.slug])}</div>
      </div>
    </div>
  </section>

  <section class="section" id="pages" aria-labelledby="pages-h">
    <div class="wrap">
      <div class="section-head"><h2 id="pages-h">${esc(x.pairH)}</h2><p>${esc(x.pairLead)}</p></div>
      <div class="grid">${x.pair.map((s) => `
        <div class="frame frame--photo frame--shot browser span-6" data-host="${esc(x.host)}"><img class="frame__img" src="${shot(p, s.src)}" alt="${esc(s.alt)}" width="1600" height="1000" loading="lazy"></div>`).join('')}
      </div>
      <p class="next-link">${(related[x.slug] || []).map(([href, text]) => `<a class="link" href="${p}${href}">${esc(text)}</a>`).join('')}<a class="link" href="${p}work/${similarTo(x, next).slug}/">Similar work: ${esc(similarTo(x, next).name)}</a><a class="link" href="${p}work/${next.slug}/">Next project: ${esc(next.name)}</a></p>
    </div>
  </section>
</main>

${footer(p)}
${scripts(p)}`;
  write(`work/${x.slug}/index.html`, html);
}

/* ------------------------------------------------------------------ about */
// a phone app's page: the same three sections as a case study, its pictures phone screens instead of browser windows
const appCss = `${APP_CSS}
.hero-split > .app-stage { height: 100%; }
#built .app-pair { display: flex; align-items: flex-start; gap: var(--gutter); }
/* three tall screens in one wide panel: their heads show, the panel's foot cuts them */
.app-screens { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; height: min(508px, calc(100svh - 392px)); min-height: 360px; padding-bottom: 0; }
.app-screens > .app-shot { width: min(100%, 300px); justify-self: center; }
@media (max-width: 1023px) { .hero-split > .app-stage { flex: 1 1 0; min-height: 240px; height: auto; } }
@media (max-width: 639px) { #built .develop { aspect-ratio: 8 / 7; } }
/* a tablet and a small laptop: both groups keep their own height, so nothing overlaps and no blank is left under them */
@media (min-width: 640px) and (max-width: 1279px) {
  #built { --hm: 1; height: auto; min-height: 0; }
  #built > .wrap { display: flex; flex-direction: column; row-gap: var(--s-7); height: auto; }
  #built > .wrap > *, #built .group > .grid { flex: none; height: auto; }
  #built .group > .grid > .develop { aspect-ratio: 8 / 7; height: auto; margin-top: 0; }
}
/* a phone: two screens side by side, then the dark one at the panel's full width, cut by its foot */
@media (max-width: 639px) {
  .app-screens { grid-template-columns: repeat(2, minmax(0, 1fr)); height: auto; min-height: 0; row-gap: 16px; }
  .app-screens > .app-shot { width: 100%; }
  .app-screens > .app-shot:nth-child(3) { grid-column: 1 / -1; aspect-ratio: 750 / 640; border-bottom: 0; border-radius: 28px 28px 0 0; }
}
`;
function appStudy(x, i) {
  const p = '../../';
  const next = projects[(i + 1) % projects.length];
  const crumbs = projectCrumbs(x);
  const jsonld = ld({ '@type': 'MobileApplication', '@id': `${SITE}/work/${x.slug}/#work`, mainEntityOfPage: `${SITE}/work/${x.slug}/`, name: x.name, description: x.lead, operatingSystem: 'iOS', applicationCategory: 'BusinessApplication', url: x.url,
    image: `${SITE}/media/logos/${x.slug}.png`, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, creator: { '@id': PERSON_ID } });
  const html = `${head({ p, title: `${x.name}: ${x.kind} by ${person.name}`, description: x.description || x.lead, page: `work/${x.slug}/`, moments: ['picture-develops'], css: appCss, jsonld, crumbs, mainId: `${SITE}/work/${x.slug}/#work` })}
<body>
<!-- type: service; case study of a phone app. hero split; moment picture-develops (#built) -->
${nav(p, '')}

<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap">
      ${crumbsNav(p, crumbs)}
      <div class="hero-text grid hero-split">
        <div class="hero-copy span-6">
          <h1 id="hero-h">${esc(x.h1)}</h1>
          <p class="t-lead">${esc(x.lead)}</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="${p}contact/#quote">${MAIN}${arrow}</a>
            <a class="btn btn--secondary" href="${x.url}" target="_blank" rel="noopener">${esc(x.linkLabel)}${OUT}</a>
          </div>
          <dl class="hero-facts">${x.facts.map(([k, v]) => `
            <div><dt>${esc(k)}</dt>${factDd(k, v)}</div>`).join('')}
          </dl>
        </div>
        <div class="hero-visual app-stage span-6 start-7">${appShots(p, x.heroShots, true)}</div>
      </div>
    </div>
  </section>

  <section class="section g2" id="built" aria-labelledby="built-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head"><h2 id="built-h">${esc(x.featuresH)}</h2><p>${esc(x.featuresLead)}</p></div>
        <div class="grid grid--top fill">
          <ul class="rows span-6">${rowsOf(x.features.slice(0, 3), p)}
          </ul>
          <figure class="develop span-6 start-7" data-moment="picture-develops"><img src="${shot(p, x.develop.src, true)}" alt="${esc(x.develop.alt)}" width="1600" height="2000" loading="lazy"></figure>
        </div>
      </div>
      <div class="grid grid--top">
        <div class="span-6 stack-6">
          <ul class="rows">${rowsOf(x.features.slice(3), p)}
          </ul>
          <div class="ic-chip-row">${x.tools.map((id) => chip(p, id)).join('')}</div>
        </div>
        <div class="span-6 start-7 app-pair">${appShots(p, x.builtShots)}</div>
      </div>
    </div>
  </section>

  <section class="section" id="pages" aria-labelledby="pages-h">
    <div class="wrap">
      <div class="section-head"><h2 id="pages-h">${esc(x.pairH)}</h2><p>${esc(x.pairLead)}</p></div>
      <div class="app-stage app-screens">${appShots(p, x.screens)}</div>
      <p class="next-link">${(related[x.slug] || []).map(([href, text]) => `<a class="link" href="${p}${href}">${esc(text)}</a>`).join('')}<a class="link" href="${p}work/${similarTo(x, next).slug}/">Similar work: ${esc(similarTo(x, next).name)}</a><a class="link" href="${p}work/${next.slug}/">Next project: ${esc(next.name)}</a></p>
    </div>
  </section>
</main>

${footer(p)}
${scripts(p)}`;
  write(`work/${x.slug}/index.html`, html);
}

function about() {
  const p = '../';
  const how = [
    ['Your words first', 'I build from your copy and photographs; every line on the Kilimanjaro Pazuri site comes from its brand deck. <a class="link" href="{p}work/pazuri/">See the Kilimanjaro Pazuri villa website</a>'],
    ['One codebase, front to back', 'SvelteKit pages, an Express or Fastify API and a Postgres database, all in TypeScript. <a class="link" href="{p}web-app-development/">Custom web apps and dashboards</a>'],
    ['An admin your team runs', 'Tours, rooms, prices and enquiries are edited by your staff, without a developer. <a class="link" href="{p}work/goldfinch/">See the Goldfinch safari website</a>'],
    ['Hosting you own', 'Docker on a VPS behind Caddy, on your domain, with photos on Supabase or Cloudflare R2.'],
    ['Graphics and video', 'Social graphics, thumbnails and promo videos in Photoshop and After Effects.'],
  ];
  const tools = [
    ['Websites and web apps', ['svelte-kit', 'typescript', 'tailwindcss', 'nodejs', 'express', 'fastify', 'laravel', 'rust']],
    ['Data and servers', ['postgres', 'supabase', 'docker', 'caddy', 'cloudflare', 'github']],
    ['Mobile apps, scripts and AI', ['flutter', 'python', 'claude']],
    ['Design and video', ['photoshop', 'indesign', 'after-effects', 'premiere']],
  ];
  const crumbs = [['About', 'about/']];
  const html = `${head({ p, title: `About ${person.name}: web designer and developer in Tanzania`, description: `${person.name} has designed and built websites, admins and booking tools for Tanzanian businesses for seven years, and runs the Pastatrade101 crypto platform.`, page: 'about/', moments: ['picture-develops'], css: `.hero-visual.develop { height: 100%; }\n${REVIEWS_CSS}`, crumbs, pageType: 'ProfilePage', mainId: PERSON_ID })}
<body>
<!-- type: service; about page. hero split (6/6) with picture-develops on the portrait -->
${nav(p, 'about')}

<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap">
      ${crumbsNav(p, crumbs)}
      <div class="hero-text grid hero-split">
        <div class="hero-copy span-6">
          <h1 id="hero-h">${esc(person.name)}, web designer and developer in Tanzania</h1>
          <p class="t-lead">For seven years I have designed and built websites and web apps, from the first layout to the server they run on. I studied ICT, and I run Pastatrade101, my own crypto platform.</p>
          <p class="hero-where">I work from Dodoma and Arusha, with clients across Tanzania and abroad. Most projects run online, by video call and WhatsApp, and I’m happy to meet at your office in either city.</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="${p}contact/#quote">${MAIN}${arrow}</a>
            <a class="btn btn--secondary" href="${p}#work">See the work</a>
          </div>
          <div class="hero-profile">
            <dl class="hero-facts">
              <div><dt>Experience</dt><dd data-m-count>7 years</dd></div>
              <div><dt>Based in</dt><dd>Tanzania</dd></div>
              <div><dt>Works in</dt><dd>English and Kiswahili</dd></div>
              <div><dt>Studied</dt><dd>BSc in ICT</dd></div>
            </dl>
            <div class="hero-stack"><p class="hero-stack__label">Main tools</p><div class="ic-chip-row">${['svelte-kit', 'typescript', 'nodejs', 'laravel', 'rust', 'postgres', 'docker', 'flutter', 'python', 'photoshop'].map((id) => chip(p, id, false)).join('')}</div></div>
          </div>
        </div>
        <figure class="hero-visual develop develop--portrait span-6 start-7" data-moment="picture-develops"><img src="${p}media/portrait.jpg" alt="${esc(person.name)}, web designer and developer in Dodoma and Arusha" width="1200" height="1600" fetchpriority="high"></figure>
      </div>
    </div>
  </section>

  <section class="section" id="how" aria-labelledby="how-h">
    <div class="wrap">
      <div class="section-head"><h2 id="how-h">How I work</h2><p>Each project is one person from design to launch, so nothing is lost between a designer and a developer.</p></div>
      <div class="grid grid--top">
        <ul class="rows span-6">${rowsOf(how, p)}
        </ul>
        <div class="frame frame--photo frame--shot browser span-6 start-7" data-host="goldfinch-adventures.com"><img class="frame__img" src="${shot(p, 'gf-home')}" alt="Goldfinch Adventures home page with a safari vehicle and the trip search bar" width="1600" height="1000" loading="lazy"></div>
      </div>
    </div>
  </section>

  <section class="section" id="tools" aria-labelledby="tools-h">
    <div class="wrap">
      <div class="grid grid--top">
        <div class="span-6 stack-6">
          <div class="section-head"><h2 id="tools-h">Tools I build with</h2><p>Seven years of projects on one stack, from the page to the server, plus the design and video work around it.</p></div>
          <div class="tool-groups">${tools.map(([name, ids]) => `
            <div class="tool-group"><p class="tool-group__name">${esc(name)}</p><div class="ic-chip-row">${ids.map((id) => chip(p, id)).join('')}</div></div>`).join('')}
          </div>
        </div>
        <div class="span-6 start-7">${phones(p, [['zv-home-m', 'Zuvoyra home page on a phone'], ['sc-report-m', 'SEO Check report on a phone']])}</div>
      </div>
    </div>
  </section>

${reviewsSection()}
</main>

${footer(p)}
${withReviews(p, scripts(p))}`;
  write('about/index.html', html);
}

/* ------------------------------------------------------------------ contact */
// The quote form's first step: the kind of business, then the four answers (assets/form-steps.js).
const industries = [
  'Safari or tour operator', 'Hotel, lodge or villa', 'Restaurant or café', 'Shop or online store',
  'School or training', 'Clinic or health', 'Finance or crypto', 'Property or real estate',
  'NGO or community group', 'Something else'
];
const quoteFormCss = `
/* the quote section, phone first: the heading, then the form, then how it works and who answers;
   from 1024 the heading and how it works on the left, the form beside them */
.quote-grid { row-gap: var(--s-7); }
.quote-grid > * { grid-column: 1 / -1; min-width: 0; }
@media (min-width: 1024px) {
  .quote-grid { grid-template-rows: auto 1fr; row-gap: var(--s-6); }
  .quote-grid > .quote-intro { grid-column: 1 / span 6; grid-row: 1; }
  .quote-grid > .quote-process { grid-column: 1 / span 6; grid-row: 2; }
  .quote-grid > .quote-form { grid-column: 7 / span 6; grid-row: 1 / span 2; }
}

/* the two-step form (assets/form-steps.js). Fields and choices sit a shade lighter than the page,
   with a darker edge, so they read as places to tap on a sand ground and in sunlight */
.form--steps { display: block; scroll-margin-top: calc(var(--nav) + var(--s-4));
  --field-line: color-mix(in oklab, var(--ink) 30%, transparent); --field-fill: color-mix(in oklab, var(--bg) 35%, #fff); }
.form__step { min-width: 0; margin: 0; padding: 0; border: 0; }
.form__step[hidden] { display: none; }
.form__legend { float: left; width: 100%; padding: 0; margin-bottom: var(--s-5); display: grid; gap: var(--s-1);
  font: var(--display-weight) 24px/1.2 var(--font-display); letter-spacing: var(--display-tracking); color: var(--ink); }
.form__count { font: 500 var(--t-small)/1.4 var(--font-text); letter-spacing: .02em; color: var(--muted); }
.form__count[hidden] { display: none; }
.form__body { clear: both; display: grid; gap: var(--s-5); }
.form__step + .form__step { margin-top: var(--s-7); }
.form__step[hidden] + .form__step { margin-top: 0; }

.choices { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-2); }
.choice { display: flex; align-items: center; gap: var(--s-3); min-height: 52px; padding: var(--s-3) var(--s-4);
  border: 1px solid var(--field-line); border-radius: var(--r-sm); background: var(--field-fill); cursor: pointer;
  font: 500 var(--t-body)/1.3 var(--font-text); color: var(--ink); -webkit-tap-highlight-color: transparent;
  transition: border-color .15s, background-color .15s, box-shadow .15s; }
.choice:hover { border-color: color-mix(in oklab, var(--ink) 60%, transparent); }
.choice input { appearance: none; flex: none; display: grid; place-items: center; width: 20px; height: 20px; margin: 0;
  border: 2px solid color-mix(in oklab, var(--ink) 45%, transparent); border-radius: 50%; background: var(--field-fill); }
.choice input::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--accent-ink); transform: scale(0); transition: transform .15s; }
.choice input:checked { border-color: var(--accent); background: var(--accent); }
.choice input:checked::before { transform: scale(1); }
.choice input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.choice:has(input:checked) { border-color: var(--accent); background: color-mix(in oklab, var(--accent) 8%, var(--field-fill));
  box-shadow: inset 0 0 0 1px var(--accent); }
.choices:has(input[aria-invalid="true"]) .choice { border-color: var(--error); }

.form__fields { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-4); }
.form__fields > .field--full { grid-column: 1 / -1; }
.form--steps .field { align-content: start; }
.form--steps .field :is(input, textarea) { border-color: var(--field-line); background: var(--field-fill); }
.form--steps .field :is(input, textarea):focus { border-color: var(--accent); }
.form--steps .field :is(input, textarea)[aria-invalid="true"] { border: 2px solid var(--error); }
.form--steps .field textarea { min-height: 148px; }

.form__picked { display: flex; align-items: center; gap: var(--s-3); margin: 0; padding: 0 0 0 var(--s-4); min-height: 48px;
  background: var(--surface); border-radius: var(--r-sm); font-size: var(--t-small); color: var(--muted); }
.form__picked strong { font-weight: 500; color: var(--ink); }
.form__picked[hidden] { display: none; }
.form__picked button { margin-left: auto; min-height: 44px; padding: 0 var(--s-4); border: 0; background: none; cursor: pointer;
  font: 500 var(--t-small)/1 var(--font-text); color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }

.form--steps > .form__status:not(:empty) { margin-top: var(--s-4); }
.btn-row[hidden] { display: none; }
/* after a real send (system.js answered 2xx): the steps go and the sent line stands on its own, easy to see */
.form--steps[data-at="sent"] > .form__status { margin-top: 0; padding: var(--s-5); border-left: 3px solid var(--accent);
  background: var(--surface); font: var(--display-weight) 22px/1.3 var(--font-display); letter-spacing: var(--display-tracking); color: var(--ink); }
.form--steps > [data-step-again-row] { margin-top: var(--s-5); }

@media (min-width: 560px) { .choices { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 640px) { .form__fields { grid-template-columns: repeat(2, minmax(0, 1fr)); } .form__legend { font-size: 26px; } }
`;

function contact() {
  const p = '../';
  const action = person.formEndpoint ? person.formEndpoint : `mailto:${person.formMailto}`;
  const crumbs = [['Request a quote', 'contact/']];
  const html = `${head({ p, title: `Request a quote for web design in Tanzania · ${person.name}`, description: 'I reply by email with questions, a plan and a price for your website. I’m based in Dodoma and Arusha, and we can meet online or at your office.', page: 'contact/', crumbs, pageType: 'ContactPage', moments: ['picture-develops'], css: quoteFormCss })}
<body>
<!-- type: service; contact page. hero split with picture-develops; booking-form recipe -->
${nav(p, 'contact')}

<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap">
      ${crumbsNav(p, crumbs)}
      <div class="hero-text grid hero-split">
        <div class="hero-copy span-6">
          <h1 id="hero-h">A quote for your website, by email</h1>
          <p class="t-lead">Tell me what you sell, who your customers are and when you want to launch. I reply by email with questions, a plan and a price for your website. I’m based in Dodoma and Arusha, and we can meet online or at your office.</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="#quote">${MAIN}${arrow}</a>
            ${waBtn(p)}
          </div>
          <dl class="hero-facts">
            <div><dt>Live sites</dt><dd data-m-count>${projects.filter((x) => !x.app).length}</dd></div>
            <div><dt>Works in</dt><dd>English and Kiswahili</dd></div>
            <div><dt>Based in</dt><dd>Tanzania</dd></div>
          </dl>
        </div>
        <figure class="hero-visual develop browser span-6 start-7" data-host="zuvoyra.com" data-moment="picture-develops"><img src="${shot(p, 'zv-safaris', 'hero')}" alt="Zuvoyra Tanzania safari tours page with lions on a road" width="1280" height="2560" fetchpriority="high"></figure>
      </div>
    </div>
  </section>

  <section class="section" id="quote" style="--hm: 2" aria-labelledby="quote-h">
    <div class="wrap">
      <div class="grid grid--top quote-grid">
        <div class="quote-intro stack-5">
          <h2 id="quote-h">${MAIN}</h2>
          <p class="t-lead">Two short steps: the kind of business, then four answers. A link to your current site or your social pages helps.</p>
          <p><a class="link" href="${p}#prices">Website prices</a></p>
        </div>
        <div class="quote-form">
          <form class="form form--steps" action="${action}" method="post" enctype="text/plain" data-endpoint="${esc(person.formEndpoint)}" data-sent="Your quote request is in. I reply by email." novalidate>
            <fieldset class="form__step" data-step="1">
              <legend class="form__legend"><span class="form__count" hidden>Step 1 of 2</span>What kind of business is it?</legend>
              <div class="form__body">
                <div class="choices">
${industries.map((x) => `                  <label class="choice"><input type="radio" name="industry" value="${esc(x)}" required aria-describedby="f-industry-err"><span>${esc(x)}</span></label>`).join('\n')}
                </div>
                <p class="field__error" id="f-industry-err" hidden>Choose the kind of business, or Something else.</p>
                <div class="btn-row" data-step-next-row hidden><button class="btn btn--primary" type="button" data-step-next>Continue${arrow}</button></div>
              </div>
            </fieldset>
            <fieldset class="form__step" data-step="2">
              <legend class="form__legend"><span class="form__count" hidden>Step 2 of 2</span>About you and the site</legend>
              <div class="form__body">
                <p class="form__picked" data-step-picked hidden><span>Business: <strong data-step-picked-name></strong></span><button type="button" data-step-back>Change</button></p>
                <div class="form__fields">
                  <div class="field"><label for="f-name">Your name</label>
                    <input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="f-name-err">
                    <p class="field__error" id="f-name-err" hidden>Write your name.</p></div>
                  <div class="field"><label for="f-email">Email</label>
                    <input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="f-email-err">
                    <p class="field__error" id="f-email-err" hidden>Write an email address with an @, like name@example.com.</p></div>
                  <div class="field field--full"><label for="f-business">Business name and current website</label>
                    <input id="f-business" name="business" type="text" autocomplete="organization" required aria-describedby="f-business-err">
                    <p class="field__error" id="f-business-err" hidden>Write your business name, and its website if it has one.</p></div>
                  <div class="field field--full"><label for="f-need">What the site or automation must do</label>
                    <textarea id="f-need" name="need" rows="5" required aria-describedby="f-need-err"></textarea>
                    <p class="field__error" id="f-need-err" hidden>Write a line or two about what you need.</p></div>
                </div>
                <div class="btn-row"><button class="btn btn--primary" type="submit">${MAIN}${arrow}</button></div>
              </div>
            </fieldset>
            <p class="form__status" role="status" data-form-status></p>
            <div class="btn-row" data-step-again-row hidden><button class="btn btn--secondary" type="button" data-step-again>Send another request</button></div>
          </form>
        </div>
        <div class="quote-process stack-6">
          <ul class="rows">
            <li><span class="rows__name">1. You send the form</span><p>Your business, what the site must do and your launch date.</p></li>
            <li><span class="rows__name">2. I reply by email</span><p>Questions about your tours, rooms or product, and what I would build.</p></li>
            <li><span class="rows__name">3. You get a plan and a price</span><p>Pages, features and a launch date, before any work starts.</p></li>
          </ul>
          <div class="replier"><img src="${p}media/portrait-sq.jpg" alt="${esc(person.name)}" width="240" height="240" loading="lazy"><p><strong>${esc(person.name)}</strong><span>Designer and developer. I read and answer every request.</span><a class="link replier__tel" href="tel:${person.tel}">Call or WhatsApp ${esc(person.phone)}</a></p></div>
        </div>
      </div>
    </div>
  </section>
</main>

${footer(p)}
${scripts(p).replace('</body>', `<script type="module" src="${p}assets/form-steps.js"></script>\n</body>`)}`;
  write('contact/index.html', html);
}

/* ------------------------------------------------------------------ the client review page */
// /review/<code>: each client's own link from the SEO Check admin (seo.pastatrade101.com/admin/reviews). Caddy serves
// this one file for every code, so every path here is absolute. Not for search: noindex, no canonical, not in the
// sitemap. assets/review.js fills it, switches English and Kiswahili, and sends the review to /review-api/.
const reviewCss = `${STARS_CSS}
.rv-sent .stars svg.is-off { color: color-mix(in oklab, var(--ink) 16%, var(--bg)); }
.rv-nav .nav__bar { grid-template-columns: minmax(0, 1fr) auto; }
/* the language switch is the bar's only control: it stays on every width (system.css folds the actions on a phone) */
.nav.rv-nav .nav__actions, .nav.rv-nav:not(.is-open) .nav__actions > .rv-lang { display: flex; margin-left: auto; }
.rv-lang { display: inline-flex; padding: 4px; border-radius: 999px; background: var(--surface); }
.rv-lang button { min-height: 40px; padding: 0 16px; border: 0; border-radius: 999px; background: none; cursor: pointer;
  font: 500 var(--t-small)/1 var(--font-text); color: var(--muted); }
.rv-lang button[aria-pressed="true"] { background: var(--bg); color: var(--ink); box-shadow: 0 1px 3px rgb(18 21 27 / .12); }
.rv { padding: calc(var(--nav) + var(--s-8)) 0 var(--s-9); }
.rv__col { max-width: 680px; margin-inline: auto; display: grid; gap: var(--s-7); }
.rv__intro { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--s-5); align-items: start; }
.rv__face { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; }
.rv__kicker { margin: 0 0 var(--s-2); font: 500 var(--t-small)/1.4 var(--font-text); letter-spacing: .02em; color: var(--accent); }
.rv h1 { margin: 0; font-size: clamp(34px, 2.6vw + 20px, 52px); line-height: 1.02; }
.rv__lead { margin: var(--s-4) 0 0; }
.rv__lead[hidden] { display: none; }
.rv-card { padding: clamp(22px, 4vw, 40px); border-radius: var(--r-lg); background: var(--surface); }
.rv-card[hidden] { display: none; }
.rv-form { display: grid; gap: var(--s-7); counter-reset: rv-step; --indent: 0px;
  --field-line: color-mix(in oklab, var(--ink) 30%, transparent); --error: color-mix(in oklab, #d92d20 72%, var(--ink)); }
@media (max-width: 639px) { .rv-form { gap: var(--s-6); } }
@media (min-width: 640px) { .rv-form { --indent: 44px; } }
.rv-form .field :is(input, textarea) { border-color: var(--field-line); background: #fff; }
.rv-form .field :is(input, textarea):focus { border-color: var(--accent); outline: 2px solid color-mix(in oklab, var(--accent) 28%, transparent); outline-offset: 0; }
.rv-form .field input[aria-invalid="true"] { border-color: var(--error); }
.rv-form .field__hint { margin: 0; font-weight: 400; line-height: 1.45; color: var(--muted); }
/* a step: its number, its title, and what belongs to it set in under the title */
.rv-group { display: grid; gap: var(--s-2); margin: 0; padding: 0; border: 0; min-width: 0; }
.rv-group > :not(.rv-step) { margin-left: var(--indent); }
.rv-step { float: left; width: 100%; display: flex; align-items: center; gap: var(--s-3); padding: 0; margin: 0 0 var(--s-1);
  font: 600 var(--t-body)/1.3 var(--font-text); color: var(--ink); }
.rv-step::before { counter-increment: rv-step; content: counter(rv-step); flex: none; display: grid; place-items: center; width: 32px; height: 32px;
  border-radius: 50%; background: color-mix(in oklab, var(--accent) 16%, var(--bg)); color: color-mix(in oklab, var(--accent) 62%, var(--ink));
  font: 600 14px/1 var(--font-text); }
.rv-group > .rv-step + * { clear: both; }
/* the review box: the words and, at its foot, how many there are */
.rv-box { display: grid; border: 1px solid var(--field-line); border-radius: var(--r-sm); background: #fff; transition: border-color .12s; }
.rv-box:focus-within { border-color: var(--accent); outline: 2px solid color-mix(in oklab, var(--accent) 28%, transparent); }
.rv-box:has(textarea[aria-invalid="true"]) { border-color: var(--error); box-shadow: 0 0 0 1px var(--error); }
.rv-form .rv-box textarea, .rv-form .rv-box textarea[aria-invalid="true"] { min-height: 132px; border: 0; border-radius: var(--r-sm) var(--r-sm) 0 0; background: transparent; resize: none; }
.rv-form .rv-box textarea:focus { outline: none; }
.rv-box__foot { display: flex; justify-content: flex-end; margin: 0; padding: 0 var(--s-3) var(--s-2); cursor: text; }
.rv-count { font: 400 var(--t-small)/1.4 var(--font-text); color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.rv-count.is-ok { color: color-mix(in oklab, #1f8a4c 80%, var(--ink)); }
/* name and company side by side: label, hint, box and error each on one line across both */
.rv-fields { display: grid; gap: var(--s-5); }
.rv-fields .field { align-content: start; }
@media (min-width: 640px) {
  .rv-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(4, auto); gap: 0 var(--s-5); }
  .rv-fields > .field { grid-row: span 4; grid-template-rows: subgrid; }
}
.rv-stars__word { margin: 0; font: 500 var(--t-body)/1.3 var(--font-text); color: var(--ink); }
.rv-stars__word.is-empty { font-weight: 400; font-size: var(--t-small); color: var(--muted); }
.rv-stars__line { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); }
.rv-stars__row { display: inline-flex; gap: 2px; margin-left: -6px; border-radius: 14px; }
.rv-star { position: relative; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 12px; cursor: pointer;
  color: color-mix(in oklab, var(--ink) 20%, var(--surface)); transition: color .12s, transform .12s; -webkit-tap-highlight-color: transparent; }
.rv-star input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.rv-star svg { width: 40px; height: 40px; fill: currentColor; pointer-events: none; }
.rv-star.is-on, .rv-star.is-hover { color: #d07800; }
.rv-stars__row.is-hovering .rv-star.is-on:not(.is-hover) { color: color-mix(in oklab, var(--ink) 20%, var(--surface)); }
.rv-star:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 1px; }
.rv-star:active { transform: scale(.9); }
.rv-stars__row[aria-invalid="true"] { box-shadow: 0 0 0 2px var(--error); }
/* agreeing to be shown: the box, what it means and what is shown, in one soft panel */
.rv-agree { display: grid; gap: var(--s-2); padding: var(--s-4) var(--s-5); border-radius: var(--r-md); background: var(--bg); }
.rv-consent { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--s-3); align-items: start; cursor: pointer; font: 500 var(--t-body)/1.45 var(--font-text); color: var(--ink); }
.rv-consent input { width: 22px; height: 22px; margin: 1px 0 0; accent-color: var(--accent); cursor: pointer; }
.rv-consent input[aria-invalid="true"] { outline: 2px solid var(--error); outline-offset: 2px; }
.rv-agree > :not(.rv-consent) { margin: 0 0 0 calc(22px + var(--s-3)); }
.rv-note { margin: calc(var(--s-3) * -1) 0 0; font-size: var(--t-small); color: var(--muted); }
.rv-agree .rv-note { line-height: 1.45; }
.rv-send { display: grid; gap: var(--s-3); justify-items: start; }
.rv-status { margin: 0; font-size: var(--t-small); color: var(--ink); }
.rv-status:empty { display: none; }
.rv-hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.rv-msg { display: grid; gap: var(--s-4); justify-items: start; }
.rv-msg h2 { margin: 0; font-size: clamp(26px, 1.4vw + 20px, 34px); }
.rv-msg h2:focus { outline: none; }
.rv-msg p { margin: 0; }
.rv-msg .btn-row { margin-top: var(--s-2); }
.rv-sent { width: 100%; box-sizing: border-box; display: grid; gap: var(--s-3); padding: var(--s-5); border-radius: var(--r-md); background: var(--bg); }
.rv-sent[hidden] { display: none; }
.rv-sent__text { white-space: pre-line; }
.rv-sent__who { font-size: var(--t-small); color: var(--muted); }
.rv-loading { color: var(--muted); }
.rv-foot { padding: var(--s-6) 0 var(--s-7); font-size: var(--t-small); color: var(--muted); text-align: center; }
@media (max-width: 479px) { .rv__intro { grid-template-columns: minmax(0, 1fr); } .rv__face { width: 60px; height: 60px; } .rv-star { width: 48px; height: 48px; } .rv-star svg { width: 36px; height: 36px; } }
`;

function reviewPage() {
  const p = '/';
  const star = (cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
  const t = (key, text) => `<span data-t="${key}">${esc(text)}</span>`;
  const html = `${head({ p, title: `Client review · ${person.name}`, description: `Leave a short review of your website or app built by ${person.name}.`, page: 'review/', css: reviewCss })
    .replace(/<link rel="canonical"[^>]*>\n/, '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n')}
<body>
<!-- type: service; the client review page (one per client link). nav with the logo and the language switch only -->
<header class="nav nav--centre rv-nav">
  <div class="wrap nav__bar">
    <a class="nav__logo" href="/"><picture><source media="(max-width: 399px)" srcset="/assets/brand/web/mark-simple.svg" width="30" height="30"><img class="logo" src="/assets/brand/web/logo-no-tagline.svg" alt="${esc(person.name)}" width="188" height="26"></picture></a>
    <div class="nav__actions"><div class="rv-lang" role="group" aria-label="Language · Lugha"><button type="button" data-rv-lang="en" aria-pressed="true" lang="en">English</button><button type="button" data-rv-lang="sw" aria-pressed="false" lang="sw">Kiswahili</button></div></div>
  </div>
</header>

<main id="top" class="rv" data-rv>
  <div class="wrap">
    <div class="rv__col">
      <div class="rv__intro">
        <img class="rv__face" src="/media/portrait-sq.jpg" alt="${esc(person.name)}" width="240" height="240">
        <div>
          <p class="rv__kicker" data-t="kicker">Client review</p>
          <h1 data-t="title">How was working with me?</h1>
          <p class="t-lead rv__lead" data-rv-lead hidden></p>
        </div>
      </div>

      <div class="rv-card" data-rv-view="loading"><p class="rv-loading" data-t="loading" role="status">Loading your review page…</p></div>
      <noscript><div class="rv-card"><p>This page needs JavaScript to send your review. · Ukurasa huu unahitaji JavaScript ili kutuma maoni yako.</p></div></noscript>

      <form class="rv-card rv-form" data-rv-view="form" data-rv-form novalidate hidden>
        <fieldset class="rv-group rv-stars">
          <legend class="rv-step">${t('rating', 'Your rating')}</legend>
          <div class="rv-stars__line">
            <div class="rv-stars__row" data-rv-stars aria-describedby="rv-rating-err">${[1, 2, 3, 4, 5].map((n) => `<label class="rv-star"><input type="radio" name="rating" value="${n}">${star()}</label>`).join('')}</div>
            <p class="rv-stars__word is-empty" data-rv-word aria-hidden="true">Tap a star</p>
          </div>
          <p class="field__error" id="rv-rating-err" data-t="errRating" hidden>Choose 1 to 5 stars.</p>
        </fieldset>

        <div class="rv-group field">
          <label class="rv-step" for="rv-text">${t('text', 'Your review')}</label>
          <p class="field__hint" id="rv-text-hint" data-t="textHint">Two or three sentences: what we built, and what changed for your business.</p>
          <div class="rv-box">
            <textarea id="rv-text" name="text" rows="4" minlength="60" maxlength="280" aria-describedby="rv-text-hint rv-text-count rv-text-err"></textarea>
            <p class="rv-box__foot" data-rv-box-foot><span class="rv-count" id="rv-text-count" data-rv-count></span></p>
          </div>
          <p class="field__error" id="rv-text-err" data-t="errText" hidden>Write at least 60 characters: about one full sentence.</p>
        </div>

        <fieldset class="rv-group">
          <legend class="rv-step">${t('about', 'About you')}</legend>
          <div class="rv-fields">
            <div class="field"><label for="rv-name">${t('name', 'Your name')}</label>
              <p class="field__hint" id="rv-name-hint" data-t="nameHint">As it will show, for example Neema J.</p>
              <input id="rv-name" name="name" type="text" autocomplete="name" maxlength="80" aria-describedby="rv-name-hint rv-name-err">
              <p class="field__error" id="rv-name-err" data-t="errName" hidden>Write your name.</p></div>
            <div class="field"><label for="rv-company">${t('company', 'Company')}</label>
              <p class="field__hint" id="rv-company-hint" data-t="companyHint">Optional. It shows under your name.</p>
              <input id="rv-company" name="company" type="text" autocomplete="organization" maxlength="120" aria-describedby="rv-company-hint"></div>
          </div>
        </fieldset>

        <div class="rv-agree">
          <label class="rv-consent"><input type="checkbox" name="consent" aria-describedby="rv-consent-note rv-consent-err"><span data-t="consent">Pastory Joseph may show this review, with my name and company, on pastatrade101.com.</span></label>
          <p class="rv-note" id="rv-consent-note" data-t="shown">Only your name, company, stars and words are shown.</p>
          <p class="field__error" id="rv-consent-err" data-t="errConsent" hidden>Tick the box so I may show your review.</p>
        </div>
        <div class="rv-hp" aria-hidden="true"><label for="rv-website">Website</label><input id="rv-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
        <div class="rv-send">
          <div class="btn-row"><button class="btn btn--primary" type="submit" data-rv-submit>Send my review</button></div>
          <p class="rv-status" role="status" data-rv-status></p>
        </div>
      </form>

      <div class="rv-card rv-msg" data-rv-view="done" hidden>
        <h2 tabindex="-1" data-rv-thanks>Thank you!</h2>
        <p data-t="thanksLine">Your review is in. I read every review before it goes on my website.</p>
        <div class="rv-sent" data-rv-sent hidden>
          <span class="stars" role="img" data-rv-sent-stars>${star()}${star()}${star()}${star()}${star()}</span>
          <p class="rv-sent__text" data-rv-sent-text></p>
          <p class="rv-sent__who" data-rv-sent-who></p>
        </div>
        <p class="rv-note" data-t="changeLine">You can change it until it is on the website.</p>
        <div class="btn-row"><button class="btn btn--secondary" type="button" data-rv-change data-t="change">Change my review</button></div>
      </div>

      <div class="rv-card rv-msg" data-rv-view="closed" hidden>
        <h2 data-t="closedTitle">Thank you!</h2>
        <p data-t="closedLine">Your review has already been received.</p>
        <div class="btn-row"><a class="btn btn--secondary" href="/#reviews" data-t="see">See what clients say</a></div>
      </div>

      <div class="rv-card rv-msg" data-rv-view="bad" hidden>
        <h2 data-t="badTitle">This review link does not open</h2>
        <p data-t="badLine">Check that you opened the whole link from your message, or ask me for a new one.</p>
        <div class="btn-row"><a class="btn btn--secondary btn--wa" href="${person.whatsapp}" target="_blank" rel="noopener"><img src="/assets/icons/whatsapp.svg" alt="" width="32" height="32"><span data-t="ask">Ask on WhatsApp</span></a></div>
      </div>

      <div class="rv-card rv-msg" data-rv-view="offline" hidden>
        <p data-t="offline">The page could not load. Check your connection and try again.</p>
        <div class="btn-row"><button class="btn btn--secondary" type="button" data-rv-retry data-t="retry">Try again</button></div>
      </div>
    </div>
  </div>
</main>

<footer class="rv-foot"><a class="link" href="/">pastatrade101.com</a> · &copy; ${YEAR} ${esc(person.name)} · Pastatrade101 is a brand of Makutano Digital.</footer>
<script type="module" src="/assets/system.js"></script>
<script type="module" src="/${busted('assets/review.js')}"></script>
</body>
</html>
`;
  write('review/index.html', html);
}

/* ------------------------------------------------------------------ service and industry pages */
// the split hero of a service page: what it is, the price or the live work, a page built that way
function serviceHero(p, s) {
  const crumbs = [[CRUMB[s.slug] || s.label, `${s.slug}/`]];
  return `<section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap">
      ${crumbsNav(p, crumbs)}
      <div class="hero-text grid hero-split">
        <div class="hero-copy span-6">
          <h1 id="hero-h">${esc(s.h1)}</h1>
          <p class="t-lead">${esc(s.lead)}</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="${p}contact/#quote">${esc(s.cta || MAIN)}${arrow}</a>
            <a class="btn btn--secondary" href="${p}${s.second[0]}">${esc(s.second[1])}</a>
          </div>
          <dl class="hero-facts">${s.facts.map(([k, v]) => `
            <div><dt>${esc(k)}</dt>${factDd(k, v)}</div>`).join('')}
          </dl>
        </div>${s.hero.shots ? `
        <div class="hero-visual app-stage span-6 start-7">${appShots(p, s.hero.shots, true)}</div>` : `
        <div class="hero-visual frame frame--photo browser span-6 start-7" data-host="${esc(s.hero.host)}">
          <img class="frame__img" src="${shot(p, s.hero.src, 'hero')}" alt="${esc(s.hero.alt)}" width="1280" height="2560" fetchpriority="high">
        </div>`}
      </div>
    </div>
  </section>`;
}

// two screens: the head and three rows beside a picture that develops, then three rows beside two phones
function partsSection(p, x) {
  return `<section class="section g2" id="${x.id}"${x.phoneScreens ? ` style="--hm: ${x.phoneScreens}"` : ''} aria-labelledby="${x.id}-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head"><h2 id="${x.id}-h">${esc(x.h2)}</h2><p>${esc(x.line)}</p></div>
        <div class="grid grid--top fill">
          <ul class="rows span-6">${rowsOf(x.rows.slice(0, 3), p)}
          </ul>
          <figure class="develop${x.develop.plain ? '' : ' browser'} span-6 start-7"${x.develop.plain ? '' : ` data-host="${esc(x.develop.host)}"`} data-moment="picture-develops"><img src="${shot(p, x.develop.src, true)}" alt="${esc(x.develop.alt)}" width="1600" height="2000" loading="lazy"></figure>
        </div>
      </div>
      <div class="grid grid--top">
        <div class="span-6 stack-6">
          <ul class="rows">${rowsOf(x.rows.slice(3), p)}
          </ul>
        </div>
        ${x.appShots ? `<div class="span-6 start-7 app-stage app-pair">${appShots(p, x.phones)}</div>` : `<div class="span-6 start-7">${phones(p, x.phones)}</div>`}
      </div>
    </div>
  </section>`;
}

// one screen: rows beside a window that shows each row's page (peek), or rows beside one window
function moreSection(p, x) {
  const head = `<div class="section-head"><h2 id="${x.id}-h">${esc(x.h2)}</h2><p>${esc(x.line)}</p></div>`;
  if (x.type === 'peek') {
    const tall = x.ratio === 'tall';
    return `<section class="section" id="${x.id}" aria-labelledby="${x.id}-h">
    <div class="wrap">
      ${head}
      <div class="grid grid--top" data-peek>
        <ul class="rows span-6">${x.rows.map(([key, n, t]) => `
          <li data-peek-to="${key}"${t.includes('<a ') ? '' : ' tabindex="0"'}><span class="rows__name">${esc(n)}</span><p>${fill(t, p)}</p></li>`).join('')}
        </ul>
        <div class="frame frame--photo frame--shot browser span-6 start-7" data-host="${esc(x.rows[0][3].host)}">${x.rows.map(([key, , , img], i) => `
          <img class="frame__img" data-peek-for="${key}" src="${shot(p, img.src, tall)}" alt="${esc(img.alt)}" width="1600" height="${tall ? 2000 : 1000}"${i ? ' hidden' : ' loading="lazy"'}>`).join('')}
        </div>
      </div>
    </div>
  </section>`;
  }
  const pic = x.develop
    ? `<figure class="develop browser span-6 start-7" data-host="${esc(x.frame.host)}" data-moment="picture-develops"><img src="${shot(p, x.frame.src, true)}" alt="${esc(x.frame.alt)}" width="1600" height="2000" loading="lazy"></figure>`
    : `<div class="frame frame--photo frame--shot browser span-6 start-7" data-host="${esc(x.frame.host)}"><img class="frame__img" src="${shot(p, x.frame.src)}" alt="${esc(x.frame.alt)}" width="1600" height="1000" loading="lazy"></div>`;
  return `<section class="section" id="${x.id}"${x.phoneScreens ? ` style="--hm: ${x.phoneScreens}"` : ''} aria-labelledby="${x.id}-h">
    <div class="wrap">${x.headLeft ? '' : `
      ${head}`}
      <div class="grid grid--top">
        <div class="span-6 stack-6">${x.headLeft ? `
          ${head}` : ''}
          <ul class="rows">${rowsOf(x.rows, p)}
          </ul>${x.chips ? `
          <div class="ic-chip-row">${x.chips.map((id) => chip(p, id)).join('')}</div>` : ''}
        </div>
        ${pic}
      </div>
    </div>
  </section>`;
}

// one screen: three of the sites, as on the home page's work
function tilesSection(p, x) {
  return `<section class="section" id="${x.id}" aria-labelledby="${x.id}-h">
    <div class="wrap">
      <div class="section-head section-head--row">
        <div><h2 id="${x.id}-h">${esc(x.h2)}</h2></div>
        <p>${esc(x.line)}</p>
      </div>
      <div class="work-rows">
        <div class="grid">${x.slugs.map((slug) => tile(p, projects.find((y) => y.slug === slug))).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

// a service page that shows a phone app (business automation): its screens on the app's warm ground
const SERVICE_APP_CSS = `${APP_CSS}
.hero-split > .app-stage { height: 100%; }
.app-pair { justify-content: center; }
.app-pair > .app-shot { max-width: 260px; }
@media (max-width: 1023px) { .hero-split > .app-stage { flex: 1 1 0; min-height: 240px; height: auto; } }
@media (max-width: 639px) { .hero-split > .app-stage { aspect-ratio: 1 / 1; } }`;

const peekItems = (x) => x && x.type === 'peek' ? x.rows.map(([key, , , img]) => ({ key, host: img.host })) : [];

function servicePage(s) {
  const p = '../';
  const jsonld = ld({ '@type': 'Service', '@id': `${SITE}/${s.slug}/#service`, name: s.label, serviceType: s.serviceType, description: s.description, url: `${SITE}/${s.slug}/`,
    provider: { '@id': PERSON_ID }, areaServed: AREA_SERVED,
    ...(s.price ? { offers: { '@type': 'Offer', priceCurrency: 'TZS', priceSpecification: { '@type': 'PriceSpecification', minPrice: s.price, priceCurrency: 'TZS' } } } : {}) });
  const css = [peekHosts(s.more?.id, peekItems(s.more)),
    // one row of three sites: the windows take the screen the second row would have had
    s.tiles ? '@media (min-width: 1280px) { #work .tile__media { height: min(62.5cqw, calc(100svh - 452px)); } }' : '',
    // a phone app's screens in the hero or beside the parts
    s.hero.shots || s.parts.appShots ? SERVICE_APP_CSS : ''].join('\n');
  const html = `${head({ p, title: s.title, description: s.description, page: `${s.slug}/`, moments: ['picture-develops'], css, jsonld, crumbs: [[CRUMB[s.slug], `${s.slug}/`]], mainId: `${SITE}/${s.slug}/#service` })}
<body>
<!-- type: service; service page. deal as the home page; hero split (6/6); moment picture-develops (#${s.parts.id}) -->
${nav(p, s.slug)}

<main id="top">
  ${serviceHero(p, s)}
${s.before ? `
  ${moreSection(p, s.before)}
` : ''}
  ${partsSection(p, s.parts)}
${s.more ? `
  ${moreSection(p, s.more)}
` : ''}${s.tiles ? `
  ${tilesSection(p, s.tiles)}
` : ''}</main>

${footer(p, { closeH: s.close[0], closeLine: s.close[1] })}
${scripts(p)}`;
  write(`${s.slug}/index.html`, html);
}

function industriesPage() {
  const s = industryPage;
  const p = '../';
  const html = `${head({ p, title: s.title, description: s.description, page: `${s.slug}/`, moments: ['picture-develops'], css: peekHosts(s.live.id, peekItems(s.live)), crumbs: [[CRUMB[s.slug], `${s.slug}/`]], pageType: 'CollectionPage' })}
<body>
<!-- type: service; industries page. deal as the home page; hero split (6/6); moment picture-develops (#other) -->
${nav(p, '')}

<main id="top">
  ${serviceHero(p, s)}

  ${moreSection(p, s.live)}

  ${moreSection(p, s.other)}
</main>

${footer(p, { closeH: s.close[0], closeLine: s.close[1] })}
${scripts(p)}`;
  write(`${s.slug}/index.html`, html);
}

// lastmod: the day a page's words or pictures last changed (its title, description and <main>, without the
// stylesheet hashes), kept in tools/lastmod.json between builds.
function sitemap() {
  const pages = ['', ...services.map((s) => `${s.slug}/`), `${industryPage.slug}/`, ...projects.map((x) => `work/${x.slug}/`), 'about/', 'contact/'];
  const stampFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'lastmod.json');
  const stamps = fs.existsSync(stampFile) ? JSON.parse(fs.readFileSync(stampFile, 'utf8')) : {};
  const today = new Date().toISOString().slice(0, 10);
  const entries = pages.map((u) => {
    const html = fs.readFileSync(path.join(root, u, 'index.html'), 'utf8');
    const main = (html.match(/<main[\s\S]*<\/main>/) || [''])[0];
    const sig = crypto.createHash('sha1').update([(html.match(/<title>[^<]*/) || [''])[0], (html.match(/name="description" content="[^"]*/) || [''])[0], main.replace(/\?v=[0-9a-f]{8}/g, '')].join('\n')).digest('hex');
    if (stamps[`/${u}`]?.sig !== sig) stamps[`/${u}`] = { sig, date: today };
    const imgs = [...new Set([...main.matchAll(/<img\b[^>]*\bsrc="([^"?]+)/g)].map((m) => path.posix.normalize(path.posix.join(u || '.', m[1])).replace(/^\.\//, ''))
      .filter((src) => /^media\/(shots|portrait|logos\/makutano)/.test(src)))].slice(0, 10);
    return `  <url>\n    <loc>${SITE}/${u}</loc>\n    <lastmod>${stamps[`/${u}`].date}</lastmod>${imgs.map((src) => `\n    <image:image><image:loc>${SITE}/${src}</image:loc></image:image>`).join('')}\n  </url>`;
  });
  fs.writeFileSync(stampFile, `${JSON.stringify(stamps, null, 1)}\n`);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`);
  // one group per purpose; every page is public, so every group may read all of it. Training crawlers are allowed,
  // as before (a business choice: blocking them would not take the site out of search).
  const groups = [
    ['Search engines', ['Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot']],
    ['AI search and answer engines', ['OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot']],
    ['Assistants fetching a page because a person asked', ['ChatGPT-User', 'Claude-User', 'Perplexity-User']],
    ['Model training', ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot']],
  ];
  write('robots.txt', `# ${person.name}: websites and web apps, built in Tanzania
# A map of the site for AI assistants: ${SITE}/llms.txt

${groups.map(([what, bots]) => `# ${what}\n${bots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /`).join('\n\n')}

# Everyone else
User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
  write('llms.txt', llms());
}

// llms.txt: a Markdown map of the site for AI assistants, built from the same records as the pages
function llms() {
  const u = (href) => `${SITE}/${href}`;
  const text = (h) => plain(h).replace(/\s+/g, ' ');
  return `# ${person.name}

> ${HOME_DESCRIPTION}

${person.name} designs and builds websites and web apps, from the first layout to the server they run on, in English and Kiswahili. I work from ${CITIES.join(' and ')}, with clients across Tanzania and abroad; most projects run online, and there is no office to visit. Quotes are sent by email after the quote form.

## Services

${[...services, industryPage].map((s) => `- [${s.label}](${u(`${s.slug}/`)}): ${text(s.description)}`).join('\n')}

## Work

${projects.map((x) => `- [${x.name}](${u(`work/${x.slug}/`)}): ${x.kind}. ${text(x.description || x.lead)} Live: ${x.url}`).join('\n')}

## Prices

${prices.plans.map(([name, line, price]) => `- ${name}: ${price}. ${text(line)}`).join('\n')}

${text(prices.line)} ${text(prices.costs)} The full table: ${u('#prices')}

## Questions

${faq.map(([q]) => `- ${text(q)}`).join('\n')}

Answers: ${u('#questions')}

## About and contact

- [About ${person.name}](${u('about/')}): background, how I work and the tools I build with.
- [Request a quote](${u('contact/')}): the quote form; I reply by email with questions, a plan and a price.
- [Sitemap](${u('sitemap.xml')})
`;
}

home();
projects.forEach((x, i) => (x.app ? appStudy : caseStudy)(x, i));
about();
contact();
services.forEach(servicePage);
industriesPage();
reviewPage();
sitemap();
