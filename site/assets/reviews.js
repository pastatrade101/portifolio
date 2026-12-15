/* Client reviews on the home page (#reviews).
   The reviews are written by clients through their own review link (/review/<code>) and published from the
   SEO Check admin (seo.pastatrade101.com/admin/reviews). tools/build.mjs imports cardHtml and summaryHtml from
   here and bakes the published reviews into the page, so it reads without JavaScript; in the browser the list
   is refreshed from /review-api/ (the portal's public list, through this site's Caddy), so a review shows a few
   minutes after it is published, and one that is hidden goes. The section stays hidden while there are none.
   The cards sit three in a row (two on a tablet, one and a peek on a phone), all one height; when there are
   more than fit, the row slides: swipe, or the arrows under it, which page by the cards in view. A card shows
   four lines at most (a review is 60 to 280 characters); a longer one ends with "Read more", which opens the
   whole review in a dialog, so no card grows. A short review is set a size larger, to fill its card. */

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STAR = 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';
// an opening quote mark, filled: it sits on the orange disc the site's buttons carry
const QUOTE = 'M4 18.5v-5.2C4 8.9 6.3 6.1 10.2 5l.8 1.9c-2.3.9-3.5 2.6-3.6 4.6H10v7H4Zm10 0v-5.2c0-4.4 2.3-7.2 6.2-8.3l.8 1.9c-2.3.9-3.5 2.6-3.6 4.6H20v7h-6Z';
const TONES = 4;
const toneOf = (name) => [...String(name || '?')].reduce((n, c) => n + c.codePointAt(0), 0) % TONES;
const one = (n) => (Number.isInteger(n) ? `${n}.0` : String(n));

export function starsHtml(rating, cls = 'stars') {
  const r = Math.max(0, Math.min(5, Math.round(rating)));
  return `<span class="${cls}" role="img" aria-label="${r} out of 5 stars">${[1, 2, 3, 4, 5].map((n) => `<svg viewBox="0 0 24 24" aria-hidden="true"${n > r ? ' class="is-off"' : ''}><path d="${STAR}"/></svg>`).join('')}</span>`;
}

export function cardHtml(r) {
  return `
        <li class="review">
          <figure class="review__fig">
            <div class="review__head"><span class="review__quote" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${QUOTE}"/></svg></span>${starsHtml(r.rating, 'stars review__stars')}</div>
            <blockquote class="review__text" data-size="${String(r.text || '').length <= 110 ? 'l' : 'm'}"${r.language && r.language !== 'en' ? ` lang="${esc(r.language)}"` : ''}><p>${esc(r.text)}</p></blockquote>
            <figcaption class="review__who"><span class="review__avatar" data-tone="${toneOf(r.name)}" aria-hidden="true">${esc(r.initials)}</span><span class="review__name"><strong>${esc(r.name)}</strong>${r.company ? `<span>${esc(r.company)}</span>` : ''}</span></figcaption>
          </figure>
        </li>`;
}

export function summaryHtml(count, average) {
  if (!count) return '';
  return `<span class="reviews__avg">${esc(one(average))}</span><span class="reviews__of">${starsHtml(average, 'stars')}<span>${count === 1 ? '1 client review' : `${count} client reviews`}</span></span>`;
}

function init() {
  const section = document.querySelector('[data-reviews]');
  if (!section) return;
  const track = section.querySelector('[data-reviews-list]');
  const sum = section.querySelector('[data-reviews-sum]');
  const nav = section.querySelector('[data-reviews-nav]');
  const prev = section.querySelector('[data-reviews-prev]');
  const next = section.querySelector('[data-reviews-next]');
  const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  // a review longer than its card's four lines: "Read more" at the foot opens it whole in a dialog
  let dialog = null;
  const open = (li) => {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'review-dialog';
      dialog.setAttribute('aria-label', 'Client review');
      dialog.innerHTML = '<button class="review-dialog__close" type="button" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><div class="review-dialog__body"></div>';
      dialog.querySelector('.review-dialog__close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
      document.body.append(dialog);
    }
    const fig = li.querySelector('.review__fig').cloneNode(true);
    fig.querySelectorAll('.review__more').forEach((b) => b.remove());
    dialog.querySelector('.review-dialog__body').replaceChildren(fig);
    dialog.showModal();
  };
  const fit = () => track.querySelectorAll('.review').forEach((li) => {
    const words = li.querySelector('.review__text p');
    const long = words.scrollHeight > words.clientHeight + 2;
    let more = li.querySelector('.review__more');
    if (long && !more) {
      more = document.createElement('button');
      more.type = 'button';
      more.className = 'review__more';
      more.textContent = 'Read more';
      more.setAttribute('aria-haspopup', 'dialog');
      more.addEventListener('click', () => open(li));
      li.querySelector('.review__who').append(more);
    } else if (!long && more) more.remove();
  });

  // the slider: arrows only when the cards do not all fit, each one off at its end
  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = () => {
    const card = track.querySelector('.review');
    return card ? card.getBoundingClientRect().width + gap() : 0;
  };
  const update = () => {
    const slides = track.scrollWidth > track.clientWidth + 2;
    nav.hidden = !slides;
    // a row that slides can be scrolled with the keyboard's arrows once it has the focus
    if (slides) track.tabIndex = 0; else track.removeAttribute('tabindex');
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  const page = (dir) => {
    const s = step();
    if (!s) return;
    // the cards in view: the last one has no gap after it
    const inView = Math.max(1, Math.floor((track.clientWidth + gap() + 2) / s));
    // land on a card's start, so a click never leaves half a card at the edge
    const target = Math.round(track.scrollLeft / s + dir * inView) * s;
    track.scrollTo({ left: Math.max(0, Math.min(target, track.scrollWidth - track.clientWidth)), behavior: smooth() });
  };
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => { fit(); update(); }).observe(track);

  const settle = () => {
    fit();
    update();
    (document.fonts?.ready ?? Promise.resolve()).then(() => { fit(); update(); });
  };
  settle();

  // no-cache: always ask for the current list, so a review shows as soon as it is published
  fetch(section.dataset.src, { headers: { Accept: 'application/json' }, cache: 'no-cache' })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
    .then(({ data }) => {
      const ids = (data.items || []).map((r) => r.id).join(',');
      if (ids === section.dataset.ids && String(data.count) === section.dataset.count) return;
      section.dataset.ids = ids;
      section.dataset.count = String(data.count);
      if (!data.count) { section.hidden = true; return; }
      track.innerHTML = data.items.map(cardHtml).join('');
      track.scrollLeft = 0;
      sum.innerHTML = summaryHtml(data.count, data.average);
      section.hidden = false;
      settle();
    })
    .catch(() => { /* the baked list stays */ });
}

if (typeof document !== 'undefined') init();
