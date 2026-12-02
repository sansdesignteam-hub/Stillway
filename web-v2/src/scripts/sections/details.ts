/**
 * S06 Product details — 21:00 · Paper (D-208): one video played by the scroll. Details.astro has
 * the layout; the 3D version of D-144 … D-192 is in web-v2/_archive/s06-3d/.
 * u (screens): -1..0 connection from S05 (the camera backs out of the 3D ring, which shrinks and is
 *              gone before Paper has come down; then the video fades in on its first half second)
 *  0     State 1  video 0.5 s   "Made to be forgotten."
 *  0.7   State 2  video 3.0 s   "One quiet band"
 *  1.4   State 3  video 5.6 s   "Softened edges"
 *  1.9   State 4  video 7.6 s   no copy: the ring leaves the edge
 *  3.5   State 5  video 11.5 s  "Then, it just fit." (the fall and the finger get the longest stretch)
 *  3.5 → 4        hold
 *  > 4 to S07 (D-192, kept): the picture fades (on phones it also slides down), the copy slides up and
 *        fades, all gone at 60 % of the connection; then "Through the day." fades in (specs.ts)
 * The video: nothing is requested at page load. story.ts calls `preload` one section away; ONE file
 * is picked (AV1 if the browser says it can, else H.264; the 4:5 crop on upright screens) and loaded. The
 * scroll sets a target time; a short ease follows it and writes currentTime, never faster than the
 * decoder answers (no seek is queued behind a running one), and only while the target moves — an
 * idle page does no work here. Until the first frame is decoded, and if the file never arrives, the
 * still of the first frame shows. Reduced motion: the still of the last frame, the last state's copy,
 * no video request at all.
 */
import { view } from '../viewport';
import { put, seg, clamp01, window4, type Ctx } from '../anim';
import { pose } from '../ring/poses';
import type { SectionMotion } from '../story';
import { sections } from '../../content/sections';

const DEF = sections.find((d) => d.id === 'details')!;
const END = DEF.states - 1 + DEF.hold;
const SPECS_TIN = sections.find((d) => d.id === 'specs')!.tin;

/** scroll (u) → video time (s), linear between the states */
const KEYS: Array<[number, number]> = [
  [-0.5, 0],
  [0, 0.5],
  [0.7, 3.0],
  [1.4, 5.6],
  [1.9, 7.6],
  [3.5, 11.5],
];
/** 276 frames at 24 fps: the last frame starts at 11.458 s; never seek onto the very end */
const FPS = 24;
const LAST = 275 / FPS - 0.004;
function timeOf(u: number) {
  if (u <= KEYS[0][0]) return 0;
  for (let i = 1; i < KEYS.length; i++) {
    const [u1, t1] = KEYS[i];
    if (u <= u1) {
      const [u0, t0] = KEYS[i - 1];
      return Math.min(LAST, t0 + ((u - u0) / (u1 - u0)) * (t1 - t0));
    }
  }
  return LAST;
}

/** 06 → 07 (D-192): x = 0..1 of the connection; transform and opacity only, the same backwards */
const LEAVE = {
  move: (x: number) => seg(x, 0, 0.62),
  o: (x: number) => 1 - seg(x, 0.1, 0.6),
  /** travel in screen heights: the phone picture goes down and out, the copy up */
  media: 0.5,
  text: 0.18,
};

/** the upright layout and the 4:5 file (Details.astro uses the same query) */
const upright = typeof window === 'undefined' ? null : window.matchMedia('(max-aspect-ratio: 1/1)');

let el: Record<string, HTMLElement | null> = {};
let steps: HTMLElement[] = [];
let video: HTMLVideoElement | null = null;

/* ---- the video ---- */
/** which file is loading or loaded ('' = none yet) */
let src = '';
/** a frame of the current file has been decoded and is on screen */
let ready = false;
/** the file failed: the still stays, nothing is retried on this visit */
let failed = false;
/** where the scroll wants the video, where the ease is, and what was last written to the element */
let want = 0;
let eased = 0;
let written = -1;
let raf = 0;
let last = 0;
/** the ease: time constant in ms (63 % of the way in this time); short, so the picture never trails */
const EASE = 70;
/** below half a frame nothing new would be shown */
const STEP = 0.5 / FPS;

