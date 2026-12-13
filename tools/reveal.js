/*
  Section entrances for pastatrade101.com, on top of the kit's motion layer (assets/motion/motion.js).
  The build copies this file to site/assets/reveal.js; edit it here.

  The owner asked for motion in every section (13 Dec 2026). Every block of a section (a heading, a
  paragraph, a row, a card, a picture) rises 24px (16px on a phone) and fades in once, the first time it
  comes on screen; blocks that arrive together follow each other 80ms apart, and a picture settles from
  1.06 inside its frame. Timing and curve are the hero entrance's (motion.md: --m-ease-enter).

  - The hero keeps its own entrance; a dealt moment keeps its own motion (photo-chapters is left alone,
    word-highlight keeps its heading and statement and only its stats and tools rise).
  - The stats count with the kit's [data-m-count] (motion.js), which starts as they come on screen.
  - Nothing is hidden without script, under reduced motion, with <html data-motion="off">, in a headless
    screenshot (unless data-motion="live"), in print, or for a block already on screen (or above it) when
    this runs: only blocks still below the screen wait for their entrance.
  - It moves opacity, translate and scale with the Web Animations API, never transform or transition, so
    the hover layer's lift and zoom keep working on the same cards and pictures.
*/
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const shot = /HeadlessChrome/.test(navigator.userAgent) && html.dataset.motion !== 'live';
const EASE = 'cubic-bezier(.22,1,.36,1)';

// a block that enters as one piece
const UNIT = 'h2, h3, p, figure, img, picture, video, form, table, blockquote, article, .card, .tile, .work-item, .frame, .develop, .mock, .phones, .app-stage, .ic-chip-row, .replier, .btn, .faq__item';
// a list whose items enter one after another (a long one enters whole)
const LIST = 'ul, ol, dl';
// never touched: the footer's link columns, a dealt moment (picture-develops runs its own entrance) and its parts
const SKIP = '.closing__links, [data-moment], [class*="mo-"], script, style, template';

function collect(el, out, inMoment) {
  for (const c of el.children) {
    if (c.matches(SKIP) || (inMoment && c.tagName === 'H2')) continue;
    if (c.matches(LIST)) {
      if (c.children.length >= 2 && c.children.length <= 12) out.push(...c.children);
      else out.push(c);
    } else if (c.matches(UNIT) || !c.children.length) out.push(c);
    else collect(c, out, inMoment);
  }
}

function start() {
  const units = [];
  document.querySelectorAll('main > section:not(.hero)').forEach((s) => {
    if (/chapters/.test(s.dataset.moment || '')) return;
    collect(s.querySelector(':scope > .wrap') || s, units, !!s.dataset.moment);
  });
  const close = document.querySelector('.closing > .wrap');
  if (close) collect(close, units, false);

  // only what is still below the screen waits; anything a visitor could already see stays as it is
  const below = units.filter((u) => u.getBoundingClientRect().top > innerHeight);
  if (!below.length) return;
  below.forEach((u) => u.setAttribute('data-rv', ''));
  html.classList.add('m-rv');

  const dist = matchMedia('(max-width: 639px)').matches ? 16 : 24;
  const show = (u, delay) => {
    u.classList.add('is-rv'); // the CSS stops hiding it; the animation's backwards fill holds the first frame
    u.animate(
      [{ opacity: 0, translate: `0 ${dist}px` }, { opacity: 1, offset: 0.7 }, { opacity: 1, translate: '0 0' }],
      { duration: 800, delay, easing: EASE, fill: 'backwards' },
    );
    const img = u.matches('img') ? null : u.querySelector('img');
    if (img && img.parentElement && getComputedStyle(img.parentElement).overflow !== 'visible') {
      img.animate([{ scale: 1.06 }, { scale: 1 }], { duration: 1200, delay, easing: EASE, fill: 'backwards' });
    }
  };
  const io = new IntersectionObserver((entries) => {
    const hits = entries
      .filter((e) => e.isIntersecting)
      .map((e) => e.target)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    hits.forEach((u, i) => { io.unobserve(u); show(u, Math.min(i, 6) * 80); });
  }, { rootMargin: '0px 0px -8% 0px' });
  below.forEach((u) => io.observe(u));
  // print and "find in page" never meet a hidden block
  addEventListener('beforeprint', () => below.forEach((u) => u.classList.add('is-rv')));
}

if (!reduced && !shot && html.dataset.motion !== 'off' && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}
