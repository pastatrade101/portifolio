// The floating WhatsApp button (body > a.wa-float, the owner's ask on 16 Dec 2026), shipped as assets/wa-float.js.
// It steps out of the way while another WhatsApp button is on the screen, so the screen never shows the same
// action twice, and while a form field has focus, when a phone's keyboard covers the foot of the screen.
// Without script, or if anything here fails, it simply stays.
const float = document.querySelector('body > a.wa-float');

if (float) {
  const onScreen = new Set();
  let typing = false;
  const isField = (el) => el instanceof Element && el.matches('input:not([type="hidden"], [type="checkbox"], [type="radio"], [type="submit"], [type="button"]), textarea, select, [contenteditable="true"]');

  const update = () => {
    const hide = onScreen.size > 0 || typing;
    if (float.hasAttribute('data-hidden') === hide) return;
    float.toggleAttribute('data-hidden', hide);
    float.inert = hide;
  };

  const others = [...document.querySelectorAll('a.btn--wa')].filter((a) => a !== float);
  if ('IntersectionObserver' in window && others.length) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target));
      update();
    });
    others.forEach((a) => io.observe(a));
  }

  document.addEventListener('focusin', (e) => {
    if (isField(e.target)) { typing = true; update(); }
  });
  // moving from one field to the next is a focusout then a focusin: look once focus has landed, so it never flickers
  document.addEventListener('focusout', (e) => {
    if (!isField(e.target)) return;
    setTimeout(() => { typing = isField(document.activeElement); update(); }, 0);
  });
}