function tick(now: number) {
  raf = 0;
  if (!video || !src || failed) return;
  const dt = Math.min(100, now - last);
  last = now;
  eased += (want - eased) * (1 - Math.exp(-dt / EASE));
  if (Math.abs(want - eased) < STEP / 2) eased = want;
  // one seek at a time: while the decoder is busy the ease keeps going and the next write goes
  // straight to where it is by then
  // (once the ease has arrived, the exact time is written, not the last half-frame step)
  if (video.readyState >= 1 && !video.seeking && Math.abs(eased - written) >= (eased === want ? 0.001 : STEP)) {
    written = eased;
    video.currentTime = eased;
  }
  // settled: stop. A write still owed (the decoder was busy, or the file is not there yet) is picked
  // up by the `seeked` / `loadeddata` listeners, not by spinning here
  if (eased !== want) raf = requestAnimationFrame(tick);
}
function follow() {
  if (raf || !src || failed) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

function pick(mobile: boolean) {
  const av1 = !!video && video.canPlayType('video/mp4; codecs="av01.0.05M.08"') !== '';
  return `/s06/s06-${mobile ? 'mobile-4x5' : 'desktop-1080'}-${av1 ? 'av1' : 'h264'}.mp4`;
}

/** iOS Safari shows no frame of a video that has never played, and may refuse currentTime: one muted
 *  inline play() that is paused at once. Where autoplay is refused (Low Power Mode) the first tap or
 *  touch does it; until then the still shows. */
let unlocked = false;
function unlock() {
  if (!video || unlocked || failed || !src) return;
  let p: Promise<void> | undefined;
  try {
    p = video.play();
  } catch {
    return;
  }
  p?.then(() => {
    unlocked = true;
    video!.pause();
    written = -1;
    follow();
  }).catch(() => {
    /* not allowed yet: the gesture listeners below try again */
  });
}

function load(mobile: boolean) {
  if (!video) return;
  const next = pick(mobile);
  if (next === src) return;
  // first load, or the window crossed the phone breakpoint: the other crop
  src = next;
  ready = false;
  failed = false;
  unlocked = false;
  written = -1;
  eased = want;
  video.classList.remove('is-ready');
  video.preload = 'auto';
  video.src = next;
  video.load();
}

function initVideo(v: HTMLVideoElement) {
  video = v;
  v.muted = true;
  v.defaultMuted = true;
  // metadata is all iOS loads before a first play; data is what the others have by now
  for (const type of ['loadedmetadata', 'loadeddata'] as const)
    v.addEventListener(type, () => {
      unlock();
      written = -1;
      follow();
    });
  // a frame at the wanted time is decoded: the video takes over from the still
  const show = () => {
    if (ready || failed || v.readyState < 2 || v.seeking) return;
    // the first seek has not gone out yet: wait for it, so the video never shows another moment
    if (written < 0 && want > STEP) return follow();
    ready = true;
    v.classList.add('is-ready');
  };
  v.addEventListener('seeked', show);
  v.addEventListener('canplay', show);
  v.addEventListener('seeked', () => {
    if (Math.abs(eased - written) >= 0.001 || eased !== want) follow();
  });
  v.addEventListener('error', () => {
    failed = true;
    ready = false;
    v.classList.remove('is-ready');
  });
  // never plays on its own account
  v.addEventListener('ended', () => v.pause());
  const gesture = () => {
    if (unlocked || !src) return;
    unlock();
  };
  for (const type of ['touchend', 'click', 'keydown'] as const) window.addEventListener(type, gesture, { passive: true });
}

/** the still: the first frame, or for reduced motion the last one (the ring on the finger) */
function useLastStill(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-d-still]').forEach((s) => {
    const url = `/s06/s06-${s.dataset.dStill}-last.webp`;
    for (const a of ['srcset', 'src'] as const) {
      if (s.dataset[a]) s.dataset[a] = url; // still held back (scripts/lazy.ts)
      else if (s.hasAttribute(a)) s.setAttribute(a, url);
    }
  });
}

export const details: SectionMotion = {
  init(r) {
    const q = (s: string) => r.querySelector<HTMLElement>(s);
    el = { media: q('[data-d-media]'), head: q('[data-d-head]'), fits: q('[data-d-fits]') };
    steps = [...r.querySelectorAll<HTMLElement>('[data-d-step]')];
    const reduced = document.documentElement.classList.contains('reduced') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const v = r.querySelector<HTMLVideoElement>('[data-d-video]');
    if (reduced) {
      useLastStill(r);
      v?.remove();
    } else if (v) initVideo(v);
  },
  preload(ctx) {
    if (!ctx.reduced) load(!!upright?.matches);
  },
  update(u, ctx) {
    const R = ctx.reduced;
    // 06 → 07 (D-192): the picture and the copy leave (reduced motion: a fade only)
    const x = clamp01((u - END) / SPECS_TIN);
    const kept = R ? (u > END ? 0 : 1) : LEAVE.o(x);
    const move = R ? 0 : LEAVE.move(x) * view.h;
    // 05 → 06: in once Paper has come down over the Dusk
    const inn = R ? (u >= 0 ? 1 : 0) : seg(u, -0.45, -0.05);
    const o = inn * kept;
    // desktop: the picture is the whole screen, so it only fades (a slide would show its top edge)
    put(el.media, { o, y: upright?.matches ? move * LEAVE.media : 0 }, ctx);

    if (R) {
      // the last frame and the last state's copy
      put(el.head, { o: 0 }, ctx);
      steps.forEach((st) => put(st, { o: 0 }, ctx));
      put(el.fits, { o }, ctx);
      return;
    }

    // the crop follows the layout (a window resized from wide to upright, a phone turned)
    if (src && o > 0) load(!!upright?.matches);
    want = timeOf(u);
    if (o > 0 && src && Math.abs(want - written) >= 0.001) follow();

    // copy: one block per state, each gone before the next comes; none at state 4
    put(el.head, { o: window4(u, -0.32, -0.02, 0.28, 0.42), y: (1 - seg(u, -0.32, -0.02)) * 16 }, ctx);
    steps.forEach((st, i) => {
      const c = 0.7 * (i + 1);
      put(st, { o: window4(u, c - 0.26, c - 0.1, c + 0.18, c + 0.33), y: (1 - seg(u, c - 0.26, c - 0.1)) * 14 }, ctx);
    });
    const fits = seg(u, 2.95, 3.35);
    put(el.fits, { o: fits * kept, y: (1 - fits) * 16 - move * LEAVE.text }, ctx);
  },
  // no 3D ring in S06: the ring is in the video
  ring: () => pose({ x: 0, y: 0, w: 0.1, alpha: 0 }),
  // 05 → 06: the camera backs out of the ring (it shrinks, geometric so it reads as distance) and the
  // ring is gone before the video comes in
  ringIn(x, _ctx, from) {
    const t = seg(x, 0.05, 0.6);
    return { ...from, w: from.w * Math.pow(0.22, t), warm: from.warm * (1 - seg(x, 0.2, 0.6)), alpha: 1 - seg(x, 0.25, 0.55) };
  },
};
