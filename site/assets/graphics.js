/* Graphics & motion design on the home page (#graphics).
   The work is uploaded in the SEO Check admin (seo.pastatrade101.com/admin/whatsapp/work): the same files the
   WhatsApp assistant sends. As with the reviews, tools/build.mjs imports the parts here and bakes the shown work
   into the page, so it reads without JavaScript; in the browser the list is refreshed from the portal's public
   list (GET /api/work), so an upload shows a few minutes after it is made and a hidden one goes. The section stays
   hidden while there is none.
   Tabs by kind: All first, then each kind that has work. The tiles sit in one row, like the reviews, so the
   section keeps to its screen however much work there is: swipe, or the arrows under it, which page by the tiles
   in view. A switch slides the pill to the tab, fades the tiles in view down and lets the new ones rise one after
   another. A tile opens the work whole in a dialog (a video with sound and controls), with the previous and next
   of the tab. Videos in the row play muted while on screen. Under reduced motion nothing moves and videos wait
   for a tap.
   The Motion & video tab also has the latest Shorts and videos of the owner's YouTube channel (GET /api/youtube on
   the portal, from YouTube's public feeds): the videos first in 16:9 tiles, then the Shorts in 9:16 ones, each
   playing in the same viewer from youtube-nocookie.com. */

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// the tabs, in the site's words (the portal's titles are the WhatsApp menu's)
const LABELS = { logo: 'Logos', flyers: 'Flyers & posters', social: 'Social media', motion: 'Motion & video', kit: 'Brand kits' };
// what one tile is
const KIND = { logo: 'Logo', flyers: 'Flyer & poster', social: 'Social media design', motion: 'Video ad', kit: 'Brand kit' };
const PLAY = 'M8 5.5v13l11-6.5z';
const PLAY_BADGE = `<span class="gx__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${PLAY}"/></svg></span>`;
const YT_KIND = { short: 'YouTube Short · motion graphics', video: 'YouTube video · animated explainer' };
const ARROW = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const EASE = 'cubic-bezier(.22,1,.36,1)';

// a tile's words: English, else the Kiswahili, else only its kind
const captionOf = (it) => {
  if (it.caption?.en) return { text: it.caption.en, lang: 'en' };
  if (it.caption?.sw) return { text: it.caption.sw, lang: 'sw' };
  return null;
};

