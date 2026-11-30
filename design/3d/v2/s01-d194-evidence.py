"""
D-194 evidence: S01 plate on the D-186 photo (before) vs the Desk_Lamp photo (after).
    python3 design/3d/v2/s01-d194-evidence.py <dir with the D-186b plate/*.png + ring overlays>
Needs numpy + opencv-python (not Blender). "Before" files come from git: `git show 60f7887:design/3d/v2/plate/<file>`.
Writes renders/d194/s01-d194-*.{jpg,png,json}.
"""
import cv2, json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BEFORE, AFTER, OUT = sys.argv[1], HERE + "/plate", HERE + "/renders/d194"
W = np.array([0.2126, 0.7152, 0.0722], np.float32)
rd = lambda p: cv2.imread(p, cv2.IMREAD_UNCHANGED)
rgb = lambda im: im[..., 2::-1].astype(np.float32) / 255


def label(im, text):
    im = im.copy()
    cv2.rectangle(im, (0, 0), (18 + 15 * len(text), 44), (20, 20, 20), -1)
    cv2.putText(im, text, (10, 31), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (235, 235, 235), 2, cv2.LINE_AA)
    return im


def pair(a, b, la, lb, vertical=False, gap=16):
    a, b = label(a, la), label(b, lb)
    g = np.full((gap, a.shape[1], 3) if vertical else (a.shape[0], gap, 3), 18, np.uint8)
    return np.concatenate([a, g, b], 0 if vertical else 1)


def cover(im, w, h):
    s = max(w / im.shape[1], h / im.shape[0])
    r = cv2.resize(im, (round(im.shape[1] * s), round(im.shape[0] * s)), interpolation=cv2.INTER_AREA)
    x0, y0 = (r.shape[1] - w) // 2, (r.shape[0] - h) // 2
    return r[y0:y0 + h, x0:x0 + w]


def webframe(im, fw=2880, fh=1800, zoom=1.14, anchor=(0.503, 0.8)):
    """the web rest frame: object-fit cover, then CSS zoom about heroBg.anchor"""
    Hh, Ww = im.shape[:2]
    c = max(fw / Ww, fh / Hh); x0, y0 = (fw - Ww * c) / 2, (fh - Hh * c) / 2
    ax, ay = x0 + anchor[0] * Ww * c, y0 + anchor[1] * Hh * c
    k = c * zoom
    M = np.float32([[k, 0, ax + zoom * (x0 - ax)], [0, k, ay + zoom * (y0 - ay)]])
    return cv2.warpAffine(im, M, (fw, fh), flags=cv2.INTER_AREA)


BOX = {"pedestal_top_left": (1450, 1700, 1800, 1880), "pedestal_top_right": (2150, 2400, 1760, 1840),
       "pedestal_front": (1600, 2200, 2030, 2110), "pedestal_right_end": (2450, 2510, 1930, 2040),
       "desk_left": (1000, 1220, 1800, 2000), "desk_right": (2600, 2820, 1780, 1980),
       "desk_front": (1500, 2300, 2230, 2330), "desk_behind": (1500, 2300, 1600, 1690),
       "pedestal_shadow_left": (1150, 1260, 2060, 2130), "wall_behind_ring": (1300, 2500, 500, 1000)}


