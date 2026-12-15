/* The client review page (/review/<code>, built by tools/build.mjs as review/index.html; Caddy serves that file
   for every /review/<code>). Each client gets their own link from the SEO Check admin. The page reads the code
   from the address, asks /review-api/invite/<code> who it is for, and sends the review back there. It waits in
   the admin until it is published on the home page (#reviews). English and Kiswahili: the client switches, and
   the review is stored in the language the page was in when they sent it. */

// a review's length, as the portal checks it (Review::TEXT_MIN/MAX): two or three sentences, so the home page cards stay one size
const MIN = 60;
const MAX = 280;
const T = {
  en: {
    kicker: 'Client review',
    title: 'How was working with me?',
    lead: (first, project) => `${first ? `Hi ${first}, thank you` : 'Thank you'} for working with me${project ? ` on ${project}` : ''}. A short review helps other businesses choose with confidence. It takes about a minute.`,
    loading: 'Loading your review page…',
    rating: 'Your rating',
    tapStar: 'Tap a star',
    stars: ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'],
    text: 'Your review',
    textHint: 'Two or three sentences: what we built, and what changed for your business.',
    count: (n) => (n < MIN ? `${n} / ${MAX} · write at least ${MIN}` : `${n} / ${MAX}`),
    about: 'About you',
    name: 'Your name',
    nameHint: 'As it will show, for example Neema J.',
    company: 'Company',
    companyHint: 'Optional. It shows under your name.',
    consent: 'Pastory Joseph may show this review, with my name and company, on pastatrade101.com.',
    shown: 'Only your name, company, stars and words are shown.',
    send: 'Send my review',
    update: 'Save my changes',
    sending: 'Sending…',
    errRating: 'Choose 1 to 5 stars.',
    errText: `Write at least ${MIN} characters: about one full sentence.`,
    errName: 'Write your name.',
    errConsent: 'Tick the box so I may show your review.',
    fix: (n) => (n === 1 ? '1 thing to fix above.' : `${n} things to fix above.`),
    failed: 'Your review was not sent: the connection failed. Your words are still here; try again.',
    busy: 'Too many tries. Wait a minute, then send again.',
    thanks: (first) => `Thank you${first ? `, ${first}` : ''}!`,
    thanksLine: 'Your review is in. I read every review before it goes on my website.',
    change: 'Change my review',
    changeLine: 'You can change it until it is on the website.',
    closedTitle: 'Thank you!',
    closedLine: 'Your review has already been received.',
    see: 'See what clients say',
    badTitle: 'This review link does not open',
    badLine: 'Check that you opened the whole link from your message, or ask me for a new one.',
    ask: 'Ask on WhatsApp',
    offline: 'The page could not load. Check your connection and try again.',
    retry: 'Try again',
  },
  sw: {
    kicker: 'Maoni ya mteja',
    title: 'Kazi yetu ilikuwaje?',
    lead: (first, project) => `${first ? `Habari ${first}, asante` : 'Asante'} kwa kufanya kazi nami${project ? ` kwenye ${project}` : ''}. Maoni mafupi yanasaidia biashara nyingine kuchagua kwa uhakika. Inachukua kama dakika moja.`,
    loading: 'Inafungua ukurasa wako wa maoni…',
    rating: 'Alama yako',
    tapStar: 'Gusa nyota',
    stars: ['Mbaya', 'Wastani', 'Nzuri', 'Nzuri sana', 'Bora kabisa'],
    text: 'Maoni yako',
    textHint: 'Sentensi mbili au tatu: tulitengeneza nini, na nini kimebadilika kwenye biashara yako.',
    count: (n) => (n < MIN ? `${n} / ${MAX} · andika angalau ${MIN}` : `${n} / ${MAX}`),
    about: 'Kuhusu wewe',
    name: 'Jina lako',
    nameHint: 'Kama litakavyoonekana, kwa mfano Neema J.',
    company: 'Kampuni',
    companyHint: 'Si lazima. Inaonekana chini ya jina lako.',
    consent: 'Ninakubali Pastory Joseph aonyeshe maoni haya, pamoja na jina langu na kampuni, kwenye pastatrade101.com.',
    shown: 'Ni jina lako, kampuni, nyota na maneno yako tu ndivyo vitaonekana.',
    send: 'Tuma maoni yangu',
    update: 'Hifadhi mabadiliko',
    sending: 'Inatuma…',
    errRating: 'Chagua nyota 1 hadi 5.',
    errText: `Andika angalau herufi ${MIN}: kama sentensi moja kamili.`,
    errName: 'Andika jina lako.',
    errConsent: 'Weka alama kwenye kisanduku ili niweze kuonyesha maoni yako.',
    fix: (n) => (n === 1 ? 'Kuna jambo 1 la kurekebisha hapo juu.' : `Kuna mambo ${n} ya kurekebisha hapo juu.`),
    failed: 'Maoni hayakutumwa: mtandao umekatika. Maneno yako bado yapo; jaribu tena.',
    busy: 'Umejaribu mara nyingi mno. Subiri dakika moja, kisha utume tena.',
    thanks: (first) => `Asante sana${first ? `, ${first}` : ''}!`,
    thanksLine: 'Maoni yako yamefika. Ninasoma kila maoni kabla hayajawekwa kwenye tovuti yangu.',
    change: 'Badilisha maoni yangu',
    changeLine: 'Unaweza kuyabadilisha hadi yatakapowekwa kwenye tovuti.',
    closedTitle: 'Asante!',
    closedLine: 'Maoni yako yameshapokelewa.',
    see: 'Tazama maoni ya wateja',
    badTitle: 'Kiungo hiki cha maoni hakifunguki',
    badLine: 'Hakikisha umefungua kiungo kizima kutoka kwenye ujumbe wako, au niombe kipya.',
    ask: 'Uliza kwa WhatsApp',
    offline: 'Ukurasa haukupakia. Angalia mtandao wako kisha ujaribu tena.',
    retry: 'Jaribu tena',
  },
};
const API = '/review-api/invite/';