// what the page last drew, so a refresh that changes nothing leaves it alone
export function sigOf(items = []) {
  const s = JSON.stringify(items.map((it) => [it.id, it.url, it.thumb || '', it.caption?.en || '', it.caption?.sw || '']));
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// the channel's Shorts and videos as tiles of the Motion & video tab
export function ytItems(yt) {
  const one = (v, short) => ({
    id: `yt-${v.id}`, group: 'motion', kind: 'youtube', yt: v.id, short, url: v.url, thumb: v.thumb, fallback: v.fallback,
    caption: { en: v.title },
  });
  // the long videos first, the Shorts after them
  return [...(yt?.videos || []).map((v) => one(v, false)), ...(yt?.shorts || []).map((v) => one(v, true))];
}

// the uploaded work and the channel's videos in one list: the videos join the Motion & video tab, after any video
// ads, before the brand kits
export function merge(work, yt) {
  const items = work?.items || [];
  const groups = (work?.groups || []).map((g) => ({ ...g }));
  const extra = ytItems(yt);
  if (!extra.length) return { groups, items, count: items.length };
  const motion = groups.find((g) => g.key === 'motion');
  if (motion) motion.count += extra.length;
  else {
    const at = groups.findIndex((g) => g.key === 'kit');
    groups.splice(at < 0 ? groups.length : at, 0, { key: 'motion', title: 'Motion & video', count: extra.length });
  }
  const cut = items.findIndex((it) => it.group === 'kit');
  const all = cut < 0 ? [...items, ...extra] : [...items.slice(0, cut), ...extra, ...items.slice(cut)];
  return { groups, items: all, count: all.length };
}

function ytTileHtml(it) {
  const title = it.caption.en;
  const kind = YT_KIND[it.short ? 'short' : 'video'];
  return `
          <li class="gx ${it.short ? 'is-tall' : 'is-video'}" data-group="motion" data-kind="youtube" data-yt="${esc(it.yt)}" data-short="${it.short ? 1 : 0}" data-url="${esc(it.url)}">
            <button class="gx__open" type="button" aria-haspopup="dialog" aria-label="${esc(`Play: ${title}`)}"><span class="gx__media" data-fit="yt"><img src="${esc(it.thumb)}" data-fallback="${esc(it.fallback)}" alt="${esc(title)}" loading="lazy" decoding="async">${PLAY_BADGE}</span></button>
            <p class="gx__cap"><span class="gx__kind">${esc(kind)}</span><span class="gx__text">${esc(title)}</span></p>
          </li>`;
}

export function tileHtml(it) {
  if (it.kind === 'youtube') return ytTileHtml(it);
  const cap = captionOf(it);
  const kind = KIND[it.group] || 'Design';
  const alt = cap ? cap.text : `${kind} by Pastatrade101`;
  const video = it.kind === 'video';
  // #t=0.1: the browser shows the video's first frame before it plays. A photo's tile takes its light copy (WebP,
  // 640 px) and the full view its large one; the original (what WhatsApp gets) only when there is no copy.
  const media = video
    ? `<video muted loop playsinline preload="metadata" src="${esc(it.url)}#t=0.1" aria-hidden="true"></video>${PLAY_BADGE}`
    : `<img src="${esc(it.thumb || it.url)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  return `
          <li class="gx" data-group="${esc(it.group)}" data-kind="${video ? 'video' : 'image'}" data-url="${esc((!video && it.large) || it.url)}">
            <button class="gx__open" type="button" aria-haspopup="dialog" aria-label="${esc(`${video ? 'Play' : 'View'}: ${alt}`)}"><span class="gx__media" data-fit="${it.group === 'logo' ? 'contain' : 'cover'}">${media}</span></button>
            <p class="gx__cap"><span class="gx__kind">${esc(kind)}</span>${cap ? `<span class="gx__text"${cap.lang === 'sw' ? ' lang="sw"' : ''}>${esc(cap.text)}</span>` : ''}</p>
          </li>`;
}

export function tabsHtml(groups = [], count = 0) {
  const tab = (key, label, n, on) => `<button class="gx-tab" type="button" role="tab" id="gx-tab-${esc(key)}" aria-selected="${on}" aria-controls="gx-panel" tabindex="${on ? 0 : -1}" data-tab="${esc(key)}">${esc(label)}<span class="gx-tab__n">${n}</span></button>`;
  return `<span class="gx-tabs__pill" aria-hidden="true"></span>${tab('all', 'All', count, true)}${groups.map((g) => tab(g.key, LABELS[g.key] || g.title, g.count, false)).join('')}`;
}

export const listHtml = (items = []) => items.map(tileHtml).join('');

function init() {
  const section = document.querySelector('[data-graphics]');
  if (!section) return;
  const tabs = section.querySelector('[data-graphics-tabs]');
  const panel = section.querySelector('[data-graphics-panel]');
  const list = section.querySelector('[data-graphics-list]');
  const nav = section.querySelector('[data-graphics-nav]');
  const prev = section.querySelector('[data-graphics-prev]');
  const next = section.querySelector('[data-graphics-next]');
  // the kit's system.js gives every tablist its own clicks and keys, and shows one panel per tab; this one
  // filters a single panel itself: fresh buttons drop the kit's handlers, and the panel stays shown
  tabs.innerHTML = tabs.innerHTML;
  // reveal.js runs first and hides the marker and the counts until their entrance; it does not know these copies
  tabs.querySelectorAll('[data-rv]').forEach((el) => el.removeAttribute('data-rv'));
  panel.hidden = false;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = () => [...list.querySelectorAll('.gx')];
  const shown = () => tiles().filter((li) => !li.hidden);
  let current = 'all';
  let seq = 0;
  // a wide design (a banner) would lose its ends in a tall tile: it gets a double tile and shows whole, on a
  // soft blur of itself; a square one (a post) gets a square tile, so its sides stay
  const fit = (img) => {
    const box = img.parentElement;
    if (box?.dataset.fit !== 'cover') return;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio >= .9 && ratio <= 1.3) { box.closest('.gx[data-kind="image"]')?.classList.add('is-square'); return; }
    if (!(ratio > 1.3)) return;
    box.dataset.fit = 'wide';
    box.style.setProperty('--gx-bg', `url("${img.currentSrc || img.src}")`);
    box.closest('.gx')?.classList.add('is-wide');
  };
  const fitAll = () => list.querySelectorAll('img').forEach((img) => { if (img.complete && img.naturalWidth) fit(img); });
  list.addEventListener('load', (e) => { if (e.target instanceof HTMLImageElement) { fit(e.target); update(); } }, true);
  // a YouTube cover that is not there (an old Short has no tall one): the 4:3 one, which always is
  list.addEventListener('error', (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.dataset.fallback && img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
  }, true);
  fitAll();

  // the pill under the chosen tab: placed at once the first time, then it slides
  const pill = () => {
    const on = tabs.querySelector('[aria-selected="true"]');
    const p = tabs.querySelector('.gx-tabs__pill');
    if (!on || !p) return;
    p.style.width = `${on.offsetWidth}px`;
    p.style.transform = `translateX(${on.offsetLeft}px)`;
    if (!tabs.classList.contains('is-ready')) requestAnimationFrame(() => tabs.classList.add('is-ready'));
  };

  // the row: arrows only when the tiles do not all fit, each one off at its end (as the reviews' row)
  const gap = () => parseFloat(getComputedStyle(list).columnGap) || 0;
  const update = () => {
    const slides = list.scrollWidth > list.clientWidth + 2;
    nav.hidden = !slides;
    if (slides) list.tabIndex = 0; else list.removeAttribute('tabindex');
    prev.disabled = list.scrollLeft <= 2;
    next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
    // a tab row wider than the screen fades at the side that has more
    tabs.classList.toggle('is-more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 2);
  };
  const page = (dir) => {
    const tile = shown()[0];
    if (!tile) return;
    const s = tile.getBoundingClientRect().width + gap();
    const inView = Math.max(1, Math.floor((list.clientWidth + gap() + 2) / s));
    const target = Math.round(list.scrollLeft / s + dir * inView) * s;
    list.scrollTo({ left: Math.max(0, Math.min(target, list.scrollWidth - list.clientWidth)), behavior: still() ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  list.addEventListener('scroll', update, { passive: true });
  tabs.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(list);

  // videos play muted while they are on screen (not under reduced motion or Data Saver); a hidden tab's stop
  const quiet = () => still() || navigator.connection?.saveData;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !quiet()) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.4 }) : null;
  const watch = () => list.querySelectorAll('video').forEach((v) => io?.observe(v));

  const select = (key) => {
    if (key === current) return;
    current = key;
    const mine = ++seq;
    tabs.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t.dataset.tab === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `gx-tab-${key}`);
    pill();
    tabs.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still() ? 'auto' : 'smooth' });
    const leaving = shown();
    const before = panel.offsetHeight;
    const swap = () => {
      if (mine !== seq) return;
      tiles().forEach((li) => {
        li.getAnimations().forEach((a) => a.cancel());
        li.hidden = !(key === 'all' || li.dataset.group === key);
      });
      list.scrollLeft = 0;
      update();
      if (still()) return;
      const after = panel.offsetHeight;
      if (Math.abs(after - before) > 2) {
        panel.style.overflow = 'clip';
        panel.animate([{ height: `${before}px` }, { height: `${after}px` }], { duration: 460, easing: EASE }).finished
          .catch(() => {}).then(() => { panel.style.overflow = ''; });
      }
      shown().forEach((li, i) => li.animate(
        [{ opacity: 0, translate: '0 22px', scale: '.96' }, { opacity: 1, translate: '0 0', scale: '1' }],
        { duration: 560, delay: Math.min(i, 10) * 55, easing: EASE, fill: 'backwards' },
      ));
    };
    if (still() || !leaving.length) { swap(); return; }
    Promise.all(leaving.map((li) => li.animate([{ opacity: 1 }, { opacity: 0, translate: '0 10px', scale: '.98' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished))
      .catch(() => {}).then(swap);
  };

  tabs.addEventListener('click', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t) select(t.dataset.tab);
  });
  // the arrow keys move along the tabs (and choose), Home and End jump to the ends
  tabs.addEventListener('keydown', (e) => {
    const all = [...tabs.querySelectorAll('[role="tab"]')];
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const t = all[(to + all.length) % all.length];
    t.focus();
    select(t.dataset.tab);
  });
  new ResizeObserver(pill).observe(tabs);

  // a tile opens the work whole, with the previous and next of the tab
  let dialog = null;
  let at = null;
  const show = (li, dir = 0) => {
    at = li;
    const box = dialog.querySelector('.gx-view__media');
    const url = li.dataset.url;
    const label = li.querySelector('.gx__open').getAttribute('aria-label').replace(/^(Play|View): /, '');
    const yt = li.dataset.kind === 'youtube';
    box.innerHTML = yt
      ? `<div class="gx-view__yt" data-short="${li.dataset.short}"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(li.dataset.yt)}?autoplay=1&rel=0&playsinline=1" title="${esc(label)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
      : li.dataset.kind === 'video'
        ? `<video controls playsinline autoplay src="${esc(url)}"></video>`
        : `<img src="${esc(url)}" alt="${esc(label)}">`;
    dialog.querySelector('.gx-view__cap').innerHTML = li.querySelector('.gx__cap').innerHTML
      + (yt ? `<a class="gx-view__link" href="${esc(url)}" target="_blank" rel="noopener">Watch on YouTube</a>` : '');
    const many = shown().length > 1;
    dialog.querySelectorAll('.gx-view__nav').forEach((b) => { b.hidden = !many; });
    if (dir && !still()) box.firstElementChild.animate([{ opacity: 0, translate: `${dir * 28}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: EASE });
  };
  const step = (dir) => {
    const list = shown();
    if (list.length < 2 || !at) return;
    show(list[(list.indexOf(at) + dir + list.length) % list.length], dir);
  };
  const open = (li) => {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'gx-view';
      dialog.setAttribute('aria-label', 'Design work');
      dialog.innerHTML = `<button class="gx-view__close" type="button" aria-label="Close">${ARROW('m5 5 10 10M15 5 5 15')}</button>
        <figure class="gx-view__fig"><div class="gx-view__media"></div><figcaption class="gx-view__cap"></figcaption></figure>
        <button class="gx-view__nav gx-view__nav--prev" type="button" aria-label="Previous">${ARROW('M12.5 4.5 7 10l5.5 5.5')}</button>
        <button class="gx-view__nav gx-view__nav--next" type="button" aria-label="Next">${ARROW('M7.5 4.5 13 10l-5.5 5.5')}</button>`;
      dialog.querySelector('.gx-view__close').addEventListener('click', () => dialog.close());
      dialog.querySelector('.gx-view__nav--prev').addEventListener('click', () => step(-1));
      dialog.querySelector('.gx-view__nav--next').addEventListener('click', () => step(1));
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      });
      // closing stops a playing video and gives the focus back to its tile
      dialog.addEventListener('close', () => {
        dialog.querySelector('.gx-view__media').replaceChildren();
        at?.querySelector('.gx__open')?.focus({ preventScroll: true });
      });
      document.body.append(dialog);
    }
    show(li);
    dialog.showModal();
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.gx__open');
    if (b) open(b.closest('.gx'));
  });

  const ready = () => { pill(); watch(); update(); };
  ready();
  (document.fonts?.ready ?? Promise.resolve()).then(pill);

  // no-cache: always ask for the current lists, so new work and a new upload to the channel show soon after
  const get = (src) => fetch(src, { headers: { Accept: 'application/json' }, cache: 'no-cache' })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status)))).then((body) => body.data);
  Promise.all([get(section.dataset.src), section.dataset.yt ? get(section.dataset.yt) : null])
    .then(([work, yt]) => {
      const data = merge(work, yt);
      const sig = sigOf(data.items);
      if (sig === section.dataset.sig) return;
      section.dataset.sig = sig;
      if (!data.count) { section.hidden = true; return; }
      tabs.classList.remove('is-ready');
      tabs.innerHTML = tabsHtml(data.groups, data.count);
      list.innerHTML = listHtml(data.items);
      fitAll();
      list.scrollLeft = 0;
      current = 'all';
      panel.setAttribute('aria-labelledby', 'gx-tab-all');
      const wasHidden = section.hidden;
      section.hidden = false;
      ready();
      // a link to #graphics that came before the work did: go there now
      if (wasHidden && location.hash === '#graphics') section.scrollIntoView();
    })
    .catch(() => { /* the baked list stays */ });
}

if (typeof document !== 'undefined') init();
