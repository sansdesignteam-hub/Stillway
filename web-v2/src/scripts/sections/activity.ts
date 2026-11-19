/**
 * S04 Activity & rest — 07:40 → 15:30 · Night (HANDOFF-v2 rev 2 §2 S04, follows V1 Daylight).
 * u: -1..0 connection from S03: numbers out (S03), ring shrinks/fades left, then title + strip
 *          come in from the right with 07:40 active (70–100%); clock 23:10 → 07:40
 *  0..4  state 1..5: the strip slides left one photo per state; the centred photo grows into the
 *        dashed frame; big time, status, duration, time list and navbar clock follow it
 *  > 4.6 connection to S05: frame, time, status, list fade (0–30%); 15:30 darkens and fades as
 *        Dusk rises (30–70%); the ring comes back in S05 (70–100%)
 * The ring is not drawn here (it is only on the finger in the photos).
 */
import { put, seg, clamp01, lerp, type Ctx } from '../anim';
import { pose, type Pose } from '../ring/poses';
import { insightStart } from './insight';
import type { SectionMotion } from '../story';

let root: HTMLElement;
let items: HTMLElement[] = [];
let ticks: HTMLElement[] = [];
let dots: HTMLElement[] = [];
let el: Record<string, HTMLElement | null> = {};
let times: string[] = [];
let shown = -1;
const END = 4.6;

export const activity: SectionMotion = {
  init(r) {
    root = r;
    const q = (s: string) => r.querySelector<HTMLElement>(s);
    items = [...r.querySelectorAll<HTMLElement>('[data-a-item]')];
    ticks = [...r.querySelectorAll<HTMLElement>('[data-a-tick]')];
    dots = [...r.querySelectorAll<HTMLElement>('[data-a-dot]')];
    times = items.map((i) => i.dataset.time!);
    el = {
      head: q('[data-a-head]'),
      frame: q('[data-a-frame]'),
      now: q('[data-a-now]'),
      list: q('[data-a-list]'),
      dotsWrap: q('[data-a-dots]'),
      time: q('[data-a-time]'),
      state: q('[data-a-state]'),
      detail: q('[data-a-detail]'),
      key: q('[data-a-key]'),
    };
  },
  update(u, ctx) {
    const inn = seg(u, -0.3, 0); // 70–100% of the incoming connection
    const x = u - END; // outgoing connection progress
    const uiOut = 1 - seg(x, 0, 0.3);
    const k = clamp01(u / 4) * 4; // active photo index, continuous

    put(el.head, { o: inn * uiOut, x: 60 * (1 - inn) }, ctx);
    put(el.frame, { o: inn * (1 - seg(u, 3.6, 4)) * uiOut }, ctx); // frame fades at the end of state 5
    put(el.now, { o: inn * uiOut }, ctx);
    put(el.list, { o: inn * uiOut }, ctx);
    put(el.dotsWrap, { o: inn * uiOut }, ctx);

    // strip geometry: active width A (4:5), small width s, gap g
    const W = window.innerWidth;
    const H = window.innerHeight;
    const A = ctx.mobile ? W * 0.78 : H * 0.62 * 0.8;
    const s = ctx.mobile ? A * 0.3 : H * 0.12 * 0.8;
    const g = ctx.mobile ? 14 : 22;
    const near = A / 2 + g + s / 2;
    const darken = seg(x, 0.3, 0.7);
    const enter = (1 - inn) * W * 0.5; // strip comes in from the right
    items.forEach((it, i) => {
      const d = i - k;
      const ad = Math.abs(d);
      let px = ad <= 1 ? d * near : Math.sign(d) * (near + (ad - 1) * (s + g));
      // state 5: the other photos leave to the left
      if (i < 4) px -= seg(u, 3.4, 4) * W * 0.6;
      const size = lerp(A, s, Math.min(1, ad));
      const last = i === 4;
      const o = inn * (last ? 1 - seg(x, 0.5, 0.95) : 1 - seg(u, 3.5, 4) * 0.999);
      put(it, { o, x: px + enter, s: size / A }, ctx);
      if (last) it.style.setProperty('--dark', darken.toFixed(3));
    });

    const idx = Math.round(k);
    if (idx !== shown) {
      shown = idx;
      const it = items[idx];
      if (el.time) el.time.textContent = it.dataset.time!;
      if (el.state) el.state.textContent = it.dataset.state!;
      if (el.detail) el.detail.textContent = it.dataset.detail!;
      if (el.key) el.key.dataset.state = it.dataset.state!.toLowerCase();
      ticks.forEach((t, i) => t.classList.toggle('is-active', i === idx));
      dots.forEach((t, i) => t.classList.toggle('is-active', i === idx));
      root.dataset.active = String(idx);
    }
  },
  clock(u) {
    return times[Math.round(clamp01(u / 4) * 4)] ?? '07:40';
  },
  // hidden; parked where S05 brings it back so 04 → 05 only needs a fade + scale 0.9 → 1
  ring(_u, ctx: Ctx) {
    const p = insightStart(ctx);
    return { ...p, w: p.w * 0.9, alpha: 0 };
  },
  // 03 → 04: the ring shrinks and fades out on the left (30–70%)
  ringIn(x, _ctx, from) {
    const t = seg(x, 0.3, 0.7);
    const to: Pose = { ...from, x: -0.34, w: from.w * 0.45, alpha: 0 };
    const o = {} as Pose;
    for (const key of Object.keys(from) as (keyof Pose)[]) o[key] = lerp(from[key], to[key], t);
    return o;
  },
};
