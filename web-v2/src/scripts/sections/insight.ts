/**
 * S05 Daily insight — 17:30 · Dusk (HANDOFF-v2 rev 2 §2 S05).
 * u: -1..0 connection from S04 (15:30 darkens, Dusk rises; ring fades in right-centre, scale
 *          0.9 → 1, in 70–100%; clock 15:30 → 17:30)
 *  0 state 1  headline (first line) bottom-left; ring large right-centre
 *  1 state 2  full headline, text moves to the edge; ring scales up, edge highlight moves
 *  2 state 3  app card fades in inside the ring's opening; ring fills the screen (camera inside)
 *  3 state 4  card fully legible; ring still; small body at the edge
 *  > 3.6      connection to S06: the card fades out (0–30%), ring zooms out (S06, later)
 * The app card is real HTML (selectable), not an image.
 */
import { put, seg, window4, type Ctx } from '../anim';
import { along, pose, ANGLE, type Pose } from '../ring/poses';
import type { SectionMotion } from '../story';

let el: Record<string, HTMLElement | null> = {};
const END = 3.6;
const DUSK_LIGHT = 0.35; // between the Day and Night rigs: warm, lower key

export const insightStart = (ctx: Ctx): Pose =>
  pose({ x: ctx.mobile ? 0.12 : 0.2, y: ctx.mobile ? 0.12 : 0.02, w: ctx.mobile ? 0.8 : 0.4, ...ANGLE.threeQuarter, light: DUSK_LIGHT });

export const insight: SectionMotion = {
  init(r) {
    const q = (s: string) => r.querySelector<HTMLElement>(s);
    el = { h1: q('[data-i-h1]'), h2: q('[data-i-h2]'), head: q('[data-i-head]'), card: q('[data-i-card]'), body: q('[data-i-body]'), bar: q('[data-i-bar]') };
  },
  update(u, ctx) {
    const out = 1 - seg(u, END, END + 0.3);
    const headIn = seg(u, -0.2, 0.1);
    const toEdge = seg(u, 0.5, 1.3);
    put(el.head, { o: headIn * (1 - seg(u, 1.6, 2.1)) * out, x: ctx.mobile ? 0 : -24 * toEdge, yv: ctx.mobile ? 0 : 0.04 * toEdge }, ctx);
    put(el.h1, { o: 1 }, ctx);
    put(el.h2, { o: seg(u, 0.4, 1) }, ctx);
    const card = seg(u, 1.5, 2.1);
    put(el.card, { o: card * out, s: 0.94 + 0.06 * card }, ctx);
    if (el.bar) el.bar.style.setProperty('--p', String(seg(u, 1.8, 2.8)));
    put(el.body, { o: window4(u, 2.5, 3, END, END + 0.3) }, ctx);
  },
  ring(u, ctx: Ctx) {
    const m = ctx.mobile;
    const start = insightStart(ctx);
    return along(u, [
      [0, start],
      [1, pose({ ...start, x: m ? 0.06 : 0.1, y: m ? 0.06 : 0, w: m ? 1.1 : 0.62, ...ANGLE.threeQuarter, ry: ANGLE.threeQuarter.ry - 0.35, light: DUSK_LIGHT })],
      // through the opening: facing, very large, the card sits inside the hole
      [2, pose({ x: 0, y: 0, w: m ? 2.6 : 1.25, rx: -0.06, ry: 0.05, rz: 0, spin: Math.PI, uncap: 1, light: DUSK_LIGHT })],
      [3, pose({ x: 0, y: 0, w: m ? 2.6 : 1.25, rx: -0.06, ry: 0.05, rz: 0, spin: Math.PI, uncap: 1, light: DUSK_LIGHT })],
    ]);
  },
  // 04 → 05: fade in on the right-centre with scale 0.9 → 1 during 70–100%
  ringIn(x, ctx, from, to) {
    const t = seg(x, 0.7, 1);
    return { ...to, w: to.w * (0.9 + 0.1 * t), alpha: t };
  },
};
