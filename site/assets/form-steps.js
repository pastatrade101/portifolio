/* The quote form in two steps: the kind of business first, then the four answers.
   Without this script both steps show at once and the form still sends (system.js posts it).
   This script only shows one step at a time; checking the fields and sending stay in system.js. */
const form = document.querySelector('form.form--steps');
if (form) {
  const steps = [...form.querySelectorAll('[data-step]')];
  const radios = [...form.querySelectorAll('input[name="industry"]')];
  const error = form.querySelector('#f-industry-err');
  const status = form.querySelector('[data-form-status]');
  const nextRow = form.querySelector('[data-step-next-row]');
  const next = form.querySelector('[data-step-next]');
  const back = form.querySelector('[data-step-back]');
  const againRow = form.querySelector('[data-step-again-row]');
  const again = form.querySelector('[data-step-again]');
  const picked = form.querySelector('[data-step-picked]');
  const pickedName = form.querySelector('[data-step-picked-name]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const chosen = () => radios.find((r) => r.checked);
  // a new request starts: the line about the last one (sent, or not sent) goes
  const clearStatus = () => { if (status && form.dataset.at !== '2') status.textContent = ''; };
  const clearError = () => { radios.forEach((r) => r.removeAttribute('aria-invalid')); error.hidden = true; };

  // the top of the form (its step line and question) shows under the sticky nav (scroll-margin-top in the page CSS)
  const bringIntoView = () => {
    const top = form.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.4) form.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };

  const show = (at, focus) => {
    form.dataset.at = String(at);
    steps.forEach((s) => { s.hidden = s.dataset.step !== String(at); });
    againRow.hidden = at !== 'sent';
    if (at === 2) pickedName.textContent = chosen()?.value || '';
    if (!focus) return;
    bringIntoView();
    const target = at === 1 ? (chosen() || radios[0]) : at === 2 ? form.querySelector('#f-name') : again;
    target?.focus({ preventScroll: true });
  };

  const moveOn = () => {
    if (chosen()) { clearError(); show(2, true); return; }
    radios.forEach((r) => r.setAttribute('aria-invalid', 'true'));
    error.hidden = false;
    radios[0].focus();
  };

  form.querySelectorAll('.form__count').forEach((c) => { c.hidden = false; });
  nextRow.hidden = false;
  picked.hidden = false;

  // a tap or a click on a kind of business moves straight on; the arrow keys and Space only choose
  // (the one already chosen too, after Change). A label's click reaches its radio as a second click: one move only.
  let byPointer = false;
  const choices = form.querySelector('.choices');
  choices.addEventListener('pointerdown', () => { byPointer = true; });
  form.addEventListener('keydown', () => { byPointer = false; });
  choices.addEventListener('click', (e) => {
    const radio = e.target.closest('.choice')?.querySelector('input');
    if (!byPointer || !radio?.checked) return;
    byPointer = false;
    // the chosen tile shows for a moment, then step 2; the same tap must not land on the field that
    // appears under the finger, so the form takes no taps for a short while after the switch
    setTimeout(() => {
      form.style.pointerEvents = 'none';
      moveOn();
      setTimeout(() => { form.style.pointerEvents = ''; }, 450);
    }, 220);
  });
  radios.forEach((r) => r.addEventListener('change', () => { clearError(); clearStatus(); }));
  next.addEventListener('click', moveOn);
  back.addEventListener('click', () => show(1, true));
  again.addEventListener('click', () => { status.textContent = ''; show(1, true); });
  // Enter in step 1 moves on instead of sending. This capture listener runs before system.js's submit check.
  form.addEventListener('submit', (e) => {
    if (form.dataset.at !== '1') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    moveOn();
  }, true);
  // system.js empties the form only after the address answered 2xx: the steps go and the sent line stands alone
  form.addEventListener('reset', () => setTimeout(() => show('sent', true)));

  show(1, false);
}
