/**
 * Motion entry for Stillway V2.
 * - Lenis smooth scroll on the GSAP ticker (skipped for reduced motion).
 * - story.ts: the fixed stage, sections, clock, rail, navbar theme — updated every tick.
 * - The ring (three.js) loads lazily after first paint and joins the story when ready.
 * - Mobile menu panel.
 */
import { view } from './viewport';
import { scroller, scrollContent, scrollY, scrollToY, pageTop } from './scroll';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { initStory } from './story';
import { loadRing } from './ring';
import { initGhost } from './ghost';

declare global {
  interface Window {
    __stillwayMotion?: boolean;
  }
}

export let lenis: Lenis | null = null;

export function initMotion() {
  window.__stillwayMotion = true;
  // D-135 inspect mode: ?inspect lets the DevTools picker reach the stage (text, images) instead
  // of the empty scroll tracks; see global.css "inspect mode". No effect without the parameter.
  // D-182: local dev server only; removed from production builds.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('inspect')) document.documentElement.classList.add('inspect');
  // dev only: ?reduced-test on localhost simulates prefers-reduced-motion (review screenshots)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduced');

  if (!reduced) {
    // D-195 M-11: Lenis drives the scroll wrapper (scripts/scroll.ts), not the window
    lenis = new Lenis({ ...(scroller && scrollContent ? { wrapper: scroller, content: scrollContent } : {}), lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
    gsap.ticker.add((time) => lenis!.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const story = initStory({ reduced, subscribe: (fn) => gsap.ticker.add(fn) });

  // Reduced motion: no WebGL; the still poses from the 3D Designer (public/ring-fallback) stand in.
  const canvas = document.querySelector<HTMLCanvasElement>('[data-ring-canvas]');
  if (canvas && !reduced) {
    const start = () =>
      loadRing()
        // D-191: evaluating three.js and creating the WebGL context are two turns, not one long task
        .then((m) => new Promise<typeof m>((ok) => setTimeout(() => ok(m), 0)))
        .then(({ createRingStage }) => createRingStage(canvas))
        .then((r) => r && story.setRing(r))
        .catch(() => {
          /* no WebGL / model failed: the story reads without the ring */
        });
    if ('requestIdleCallback' in window) (window as any).requestIdleCallback(start, { timeout: 800 });
    else setTimeout(start, 200);
  }

  initMenu();
  initAnchors();
  initKeys();
  initCleanUrl(story.frame);
  initGhost();
}

/** D-195 M-11: Space, Page Up / Down, Home, End and the arrows scroll the document by default; with
 * nothing focused (the body) there is no document to scroll any more, so they are passed on to the
 * wrapper. With the focus inside the wrapper (a link, a button, the wrapper itself) the browser
 * already scrolls it, and keys a control uses itself (Space on a button) are left alone. */
function initKeys() {
  if (!scroller) return;
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t && t !== document.body && t !== document.documentElement) return;
    if (document.documentElement.classList.contains('menu-open')) return;
    const page = scroller.clientHeight * 0.875;
    const by: Record<string, number> = { ArrowDown: 40, ArrowUp: -40, PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page };
    const max = scroller.scrollHeight - scroller.clientHeight;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? max : e.key in by ? Math.min(max, Math.max(0, (lenis?.targetScroll ?? scrollY()) + by[e.key])) : null;
    if (to === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(to, e.key.startsWith('Arrow') ? { lerp: 0.2 } : { duration: 0.6 });
    else scrollToY(to, 'auto');
  });
}

/** where an in-page target lands: state 1 of the section (after its incoming connection) */
function landing(target: HTMLElement) {
  const vh = view.h;
  return pageTop(target) + Number(target.dataset.tin ?? 0) * vh;
}

/** D-204: the URL never carries a #section and a load always starts at the top: Base.astro strips a
 * hash before the browser can jump to it. A hash added to the open tab (an old link typed in the
 * address bar) is a same-page jump, so it is undone here. */
function initCleanUrl(frame: () => void) {
  if (!scroller) return;
  window.addEventListener('hashchange', () => {
    if (!location.hash) return;
    history.replaceState(history.state, '', location.pathname + location.search);
    lenis?.scrollTo(0, { immediate: true, force: true });
    scrollToY(0);
    frame();
  });
}

/** In-page links scroll with Lenis and leave the URL alone (D-204); their targets are the tracks. */
function initAnchors() {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      if (id === '#main') {
        // skip link: focus only, no #main in the URL (D-204)
        e.preventDefault();
        document.getElementById('main')?.focus({ preventScroll: true });
        return;
      }
      const target = id === '#top' ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu?.();
      // land on state 1 of the section (after its incoming connection)
      const y = target === 0 ? 0 : landing(target);
      if (lenis) lenis.scrollTo(y, { duration: 1.6 });
      else scrollToY(y, 'auto');
    }),
  );
}

let closeMenu: (() => void) | null = null;
/** Mobile menu panel, same behaviour as V1 (D-053): focus trap, Escape, backdrop closes. */
function initMenu() {
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const openers = [...document.querySelectorAll<HTMLButtonElement>('[data-menu-open]')];
  if (!menu || !openers.length) return;
  const panel = menu.querySelector<HTMLElement>('.menu__panel')!;
  const closeBtn = menu.querySelector<HTMLButtonElement>('.menu__close')!;
  let lastFocus: HTMLElement | null = null;
  const setOpen = (open: boolean) => {
    menu.classList.toggle('is-open', open);
    menu.toggleAttribute('hidden', false);
    document.documentElement.classList.toggle('menu-open', open);
    openers.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (open) {
      lenis?.stop();
      lastFocus = document.activeElement as HTMLElement;
      window.setTimeout(() => closeBtn.focus(), 60);
    } else {
      lenis?.start();
      // start() reads the position while the wrapper is still `.lenis-stopped` (overflow: clip, which
      // reads 0): "Home" was then ignored and the other menu links set off from the top. Read again
      lenis?.scrollTo(scrollY(), { immediate: true, force: true });
      lastFocus?.focus?.();
    }
  };
  closeMenu = () => menu.classList.contains('is-open') && setOpen(false);
  openers.forEach((b) => b.addEventListener('click', () => setOpen(true)));
  menu.querySelectorAll('[data-menu-close]').forEach((el) => el.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Tab') {
      const f = [...panel.querySelectorAll<HTMLElement>('a, button')];
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => e.matches && closeMenu?.());
}
