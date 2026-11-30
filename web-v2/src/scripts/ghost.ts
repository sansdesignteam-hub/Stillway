/**
 * D-204: stage text takes the pointer and can be selected, so text nobody can see must not. Many
 * states wait at opacity 0 (neighbouring states, cross-fades, the S09 screens D-195 keeps painted),
 * set by several mechanisms; instead of knowing each, the computed result is read. Elements at
 * (cumulative) opacity 0, and text boxes whose text is all invisible, get data-ghost (global.css: no pointer, no
 * selection). Read only while the page is still — after a scroll, a fade or a click settles, when the
 * mouse moves and as a press starts — never during a scroll.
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
  const scan = () => {
    last = performance.now();
    for (const el of root.children) walk(el, 1);
  };
  let timers: number[] = [];
  // right after things settle, and again for the fades that outlast that
  const settle = () => {
    timers.forEach(clearTimeout);
    timers = [200, 700, 1600].map((ms) => window.setTimeout(scan, ms));
  };
  const scroller = root.closest('[data-scroller]')!;
  let scrolled = 0;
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
  window.addEventListener('pointerdown', scan, { capture: true, passive: true });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse' && !e.buttons && performance.now() - last > 300 && performance.now() - scrolled > 150) scan();
    },
    { passive: true },
  );
  settle();
  window.setTimeout(scan, 3000); // after the S01 intro
}
