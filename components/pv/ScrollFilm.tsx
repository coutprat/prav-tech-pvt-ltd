"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * The home page's "one beam, four worlds" film.
 *
 * A tall section with a pinned stage. Scrolling through it scrubs a short
 * scene per line of work: the line's beam arrives and lights its world. Each
 * chapter has one large line, a sentence and three points — the rest of the
 * detail lives on the line's own page.
 *
 * Media. A chapter can carry a `video` (a short clip generated in Higgsfield,
 * encoded with a keyframe on every frame so seeking is smooth). When it is
 * present the clip is scrubbed with the scroll; until then the stage draws the
 * scene procedurally on a 2D canvas.
 *
 * Fallbacks. The copy is server-rendered, so search engines and visitors
 * without JavaScript read every chapter as ordinary stacked blocks. The pinned
 * film only switches on once script has run (data-live), and never for anyone
 * who has asked for reduced motion.
 */

export type FilmWorld = "pages" | "blister" | "voice" | "fibre";

export type FilmChapter = {
  id: string;
  n: string;
  name: string;
  colour: string;
  world: FilmWorld;
  title: ReactNode;
  body: string;
  points: string[];
  href: string;
  cta: string;
  /** Optional scrubbed clip, e.g. /film/pharma.mp4. */
  video?: string;
};

