/**
 * Smoked-glass liquid field: the one renderer behind every liquid control.
 *
 * Shapes are 2D signed-distance fields (circles and pills) joined with a
 * smooth minimum, so two shapes that come close grow a neck and merge, and
 * pull apart like a drop leaving a pour. The field is shaded per pixel as
 * dark glass: a white rim where an edge faces the light, the accent colour
 * on edges facing down, and an optional liquid fill with a moving surface.
 *
 * Springs drive every shape, so motion settles instead of stopping.
 * `startLiquid` only draws while the canvas is on screen and something is
 * still moving; at rest it costs nothing.
 */

export type Shape =
  | { kind: "circle"; x: number; y: number; r: number }
  | { kind: "pill"; x: number; y: number; w: number; h: number };

export type Look = {
  /** Merge distance in CSS pixels: larger means thicker necks. */
  k: number;
  /** Accent as 0–255 RGB. */
  tint: [number, number, number];
  /** 0–1: how far a liquid fill has risen across the shapes, left to right. */
  fill?: number;
  /** Seconds, for the fill's moving surface. */
  t?: number;
};

export class Spring {
  x: number;
  t: number;
  v = 0;
  constructor(
    x = 0,
    public k = 180,
    public c = 16,
  ) {
    this.x = x;
    this.t = x;
  }
  step(dt: number) {
    const a = this.k * (this.t - this.x) - this.c * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  }
  get rest() {
    return Math.abs(this.t - this.x) < 0.01 && Math.abs(this.v) < 0.01;
  }
}

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

function sd(s: Shape, x: number, y: number) {
  if (s.kind === "circle") return Math.hypot(x - s.x, y - s.y) - s.r;
  const r = s.h / 2;
  const a = Math.max(s.w / 2 - r, 0);
  return Math.hypot(Math.max(Math.abs(x - s.x) - a, 0), y - s.y) - r;
}

function field(shapes: Shape[], k: number, x: number, y: number) {
  let d = sd(shapes[0], x, y);
  for (let i = 1; i < shapes.length; i++) d = smin(d, sd(shapes[i], x, y), k);
  return d;
}

/** Light comes from the upper left. */
const LX = -0.45;
const LY = -0.89;

export function paint(ctx: CanvasRenderingContext2D, shapes: Shape[], look: Look) {
  const cv = ctx.canvas;
  const W = cv.width;
  const H = cv.height;
  if (!W || !H) return;
  const s = W / Math.max(1, cv.clientWidth);
  const img = ctx.createImageData(W, H);
  if (!shapes.length) {
    ctx.putImageData(img, 0, 0);
    return;
  }
  const D = img.data;
  const [tr, tg, tb] = look.tint;
  const fill = look.fill ?? 0;
  const t = look.t ?? 0;

  // Only visit pixels near the shapes.
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const sh of shapes) {
    const hw = sh.kind === "circle" ? sh.r : sh.w / 2;
    const hh = sh.kind === "circle" ? sh.r : sh.h / 2;
    x0 = Math.min(x0, sh.x - hw);
    x1 = Math.max(x1, sh.x + hw);
    y0 = Math.min(y0, sh.y - hh);
    y1 = Math.max(y1, sh.y + hh);
  }
  const pad = look.k + 2;
  const px0 = Math.max(0, Math.floor((x0 - pad) * s));
  const px1 = Math.min(W, Math.ceil((x1 + pad) * s));
  const py0 = Math.max(0, Math.floor((y0 - pad) * s));
  const py1 = Math.min(H, Math.ceil((y1 + pad) * s));
  const fillEdge = x0 + (x1 - x0) * fill;
  const e = 0.75;

  for (let py = py0; py < py1; py++) {
    const y = (py + 0.5) / s;
    for (let px = px0; px < px1; px++) {
      const x = (px + 0.5) / s;
      const d = field(shapes, look.k, x, y);
      const a = Math.min(1, Math.max(0, 0.5 - d * s));
      if (a <= 0) continue;

      const gx = field(shapes, look.k, x + e, y) - field(shapes, look.k, x - e, y);
      const gy = field(shapes, look.k, x, y + e) - field(shapes, look.k, x, y - e);
      const gl = Math.hypot(gx, gy) || 1;
      const nx = gx / gl;
      const ny = gy / gl;
      const depth = Math.max(0, -d);
      const rim = Math.exp(-depth / 2.6);
      const lit = Math.max(0, nx * LX + ny * LY);
      const under = Math.max(0, ny);
      const hi = rim * (0.16 + 0.84 * lit * lit);
      const glow = rim * under * 0.9 + Math.exp(-depth / 16) * 0.06;

      let r = 14 + tr * glow;
      let g = 18 + tg * glow;
      let b = 28 + tb * glow;

      if (fill > 0) {
        const surface = fillEdge + Math.sin(y * 0.22 + t * 7) * 2.4 + Math.sin(y * 0.09 - t * 4) * 1.6;
        if (x < surface) {
          const m = 0.5 + 0.18 * Math.exp(-(surface - x) / 10);
          r = r * (1 - m) + tr * m;
          g = g * (1 - m) + tg * m;
          b = b * (1 - m) + tb * m;
        }
      }

      const i = (py * W + px) * 4;
      D[i] = Math.min(255, r + 255 * hi);
      D[i + 1] = Math.min(255, g + 255 * hi);
      D[i + 2] = Math.min(255, b + 255 * hi);
      D[i + 3] = 255 * a * Math.min(1, 0.84 + hi * 0.3);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export type LiquidApi = { wake: () => void; stop: () => void };

/** True when the visitor has asked for less motion; liquid controls then stay plain glass. */
export const prefersStill = () =>
  typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs `frame` on every animation frame while the canvas is visible and
 * `frame` returns true (something is still moving). Call `wake` after
 * changing a spring's target.
 */
export function startLiquid(
  canvas: HTMLCanvasElement,
  frame: (ctx: CanvasRenderingContext2D, dt: number, t: number) => boolean,
): LiquidApi {
  const ctx = canvas.getContext("2d");
  let raf = 0;
  let visible = false;
  let alive = true;
  let last = 0;
  let t = 0;

  const loop = (now: number) => {
    raf = 0;
    if (!ctx || !alive) return;
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
    last = now;
    t += dt;
    const moving = frame(ctx, dt, t);
    if (moving && visible) raf = requestAnimationFrame(loop);
    else last = 0;
  };
  const wake = () => {
    if (!raf && visible && alive) raf = requestAnimationFrame(loop);
  };
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    wake();
  };

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((en) => en.isIntersecting);
    wake();
  });
  const ro = new ResizeObserver(size);
  io.observe(canvas);
  ro.observe(canvas);
  size();

  return {
    wake,
    stop() {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    },
  };
}

export const TINT = {
  teal: [95, 224, 200] as [number, number, number],
  sky: [92, 200, 255] as [number, number, number],
  violet: [160, 140, 255] as [number, number, number],
};