const $ = (sel, root = document) => root.querySelector(sel);
const page = $('[data-rv]');
const form = $('[data-rv-form]');
const views = { loading: $('[data-rv-view="loading"]'), form, done: $('[data-rv-view="done"]'), closed: $('[data-rv-view="closed"]'), bad: $('[data-rv-view="bad"]'), offline: $('[data-rv-view="offline"]') };
const status = $('[data-rv-status]');
const row = $('[data-rv-stars]');
const word = $('[data-rv-word]');
const textarea = $('#rv-text');
const counter = $('[data-rv-count]');

// the code: /review/ABCD2345, or ?c=ABCD2345 where the path cannot carry it
const code = ((location.pathname.match(/\/review\/([A-Za-z0-9]{6,12})\/?$/) || [])[1] || new URLSearchParams(location.search).get('c') || '').toUpperCase();
let lang = (() => {
  try { const saved = localStorage.getItem('review-lang'); if (saved === 'en' || saved === 'sw') return saved; } catch { /* private mode */ }
  return /^sw\b/i.test(navigator.language || '') ? 'sw' : 'en';
})();
let invite = null;
let view = 'loading';
let lastError = '';
const first = () => (invite?.for || '').trim().split(/\s+/)[0] || '';

function show(name) {
  view = name;
  Object.entries(views).forEach(([key, el]) => { if (el) el.hidden = key !== name; });
  page.dataset.view = name;
  paint();
}

function paint() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => {
    const v = t[el.dataset.t];
    if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-rv-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rvLang === lang)));
  $('[data-rv-lead]').textContent = invite ? t.lead(first(), invite.project) : '';
  $('[data-rv-lead]').hidden = !invite;
  row.querySelectorAll('input').forEach((input, i) => { input.setAttribute('aria-label', `${i + 1} · ${t.stars[i]}`); });
  word.textContent = row.dataset.value ? t.stars[row.dataset.value - 1] : t.tapStar;
  word.classList.toggle('is-empty', !row.dataset.value);
  count();
  $('[data-rv-submit]').textContent = invite?.state === 'submitted' ? t.update : t.send;
  $('[data-rv-thanks]').textContent = t.thanks(first());
  if (lastError) status.textContent = t[lastError] ?? '';
  // what the client sent, under the thank-you
  const r = invite?.review;
  const sent = $('[data-rv-sent]');
  sent.hidden = !r;
  if (r) {
    $('[data-rv-sent-stars]').setAttribute('aria-label', `${r.rating} / 5`);
    $('[data-rv-sent-stars]').querySelectorAll('svg').forEach((svg, i) => svg.classList.toggle('is-off', i >= r.rating));
    $('[data-rv-sent-text]').textContent = r.text;
    $('[data-rv-sent-text]').lang = r.language || 'en';
    $('[data-rv-sent-who]').textContent = [r.name, r.company].filter(Boolean).join(' · ');
  }
}

function setLang(next) {
  lang = next;
  try { localStorage.setItem('review-lang', lang); } catch { /* private mode */ }
  paint();
}

function stars(value) {
  row.dataset.value = value || '';
  row.querySelectorAll('.rv-star').forEach((star, i) => star.classList.toggle('is-on', i < value));
  word.textContent = value ? T[lang].stars[value - 1] : T[lang].tapStar;
  word.classList.toggle('is-empty', !value);
}

