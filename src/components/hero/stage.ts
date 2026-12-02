export type Point = { x: number; y: number };
type CanPose = Point & { h: number; r: number };
export type Frames<T> = readonly [T, T, T];

/**
 * Positions are in design pixels and point at the centre of each element,
 * except the tagline which is anchored at its top-left corner like in Figma.
 * Index 0..2 maps to the three Figma frames (Energy Drink 001, 002, 003).
 */
export type StageLayout = {
  kind: "landscape" | "portrait";
  width: number;
  height: number;
  /** Largest height the hero can reaches, so the image is only ever scaled down. */
  heroBase: number;
  /** Largest height a line-up can reaches. */
  lineupBase: number;
  hero: readonly [CanPose, CanPose];
  header: { size: number; stretch: number; rotate: number; at: Frames<Point> };
  photo: { width: number; at: Frames<Point> };
  tagline: { size: number; at: Frames<Point> };
  slots: readonly CanPose[];
  /** How far below its slot a line-up can waits before frame three. */
  drop: number;
  platform: { width: number; height: number; at: Point };
  infoGap: number;
  glow: { width: number; height: number; at: Frames<Point> };
  /** Top of the first frame's bottom bar (null when it is pinned to the stage bottom) and its exit distance. */
  bar: { top: number | null; exit: number };
};

export const CAN_RATIO = 0.3786;
export const PHOTO_RATIO = 920 / 884;
export const CENTER_SLOT = 2;

export const landscape: StageLayout = {
  kind: "landscape",
  width: 1920,
  height: 1098,
  heroBase: 1488,
  lineupBase: 677,
  hero: [
    { x: 960, y: 488, h: 896, r: 90 },
    { x: 960, y: 571, h: 1488, r: 90 },
  ],
  header: {
    size: 575,
    stretch: 103,
    rotate: 0,
    at: [
      { x: 989, y: 496 },
      { x: 989, y: -574 },
      { x: 989, y: -574 },
    ],
  },
  photo: {
    width: 884,
    at: [
      { x: 506, y: 1761 },
      { x: 506, y: 582 },
      { x: 506, y: -721 },
    ],
  },
  tagline: {
    size: 172,
    at: [
      { x: 1268, y: 1417 },
      { x: 1258, y: 195 },
      { x: 1268, y: -1065 },
    ],
  },
  slots: [
    { x: 204, y: 613, h: 442, r: 0 },
    { x: 566, y: 573, h: 522, r: 0 },
    { x: 960, y: 541, h: 677, r: 0 },
    { x: 1387, y: 573, h: 522, r: 0 },
    { x: 1718, y: 613, h: 442, r: 0 },
  ],
  drop: 1071,
  platform: { width: 265, height: 40, at: { x: 960, y: 872 } },
  infoGap: 40,
  glow: {
    width: 760,
    height: 520,
    at: [
      { x: 960, y: 488 },
      { x: 960, y: 571 },
      { x: 960, y: 520 },
    ],
  },
  bar: { top: 894, exit: 1072 },
};

const portrait: StageLayout = {
  kind: "portrait",
  width: 430,
  height: 780,
  heroBase: 480,
  lineupBase: 380,
  hero: [
    { x: 270, y: 318, h: 430, r: 9 },
    { x: 215, y: 452, h: 480, r: 90 },
  ],
  header: {
    size: 160,
    stretch: 103,
    rotate: -90,
    at: [
      { x: 128, y: 318 },
      { x: 128, y: -420 },
      { x: 128, y: -420 },
    ],
  },
  photo: {
    width: 382,
    at: [
      { x: 215, y: 1150 },
      { x: 215, y: 300 },
      { x: 215, y: -520 },
    ],
  },
  tagline: {
    size: 66,
    at: [
      { x: 26, y: 1380 },
      { x: 26, y: 498 },
      { x: 26, y: -420 },
    ],
  },
  slots: [
    { x: -86, y: 338, h: 250, r: 0 },
    { x: 58, y: 318, h: 300, r: 0 },
    { x: 215, y: 296, h: 380, r: 0 },
    { x: 372, y: 318, h: 300, r: 0 },
    { x: 516, y: 338, h: 250, r: 0 },
  ],
  drop: 780,
  platform: { width: 196, height: 30, at: { x: 215, y: 484 } },
  infoGap: 24,
  glow: {
    width: 380,
    height: 340,
    at: [
      { x: 262, y: 318 },
      { x: 215, y: 452 },
      { x: 215, y: 300 },
    ],
  },
  bar: { top: null, exit: 780 },
};

/** Phones and tablets held upright get the portrait composition. */
export const PORTRAIT_MAX_ASPECT = 0.85;

export function pickLayout(width: number, height: number) {
  return width / height < PORTRAIT_MAX_ASPECT ? portrait : landscape;
}

/**
 * Image `sizes` written in viewport units, so the right candidate is picked before hydration
 * even though the stage scale is only measured on the client. Each value is the element's
 * largest on-screen width: its design width over the design canvas, in vw and vh.
 */
function stageSizes(width: (layout: StageLayout) => number) {
  const fraction = (layout: StageLayout) => {
    const w = width(layout);
    return `min(${((w / layout.width) * 100).toFixed(1)}vw, ${((w / layout.height) * 100).toFixed(1)}vh)`;
  };
  return `(max-aspect-ratio: 17/20) ${fraction(portrait)}, ${fraction(landscape)}`;
}

export const HERO_CAN_SIZES = stageSizes((layout) => layout.heroBase * CAN_RATIO);
export const LINEUP_CAN_SIZES = stageSizes((layout) => layout.lineupBase * CAN_RATIO);
export const PHOTO_SIZES = stageSizes((layout) => layout.photo.width);

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** Scroll progress of each designed frame inside the pinned section. */
export const SNAP_POINTS = [0, 0.5, 1] as const;

/** Scroll kept still around every frame, so a snap always lands on the layout exactly as designed. */
const HOLD = 0.04;
const TRANSITION = SNAP_POINTS[1] - 2 * HOLD;

/** Progress (0..1) of the frame 1→2 transition (`a`) and the frame 2→3 transition (`b`). */
export function phase(progress: number) {
  return {
    a: clamp01((progress - SNAP_POINTS[0] - HOLD) / TRANSITION),
    b: clamp01((progress - SNAP_POINTS[1] - HOLD) / TRANSITION),
  };
}

/** Index of the frame closest to the current scroll progress. */
export function nearestFrame(progress: number) {
  if (progress < (SNAP_POINTS[0] + SNAP_POINTS[1]) / 2) return 0;
  return progress < (SNAP_POINTS[1] + SNAP_POINTS[2]) / 2 ? 1 : 2;
}

/** Ease-in-out cubic over a sub-window of a transition, for staggered timing. */
export function ease(t: number, start = 0, end = 1) {
  const x = clamp01((t - start) / (end - start));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Value across the three frames, given the eased progress of both transitions. */
export function across(values: readonly [number, number, number], a: number, b: number) {
  return b > 0 ? lerp(values[1], values[2], b) : lerp(values[0], values[1], a);
}

/** Which slot a product sits in when `active` is the centred product. */
export function slotFor(index: number, active: number, count: number) {
  return (((index - active + CENTER_SLOT) % count) + count) % count;
}
