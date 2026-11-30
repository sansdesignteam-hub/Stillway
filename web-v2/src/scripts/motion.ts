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
  if (!initRestore(story.frame)) initDeepLink(story.frame);
}

/** D-195 M-11: the browser restores the DOCUMENT's scroll position on a reload or back / forward, not
 * the wrapper's. The position is kept for the tab and put back, so a reload stays where it was. */
const KEEP = 'stillway:y';
function initRestore(frame: () => void) {
  if (!scroller) return false;
  const save = () => {
    try {
      sessionStorage.setItem(KEEP, String(Math.round(scrollY())));
    } catch {
      /* private mode: a reload then opens on the section in the hash */
    }
  };
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (!nav || nav.type === 'navigate') return false;
  let y = 0;
  try {
    y = Number(sessionStorage.getItem(KEEP) ?? 0);
  } catch {
    return false;
  }
  if (!(y > 0)) return false;
  lenis?.scrollTo(y, { immediate: true, force: true });
  scrollToY(y);
  frame();
  return true;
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

/** QA HE-06: a link that carries #section opens on that section. A reload or back / forward keeps the
 * scroll position the browser restores. */
function initDeepLink(frame: () => void) {
  const id = location.hash.slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target || !target.matches('.track, .track > span')) return;
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (nav && nav.type !== 'navigate') return;
  let moved = false; // the visitor has taken over: no more correcting
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => window.addEventListener(t, () => (moved = true), { once: true, passive: true }));
  const go = () => {
    if (moved) return;
    const y = landing(target);
    lenis?.scrollTo(y, { immediate: true, force: true });
    // the wrapper too: Lenis skips a target it believes it is already at, while the native anchor
    // jump may have moved the page since
    scrollToY(y);
    frame();
  };
  go();
  // again after the browser's own jump to the anchor, which can come after load
  const again = () => [0, 300, 800].forEach((ms) => window.setTimeout(go, ms));
  if (document.readyState === 'complete') again();
  else window.addEventListener('load', again, { once: true });
}

/** In-page links scroll with Lenis; the hash targets are the tracks. */
function initAnchors() {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      if (id === '#main') return; // skip link: focus only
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
