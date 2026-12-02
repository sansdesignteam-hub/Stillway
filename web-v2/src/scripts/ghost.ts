/**
 * D-204: stage text takes the pointer and can be selected, so text nobody can see must not. Many
 * states wait at opacity 0 (neighbouring states, cross-fades, the S09 screens D-195 keeps painted),
 * set by several mechanisms; instead of knowing each, the computed result is read. Elements at
 * (cumulative) opacity 0, and text boxes whose text is all invisible, get data-ghost (global.css: no pointer, no
 * selection). Read only while the page is still — after a scroll, a fade or a click settles, when the
 * mouse moves, as a mouse or pen press starts and when a finger is held still — never during a scroll:
 * a swipe starts with a press too, and must not pay for a read (D-195).
 */
const TEXT = 'h1, h2, h3, h4, p, span, li, dt, dd, b, i, em, strong, small, output, a, button';

export function initGhost() {
  const root = document.querySelector<HTMLElement>('[data-scroller] .stage__scenes');
  if (!root) return;
  /** marks the subtree; true when some text in it can be seen */
  const walk = (el: Element, above: number): boolean => {
    const css = getComputedStyle(el);
    if (css.display === 'none') return false;
    // nested fades add up (S05: 6 % inside 6 %)
    const alpha = above * Number(css.opacity);
    const faded = alpha < 0.05;
    let seen = false;
    let text = false;
    for (const n of el.childNodes) {
      if (n.nodeType === Node.ELEMENT_NODE) {
        if (n instanceof SVGElement) continue;
        if (walk(n as Element, alpha)) seen = true;
        if (n.textContent?.trim()) text = true;
      } else if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
        text = true;
        if (css.visibility === 'visible') seen = true;
      }
    }
    const ghost = faded || (text && !seen && el.matches(TEXT));
    if (ghost !== el.hasAttribute('data-ghost')) el.toggleAttribute('data-ghost', ghost);
    return seen && !faded;
  };
  let last = 0;
  let scrolled = -1000;
  const scan = () => {
    last = performance.now();
    // a hidden scene (far from the scroll position) takes no pointer and no selection as it is
    for (const el of root.children) if (getComputedStyle(el).visibility !== 'hidden') walk(el, 1);
  };
  const moving = () => performance.now() - scrolled < 150;
  let touching = false;
  // the timed reads stand back while a finger is down or the page moves; both ask for them again
  const idle = () => {
    if (!touching && !moving()) scan();
  };
  let timers: number[] = [];
  // right after things settle, and again for the fades that outlast that
  const settle = () => {
    timers.forEach(clearTimeout);
    timers = [200, 700, 1600].map((ms) => window.setTimeout(idle, ms));
  };
  const scroller = root.closest('[data-scroller]')!;
  scroller.addEventListener(
    'scroll',
    () => {
      scrolled = performance.now();
      settle();
    },
    { passive: true },
  );
  root.addEventListener('transitionend', settle);
  window.addEventListener('click', settle);
  window.addEventListener('keyup', settle);
  window.addEventListener('resize', settle);
  window.addEventListener('pointerdown', (e) => e.pointerType !== 'touch' && scan(), { capture: true, passive: true });
  // touch: read only for a finger held still, in time for the long press (about 500 ms). A swipe moves
  // or scrolls first and reads nothing
  let hold = 0;
  let x0 = 0;
  let y0 = 0;
  const passive = { capture: true, passive: true } as const;
  window.addEventListener(
    'touchstart',
    (e) => {
      touching = true;
      timers.forEach(clearTimeout);
      clearTimeout(hold);
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      hold = window.setTimeout(() => !moving() && scan(), 250);
    },
    passive,
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      const t = e.touches[0];
      if (Math.hypot(t.clientX - x0, t.clientY - y0) > 8) clearTimeout(hold);
    },
    passive,
  );
  const lift = (e: TouchEvent) => {
    clearTimeout(hold);
    touching = e.touches.length > 0;
    if (!touching) settle();
  };
  window.addEventListener('touchend', lift, passive);
  window.addEventListener('touchcancel', lift, passive);
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse' && !e.buttons && performance.now() - last > 300 && !moving()) scan();
    },
    { passive: true },
  );
  settle();
  window.setTimeout(idle, 3000); // after the S01 intro
}