def numbers(d):
    plate, still, ov = rd(d + "/plate-s01-3840.png"), rd(d + "/still-s01-3840.png"), rd(d + "/ring-overlay-s01-3840.png")
    P, S = rgb(plate), rgb(still)
    out = {"boxes_rgb_8bit": {}, "boxes_luma_8bit": {}}
    for k, (x0, x1, y0, y1) in BOX.items():
        c = P[y0:y1, x0:x1].reshape(-1, 3).mean(0) * 255
        out["boxes_rgb_8bit"][k] = [round(float(v)) for v in c]; out["boxes_luma_8bit"][k] = round(float(c @ W), 1)
    L = out["boxes_luma_8bit"]
    desk = np.mean([L[k] for k in ("desk_left", "desk_right", "desk_front", "desk_behind")])
    out["desk_mean_luma_around_pedestal"] = round(float(desk), 1)
    out["pedestal_luma_over_desk"] = {k: round(L[k] / desk, 2) for k in L if k.startswith("pedestal_")}
    for tag, fn in (("", "ring-overlay-s01-3840.png"), ("_mobile", "ring-overlay-s01-mobile-3840.png")):
        o = rd(d + "/" + fn); st = rgb(rd(d + "/" + fn.replace("ring-overlay", "still")))
        m = o[..., 3] >= 250                                             # ring pixels (the shadow never gets there)
        v = (st @ W)[m] * 255
        ys, xs = np.where(m)
        out["ring_luma_8bit" + tag] = {"p05": round(float(np.percentile(v, 5)), 1), "p25": round(float(np.percentile(v, 25)), 1),
                                       "p50": round(float(np.percentile(v, 50)), 1), "p75": round(float(np.percentile(v, 75)), 1),
                                       "p95": round(float(np.percentile(v, 95)), 1), "mean": round(float(v.mean()), 1),
                                       "mean_rgb": [round(float(c)) for c in st[m].mean(0) * 255],
                                       "bbox_px": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]}
    return out, (plate[..., :3], still[..., :3], ov)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    nb, (pb_, sb, ob) = numbers(BEFORE); na, (pa, sa, oa) = numbers(AFTER)
    q = [cv2.IMWRITE_JPEG_QUALITY, 92]
    half = lambda im: cv2.resize(im, (1920, 1200), interpolation=cv2.INTER_AREA)
    cv2.imwrite(OUT + "/s01-d194-before-after-still-desktop.jpg", pair(half(sb), half(sa), "before: D-186b photo", "after: D-194 Desk_Lamp photo", vertical=True), q)
    cv2.imwrite(OUT + "/s01-d194-before-after-web-rest-frame-1440x900@2x.jpg",
                pair(cv2.resize(webframe(sb), (1440, 900), interpolation=cv2.INTER_AREA), cv2.resize(webframe(sa), (1440, 900), interpolation=cv2.INTER_AREA), "before (web rest frame)", "after (web rest frame)"), q)
    mb, ma = rd(BEFORE + "/still-s01-mobile-3840.png")[..., :3], rd(AFTER + "/still-s01-mobile-3840.png")[..., :3]
    cv2.imwrite(OUT + "/s01-d194-before-after-still-mobile-375x812@2x.jpg", pair(cover(mb, 750, 1624), cover(ma, 750, 1624), "before", "after"), q)
    cv2.imwrite(OUT + "/s01-d194-before-after-plate-mobile.jpg", pair(half(mb), half(ma), "before: mobile still (full frame)", "after", vertical=True), q)
    # 100 % crops
    c = lambda im, x0, y0, x1, y1: im[y0:y1, x0:x1]
    cv2.imwrite(OUT + "/s01-d194-before-after-contact-100pct.png", pair(c(sb, 1080, 1640, 2760, 2280), c(sa, 1080, 1640, 2760, 2280), "before 100%", "after 100%", vertical=True))
    cv2.imwrite(OUT + "/s01-d194-before-after-contact-left-shadow-100pct.png", pair(c(pb_, 1040, 1820, 1840, 2300), c(pa, 1040, 1820, 1840, 2300), "before 100% (plate)", "after 100% (plate)"))
    cv2.imwrite(OUT + "/s01-d194-before-after-right-end-100pct.png", pair(c(pb_, 2060, 1680, 2860, 2260), c(pa, 2060, 1680, 2860, 2260), "before 100% (plate)", "after 100% (plate)"))
    x0, y0, x1, y1 = na["ring_luma_8bit"]["bbox_px"]; m = 70
    cv2.imwrite(OUT + "/s01-d194-before-after-ring-100pct.png", pair(c(sb, x0 - m, y0 - m, x1 + m, y1 + m), c(sa, x0 - m, y0 - m, x1 + m, y1 + m), "before 100%", "after 100%"))
    json.dump({"before_D186b": nb, "after_D194": na, "boxes_px_3840_frame_x0_x1_y0_y1": BOX,
               "note": "8-bit display values measured on plate-s01-3840.png (boxes) and still-s01(-mobile)-3840.png (ring, overlay alpha >= 250)."},
              open(OUT + "/s01-d194-numbers.json", "w"), indent=1)
    print(json.dumps({"before": nb, "after": na}, indent=1))