export function ScrollFilm({ chapters }: { chapters: FilmChapter[] }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    el.setAttribute("data-live", "");
    const articles = Array.from(el.querySelectorAll<HTMLElement>("[data-chapter]"));
    const ticks = Array.from(el.querySelectorAll<HTMLElement>("[data-tick]"));
    const N = chapters.length;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let visible = false;
    let raf = 0;
    let progress = 0;
    let shown = -1;
    const t0 = performance.now();

    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };

    const measure = () => {
      const r = el.getBoundingClientRect();
      const span = el.offsetHeight - window.innerHeight;
      progress = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    };

    const frame = (now: number) => {
      raf = 0;
      measure();
      const f = progress * N;
      const i = Math.min(N - 1, Math.floor(f));
      const t = Math.min(1, Math.max(0, f - i));
      el.style.setProperty("--film", progress.toFixed(4));

      if (i !== shown) {
        shown = i;
        articles.forEach((a, k) => a.toggleAttribute("data-on", k === i));
        ticks.forEach((a, k) => {
          a.toggleAttribute("data-on", k === i);
          a.toggleAttribute("data-done", k < i);
        });
        videos.current.forEach((v, k) => v?.toggleAttribute("data-on", k === i));
      }

      const ch = chapters[i];
      const v = videos.current[i];
      if (ch.video && v && v.readyState >= 1 && Number.isFinite(v.duration)) {
        const target = t * v.duration;
        if (Math.abs(v.currentTime - target) > 0.02) v.currentTime = target;
        ctx.clearRect(0, 0, cv.width, cv.height);
      } else {
        draw(ctx, ch, t, (now - t0) / 1000, w, h, dpr);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      start();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting && document.visibilityState === "visible";
        if (visible) start();
      },
      { rootMargin: "100px" }
    );
    io.observe(el);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeAttribute("data-live");
    };
  }, [chapters]);

  return (
    <section
      ref={root}
      id="lines"
      className="sf"
      aria-label="Four lines of work"
      style={{ ["--n" as string]: chapters.length }}
    >
      <div className="sf-pin">
        <div className="sf-stage" aria-hidden="true">
          <canvas ref={canvas} className="sf-canvas" />
          {chapters.map((c, k) =>
            c.video ? (
              <video
                key={c.id}
                ref={(v) => {
                  videos.current[k] = v;
                }}
                className="sf-video"
                src={c.video}
                muted
                playsInline
                preload="auto"
              />
            ) : null
          )}
          <div className="sf-vignette" />
        </div>

        <ol className="sf-ticks" aria-hidden="true">
          {chapters.map((c) => (
            <li key={c.id} data-tick style={{ ["--c" as string]: c.colour }}>
              <span>{c.n}</span>
              {c.name}
            </li>
          ))}
        </ol>

        <div className="sf-copy">
          {chapters.map((c, k) => (
            <article
              key={c.id}
              id={c.id}
              data-chapter
              data-on={k === 0 ? "" : undefined}
              className="sf-ch"
              style={{ ["--c" as string]: c.colour }}
            >
              <p className="sf-kicker">
                <span className="sf-dot" />
                Line {c.n} · {c.name}
              </p>
              <h2 className="sf-title">{c.title}</h2>
              <p className="sf-body">{c.body}</p>
              <ul className="sf-points">
                {c.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <Link className="sf-link" href={c.href}>
                {c.cta} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ drawing */

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function draw(
  ctx: CanvasRenderingContext2D,
  ch: FilmChapter,
  t: number,
  time: number,
  w: number,
  h: number,
  dpr: number
) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const phone = w < 900;
  // Where the world sits: right of the copy on desktop, above it on phones.
  // On desktop the copy holds the left ~45%, so the world is centred in the rest.
  const cx = phone ? w * 0.5 : w * 0.73;
  const cy = phone ? h * 0.3 : h * 0.48;
  const s = Math.min(phone ? w * 0.86 : w * 0.38, phone ? h * 0.4 : h * 0.66);
  const c = ch.colour;

  // Ambient glow that swells as the beam arrives.
  const arrive = seg(t, 0, 0.3);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.9);
  g.addColorStop(0, rgba(c, 0.16 * arrive));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // The beam rises from below the copy (or from the top edge on phones) and
  // lands on the world, so it never crosses the text.
  const ox = phone ? w * 0.08 : w * 0.47;
  const oy = phone ? -20 : h + 20;
  const tx = cx - s * 0.42;
  const ty = cy + Math.sin(time * 0.8) * 2;
  const bx = ox + (tx - ox) * arrive;
  const by = oy + (ty - oy) * arrive;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [lw, a] of [
    [14, 0.06],
    [6, 0.18],
    [1.6, 0.9],
  ] as const) {
    ctx.strokeStyle = rgba(c, a);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  ctx.restore();

  const k = seg(t, 0.15, 0.85);
  switch (ch.world) {
    case "pages":
      return pages(ctx, cx, cy, s, c, k, time);
    case "blister":
      return blister(ctx, cx, cy, s, c, k, time);
    case "voice":
      return voice(ctx, cx, cy, s, c, k, time);
    case "fibre":
      return fibre(ctx, cx, cy, s, c, k, time);
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Enterprise AI: a stack of records fans out; one line lights and is threaded to the answer. */
function pages(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string, k: number, time: number) {
  const pw = s * 0.34;
  const ph = pw * 1.3;
  const count = 7;
  const hit = 3;
  for (let i = 0; i < count; i++) {
    const o = i - (count - 1) / 2;
    const x = cx - s * 0.18 + o * pw * 0.32 * k;
    const y = cy - ph / 2 + Math.abs(o) * 6 * k;
    ctx.save();
    ctx.translate(x, y + ph / 2);
    ctx.rotate(o * 0.06 * k);
    ctx.translate(-pw / 2, -ph / 2);
    roundRect(ctx, 0, 0, pw, ph, 6);
    ctx.fillStyle = i === hit ? "#2b2925" : "#1d1c1a";
    ctx.fill();
    ctx.strokeStyle = i === hit ? rgba(c, 0.5 + 0.4 * k) : "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let l = 0; l < 9; l++) {
      const lit = i === hit && l === 5;
      ctx.fillStyle = lit ? rgba(c, 0.25 + 0.7 * k) : "rgba(255,255,255,0.09)";
      ctx.fillRect(pw * 0.12, ph * 0.12 + l * ph * 0.085, pw * (l % 3 === 2 ? 0.5 : 0.76), lit ? 4 : 2);
    }
    ctx.restore();
  }
  // The answer card and its thread back to the source line.
  const ax = cx + s * 0.34;
  const ay = cy - s * 0.16;
  const show = Math.max(0, (k - 0.45) / 0.55);
  if (show > 0) {
    const sx = cx - s * 0.18 + (hit - 3) * pw * 0.32 * k + pw * 0.4;
    const sy = cy - ph / 2 + ph * 0.12 + 5 * ph * 0.085;
    ctx.strokeStyle = rgba(c, 0.8 * show);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = -time * 20;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx + s * 0.2, sy, ax - s * 0.2, ay + 20, ax, ay + 20);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = show;
    roundRect(ctx, ax, ay, s * 0.3, s * 0.2, 10);
    ctx.fillStyle = "#24221f";
    ctx.fill();
    ctx.strokeStyle = rgba(c, 0.7);
    ctx.stroke();
    ctx.fillStyle = rgba(c, 0.9);
    ctx.fillRect(ax + 14, ay + 16, s * 0.12, 3);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (let l = 0; l < 3; l++) ctx.fillRect(ax + 14, ay + 30 + l * 11, s * (0.22 - l * 0.04), 2);
    ctx.globalAlpha = 1;
  }
}

/** Pharma: a batch on the line; the scan passes, each cell is checked, then a signature ring. */
function blister(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string, k: number, time: number) {
  const cols = 6;
  const rows = 4;
  const cw = s * 0.12;
  const gap = s * 0.035;
  const W = cols * cw + (cols - 1) * gap;
  const H = rows * cw + (rows - 1) * gap;
  const x0 = cx - W / 2;
  const y0 = cy - H / 2;
  roundRect(ctx, x0 - gap * 1.5, y0 - gap * 1.5, W + gap * 3, H + gap * 3, 14);
  ctx.fillStyle = "#1c1b19";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.stroke();
  const scan = x0 - gap + (W + gap * 2) * Math.min(1, k * 1.15);
  for (let r = 0; r < rows; r++) {
    for (let q = 0; q < cols; q++) {
      const x = x0 + q * (cw + gap);
      const y = y0 + r * (cw + gap);
      const done = x + cw < scan;
      roundRect(ctx, x, y, cw, cw, cw / 2);
      ctx.fillStyle = done ? rgba(c, 0.14) : "#262421";
      ctx.fill();
      ctx.strokeStyle = done ? rgba(c, 0.75) : "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (done) {
        ctx.strokeStyle = rgba(c, 0.95);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x + cw * 0.3, y + cw * 0.52);
        ctx.lineTo(x + cw * 0.45, y + cw * 0.66);
        ctx.lineTo(x + cw * 0.72, y + cw * 0.36);
        ctx.stroke();
      }
    }
  }
  if (k < 0.87) {
    const gr = ctx.createLinearGradient(scan - 40, 0, scan, 0);
    gr.addColorStop(0, rgba(c, 0));
    gr.addColorStop(1, rgba(c, 0.35));
    ctx.fillStyle = gr;
    ctx.fillRect(scan - 40, y0 - gap * 1.5, 40, H + gap * 3);
    ctx.fillStyle = rgba(c, 0.9);
    ctx.fillRect(scan - 1, y0 - gap * 1.5, 2, H + gap * 3);
  }
  // The qualified person's sign-off.
  const sign = Math.max(0, (k - 0.82) / 0.18);
  if (sign > 0) {
    const rx = x0 + W + gap * 1.5;
    const ry = y0 - gap * 1.5;
    const rr = cw * 0.8;
    ctx.strokeStyle = rgba(c, sign);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sign);
    ctx.stroke();
    ctx.fillStyle = rgba(c, sign);
    ctx.font = `600 ${Math.round(rr * 0.5)}px ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("QP", rx, ry + Math.sin(time * 2) * 0.5);
  }
}

/** MENNIE: a patient's voice on the left becomes a clinician's structured summary on the right. */
function voice(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string, k: number, time: number) {
  const bars = 34;
  const span = s * 0.95;
  const x0 = cx - span / 2;
  const bw = span / bars;
  const cut = Math.floor(bars * (0.35 + 0.65 * k));
  const cardX = cx + span * 0.02;
  // Waveform (still to be heard).
  for (let i = 0; i < bars; i++) {
    const x = x0 + i * bw;
    if (i >= cut) continue;
    if (x > cardX - bw) continue;
    const a = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + time * 3.2) * Math.sin(i * 0.23 + time));
    const bh = s * 0.32 * a;
    roundRect(ctx, x, cy - bh / 2, bw * 0.55, bh, bw * 0.3);
    ctx.fillStyle = rgba(c, 0.35 + 0.5 * a);
    ctx.fill();
  }
  // Summary card fills line by line.
  const show = Math.max(0, (k - 0.1) / 0.9);
  const cw = span * 0.48;
  const chh = s * 0.5;
  ctx.globalAlpha = Math.min(1, show * 2);
  roundRect(ctx, cardX, cy - chh / 2, cw, chh, 12);
  ctx.fillStyle = "#22201e";
  ctx.fill();
  ctx.strokeStyle = rgba(c, 0.6);
  ctx.lineWidth = 1;
  ctx.stroke();
  const labels = ["Complaint", "History", "Red flags", "Route"];
  ctx.font = `500 ${Math.max(9, Math.round(s * 0.028))}px ui-monospace, monospace`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  labels.forEach((lb, j) => {
    const on = Math.min(1, Math.max(0, show * labels.length - j));
    if (on <= 0) return;
    const y = cy - chh / 2 + chh * (0.2 + j * 0.2);
    ctx.globalAlpha = on;
    ctx.fillStyle = j === 2 ? "#f87171" : rgba(c, 0.95);
    ctx.fillText(lb.toUpperCase(), cardX + 16, y - 8);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(cardX + 16, y + 6, (cw - 40) * on * (j % 2 ? 0.7 : 0.9), 2.5);
  });
  ctx.globalAlpha = 1;
}

/** Photonics: fibres converge on a connector; pulses run faster as more links light. */
function fibre(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string, k: number, time: number) {
  const n = 16;
  const lit = Math.round(2 + (n - 2) * k);
  const ex = cx + s * 0.32;
  const sx = cx - s * 0.55;
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) / ((n - 1) / 2);
    const y0 = cy + o * s * 0.42;
    const y1 = cy + o * s * 0.05;
    const on = i < lit;
    ctx.strokeStyle = on ? rgba(c, 0.35) : "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(sx, y0);
    ctx.bezierCurveTo(cx, y0, cx - s * 0.05, y1, ex, y1);
    ctx.stroke();
    if (!on) continue;
    // A pulse travelling along the fibre.
    const p = (time * (0.35 + 0.5 * k) + i * 0.137) % 1;
    const bez = (a: number, b: number, c2: number, d: number, u: number) =>
      (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c2 + u ** 3 * d;
    const px = bez(sx, cx, cx - s * 0.05, ex, p);
    const py = bez(y0, y0, y1, y1, p);
    const gl = ctx.createRadialGradient(px, py, 0, px, py, 10);
    gl.addColorStop(0, rgba(c, 0.95));
    gl.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = gl;
    ctx.fillRect(px - 10, py - 10, 20, 20);
  }
  // Connector and the rate it is carrying.
  roundRect(ctx, ex, cy - s * 0.1, s * 0.16, s * 0.2, 6);
  ctx.fillStyle = "#24221f";
  ctx.fill();
  ctx.strokeStyle = rgba(c, 0.8);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = rgba(c, 0.95);
  ctx.font = `600 ${Math.round(s * 0.05)}px ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(k > 0.6 ? "1.6T" : "800G", ex + s * 0.08, cy);
}
