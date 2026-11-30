/**
 * D-195 M-11: the page scrolls inside one full-height wrapper, never the document.
 * On phones the browser shows and hides its address bar / toolbar only while the DOCUMENT scrolls
 * (and resizes the viewport as it does: the 3D canvas and every pinned section had to follow). With
 * html and body fixed (global.css) the document has nothing to scroll, so the bars stay where they
 * are and the viewport keeps one height for the whole visit. Same structure as ayocin.com (html and
 * body fixed, one `overflow-y: auto` wrapper that Lenis drives, the pinned layers inside it).
 * Everything that used window.scrollY / window.scrollTo goes through here. Without the wrapper
 * (404 page) these fall back to the window.
 */
export const scroller: HTMLElement | null = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-scroller]');
export const scrollContent: HTMLElement | null = scroller?.querySelector<HTMLElement>('[data-scroll-content]') ?? null;

/** scroll position in px (what window.scrollY was) */
export const scrollY = (): number => (scroller ? scroller.scrollTop : window.scrollY);
/** jump (default) or let the browser animate to a position */
export const scrollToY = (top: number, behavior: ScrollBehavior = 'instant') => (scroller ?? window).scrollTo({ top, behavior });
/** page y of an element's top edge (the wrapper's own top is the viewport's) */
export const pageTop = (el: Element): number => el.getBoundingClientRect().top - (scroller?.getBoundingClientRect().top ?? 0) + scrollY();