// the count at the foot of the review box: grey until the review is long enough, then green
function count() {
  const n = textarea.value.trim().length;
  counter.textContent = T[lang].count(n);
  counter.classList.toggle('is-ok', n >= MIN);
}
// a click on the box's foot is a click in the box
$('[data-rv-box-foot]').addEventListener('click', () => textarea.focus());

function fill(r) {
  form.elements.name.value = r?.name ?? invite.for ?? '';
  form.elements.company.value = r?.company ?? invite.company ?? '';
  textarea.value = r?.text ?? '';
  const pick = r ? form.querySelector(`input[name="rating"][value="${r.rating}"]`) : null;
  form.querySelectorAll('input[name="rating"]').forEach((input) => { input.checked = input === pick; });
  stars(r?.rating ?? 0);
  form.elements.consent.checked = Boolean(r);
}

async function load() {
  if (!/^[A-Z0-9]{6,12}$/.test(code)) { show('bad'); return; }
  show('loading');
  try {
    const res = await fetch(API + encodeURIComponent(code), { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (res.status === 404) { show('bad'); return; }
    if (!res.ok) throw new Error(String(res.status));
    invite = (await res.json()).data;
  } catch {
    show('offline');
    return;
  }
  fill(invite.review);
  show(invite.state === 'closed' ? 'closed' : invite.state === 'submitted' ? 'done' : 'form');
}

// checked on send only; each field says what to fix, in words
const CHECKS = [
  ['rating', () => Boolean(form.querySelector('input[name="rating"]:checked')), 'rv-rating-err', () => row],
  ['text', () => textarea.value.trim().length >= MIN, 'rv-text-err', () => textarea],
  ['name', () => form.elements.name.value.trim().length >= 2, 'rv-name-err', () => form.elements.name],
  ['consent', () => form.elements.consent.checked, 'rv-consent-err', () => form.elements.consent],
];
function mark(err, field, bad) {
  const el = document.getElementById(err);
  el.hidden = !bad;
  field.setAttribute('aria-invalid', String(bad));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = CHECKS.filter(([, ok, err, field]) => { const fail = !ok(); mark(err, field(), fail); return fail; });
  if (bad.length) {
    lastError = '';
    status.textContent = T[lang].fix(bad.length);
    const target = bad[0][3]();
    (target === row ? row.querySelector('input') : target).focus();
    return;
  }
  const button = $('[data-rv-submit]');
  button.disabled = true;
  lastError = '';
  status.textContent = T[lang].sending;
  try {
    const res = await fetch(API + encodeURIComponent(code), {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.elements.name.value.trim(),
        company: form.elements.company.value.trim(),
        rating: Number(form.querySelector('input[name="rating"]:checked').value),
        text: textarea.value.trim(),
        language: lang,
        consent: true,
        website: form.elements.website.value,
      }),
    });
    if (res.status === 404) { show('bad'); return; }
    if (res.status === 409) { invite = { ...invite, state: 'closed' }; show('closed'); return; }
    if (res.status === 429) { lastError = 'busy'; status.textContent = T[lang].busy; return; }
    if (res.status === 422) {
      const body = await res.json().catch(() => ({}));
      const fields = new Set((body.errors || []).map((x) => x.field));
      const failed = CHECKS.filter(([key]) => fields.has(key));
      failed.forEach(([, , err, field]) => mark(err, field(), true));
      status.textContent = T[lang].fix(Math.max(1, failed.length));
      return;
    }
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()).data;
    invite = { ...invite, ...(data.review ? data : { state: 'submitted' }) };
    status.textContent = '';
    show('done');
    $('[data-rv-thanks]').focus();
  } catch {
    lastError = 'failed';
    status.textContent = T[lang].failed;
  } finally {
    button.disabled = false;
  }
});

// a fixed field clears as it is changed
form.addEventListener('input', (e) => {
  const check = CHECKS.find(([key]) => e.target.name === key);
  if (check && check[1]()) mark(check[2], check[3](), false);
  if (!lastError && !form.querySelector('[aria-invalid="true"]')) status.textContent = '';
  if (e.target === textarea) count();
});
row.addEventListener('change', (e) => stars(Number(e.target.value)));
row.addEventListener('mouseover', (e) => {
  const star = e.target.closest('.rv-star');
  if (!star) return;
  row.classList.add('is-hovering');
  row.querySelectorAll('.rv-star').forEach((s, i) => s.classList.toggle('is-hover', i <= [...row.children].indexOf(star)));
});
row.addEventListener('mouseleave', () => { row.classList.remove('is-hovering'); row.querySelectorAll('.rv-star').forEach((s) => s.classList.remove('is-hover')); });
document.querySelectorAll('[data-rv-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.rvLang)));
$('[data-rv-change]').addEventListener('click', () => { fill(invite.review); show('form'); textarea.focus(); });
$('[data-rv-retry]').addEventListener('click', load);
textarea.maxLength = MAX;

load();
