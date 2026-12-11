"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { paint, Spring, startLiquid, TINT, type LiquidApi, type Shape } from "@/components/fx/liquidField";

/**
 * Smoked-glass liquid controls, all drawn by components/fx/liquidField.ts.
 *
 * Each is a real <button> (or link) first. The canvas sits behind it as
 * decoration and only takes over the look once the loop has started, which
 * it never does under reduced motion, so those visitors, and everyone before
 * JavaScript loads, get the plain glass button.
 */

/** Canvas margin round a control, so drops can leave its edge. */
const PAD = 24;

const STILL = "(prefers-reduced-motion: reduce)";
const subscribeStill = (cb: () => void) => {
  const mq = window.matchMedia(STILL);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * True when the visitor asks for reduced motion, and on the server, so the
 * first paint is always the plain glass button. Follows the setting live.
 */
function useStill() {
  return useSyncExternalStore(
    subscribeStill,
    () => window.matchMedia(STILL).matches,
    () => true,
  );
}

function useLiquidLoop(frame: (ctx: CanvasRenderingContext2D, dt: number, t: number) => boolean) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLButtonElement>(null);
  const api = useRef<LiquidApi | null>(null);
  const frameRef = useRef(frame);
  const still = useStill();
  useEffect(() => {
    frameRef.current = frame;
  });
  useEffect(() => {
    const cv = canvas.current;
    const el = host.current;
    if (!cv || !el || still) return;
    const a = startLiquid(cv, (ctx, dt, t) => frameRef.current(ctx, dt, t));
    el.dataset.live = "true";
    api.current = a;
    return () => {
      a.stop();
      delete el.dataset.live;
      api.current = null;
    };
  }, [still]);
  return { api, canvas, host, live: !still };
}

/* ------------------------------------------------------------- copy */

/** Copies text; a "Copied" drop pulls out of the pill and falls back in. */
export function LiquidCopy({ text, label }: { text: string; label?: string }) {
  const st = useRef({ off: new Spring(0, 150, 13), r: new Spring(0, 220, 18) });
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef(0);

  const { api, canvas: cv, host: btn, live } = useLiquidLoop((ctx, dt) => {
    const s = st.current;
    s.off.step(dt);
    s.r.step(dt);
    const c = ctx.canvas;
    const bw = c.clientWidth - PAD * 2 - 80;
    const bh = c.clientHeight - PAD * 2;
    const cy = PAD + bh / 2;
    const shapes: Shape[] = [{ kind: "pill", x: PAD + bw / 2, y: cy, w: bw, h: bh }];
    if (s.r.x > 0.4) shapes.push({ kind: "circle", x: PAD + bw - bh / 2 + s.off.x, y: cy, r: s.r.x });
    paint(ctx, shapes, { k: 20, tint: TINT.teal });
    return !(s.off.rest && s.r.rest);
  });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setState(ok ? "ok" : "fail");
    const bh = btn.current?.offsetHeight ?? 48;
    st.current.off.t = bh / 2 + 40;
    st.current.r.t = ok ? 32 : 0;
    api.current?.wake();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState("idle");
      st.current.off.t = 0;
      st.current.r.t = 0;
      api.current?.wake();
    }, 1700);
  };

  return (
    <span className="liq-wrap">
      <button ref={btn} type="button" className="btn btn--glass liq liq--copy" onClick={onClick} data-state={state}>
        <canvas ref={cv} className="liq__c" aria-hidden="true" />
        <span className="liq__t">
          {/* Without the liquid drop, the label itself says what happened. */}
          {!live && state === "ok" ? "Copied ✓" : !live && state === "fail" ? "Copy blocked" : (label ?? `Copy ${text}`)}
        </span>
        <span className="liq__drop mono" aria-hidden="true">
          Copied
        </span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === "ok" ? `${text} copied to the clipboard` : state === "fail" ? `Could not copy. The address is ${text}` : ""}
      </span>
    </span>
  );
}

/* ------------------------------------------------------- hold to send */

const HOLD = 0.9;

/**
 * A submit button that sends only after being held for about a second, so a
 * stray tap cannot send a half-written brief. Liquid fills the pill while it
 * is held and drains if it is let go early. Space or Enter held down works
 * the same way. Without the liquid (reduced motion, no script) it is an
 * ordinary submit button.
 */
export function HoldToSend({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  const hintId = useId();
  const st = useRef({ p: 0, holding: false, sent: false, swell: new Spring(0, 260, 16) });

  const { api, canvas: cv, host: btn, live } = useLiquidLoop((ctx, dt, t) => {
    const s = st.current;
    if (s.holding && !s.sent) s.p = Math.min(1, s.p + dt / HOLD);
    else s.p = Math.max(0, s.p - dt / 0.35);
    if (s.p >= 1 && !s.sent) {
      s.sent = true;
      s.holding = false;
      ctx.canvas.closest("button")?.form?.requestSubmit();
    }
    s.swell.t = s.holding ? 3 : 0;
    s.swell.step(dt);
    const c = ctx.canvas;
    const bw = c.clientWidth - PAD * 2;
    const bh = c.clientHeight - PAD * 2;
    paint(ctx, [{ kind: "pill", x: PAD + bw / 2, y: PAD + bh / 2, w: bw + s.swell.x * 2, h: bh + s.swell.x }], {
      k: 12,
      tint: TINT.teal,
      fill: s.p,
      t,
    });
    return s.holding || s.p > 0 || !s.swell.rest;
  });

  const begin = () => {
    if (disabled || !live) return;
    st.current.holding = true;
    st.current.sent = false;
    api.current?.wake();
  };
  const end = () => {
    st.current.holding = false;
    api.current?.wake();
  };

  return (
    <button
      ref={btn}
      type="submit"
      className="btn btn--solid liq liq--hold"
      disabled={disabled}
      aria-describedby={live ? hintId : undefined}
      onClick={(e) => {
        // With the liquid running, sending happens when the fill completes.
        if (live) e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (e.button === 0) begin();
      }}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          if (live) e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") end();
      }}
      onContextMenu={(e) => {
        if (live) e.preventDefault();
      }}
    >
      <canvas ref={cv} className="liq__c" aria-hidden="true" />
      <span className="liq__t">
        <span className="liq__plain">{children}</span>
        <span className="liq__held" aria-hidden="true">
          Hold to send
        </span>
      </span>
      {live ? (
        <span id={hintId} className="sr-only">
          Press and hold for about one second to send.
        </span>
      ) : null}
    </button>
  );
}

/* --------------------------------------------------------------- voice */

/**
 * A glass voice blob for MENNIE. Pressed, it shows how she listens: droplets
 * swell and merge with the core as if following speech. It is a visual
 * preview only; it does not use the microphone.
 */
export function VoiceBlob() {
  const [on, setOn] = useState(false);
  const st = useRef({
    on: false,
    core: new Spring(38, 140, 10),
    amp: Array.from({ length: 6 }, () => new Spring(0, 90, 9)),
  });

  const { api, canvas: cv, host: btn } = useLiquidLoop((ctx, dt, t) => {
    const s = st.current;
    const c = ctx.canvas;
    const cx = c.clientWidth / 2;
    const cy = c.clientHeight / 2;
    s.core.t = s.on ? 42 + Math.sin(t * 5.3) * 3 : 38;
    s.core.step(dt);
    const shapes: Shape[] = [{ kind: "circle", x: cx, y: cy, r: s.core.x }];
    s.amp.forEach((a, i) => {
      a.t = s.on ? 0.5 + 0.5 * Math.sin(t * 6.1 + i * 1.7) * Math.abs(Math.sin(t * 2.3 + i * 0.9)) : 0;
      a.step(dt);
      if (a.x < 0.02) return;
      const ang = (i / 6) * Math.PI * 2 + t * 0.5;
      const dist = 36 + a.x * 30;
      shapes.push({ kind: "circle", x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist, r: 6 + a.x * 9 });
    });
    paint(ctx, shapes, { k: 24, tint: TINT.sky });
    return s.on || !s.core.rest || s.amp.some((a) => !a.rest);
  });

  const toggle = () => {
    const next = !on;
    setOn(next);
    st.current.on = next;
    api.current?.wake();
  };

  return (
    <div className="voice">
      <button
        ref={btn}
        type="button"
        className="btn btn--glass liq liq--voice"
        aria-pressed={on}
        onClick={toggle}
      >
        <canvas ref={cv} className="liq__c" aria-hidden="true" />
        <svg className="liq__t" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="9" y="3" width="6" height="12" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
        </svg>
        <span className="sr-only">{on ? "Stop the listening preview" : "Show how MENNIE listens"}</span>
      </button>
      <p className="voice__cap mono">
        {on ? "Listening · visual preview" : "Tap to see MENNIE listen"}
        <span className="voice__note">Preview only. The voice demo is not live yet, and no audio is recorded.</span>
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- share */

/** One glass drop; pressed, three share drops bloom out of it. */
export function ShareBloom({ url, title }: { url: string; title: string }) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const st = useRef({ d: [0, 1, 2].map(() => new Spring(0, 170, 14)), timers: [] as number[] });

  const ANGLES = [-0.9, 0, 0.9];
  const DIST = 74;

  const { api, canvas: cv, host: btn } = useLiquidLoop((ctx, dt) => {
    const s = st.current;
    const c = ctx.canvas;
    const ox = 34 + PAD;
    const oy = c.clientHeight / 2;
    const shapes: Shape[] = [{ kind: "circle", x: ox, y: oy, r: 26 }];
    s.d.forEach((sp, i) => {
      sp.step(dt);
      if (sp.x < 0.02) return;
      shapes.push({
        kind: "circle",
        x: ox + Math.cos(ANGLES[i]) * DIST * sp.x,
        y: oy + Math.sin(ANGLES[i]) * DIST * sp.x,
        r: 8 + 12 * Math.min(1, sp.x),
      });
    });
    paint(ctx, shapes, { k: 26, tint: TINT.violet });
    return s.d.some((sp) => !sp.rest);
  });

  useEffect(() => {
    const timers = st.current.timers;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const set = (next: boolean) => {
    setOpen(next);
    const s = st.current;
    s.timers.forEach((t) => window.clearTimeout(t));
    s.timers = s.d.map((sp, i) =>
      window.setTimeout(() => {
        sp.t = next ? 1 : 0;
        api.current?.wake();
      }, (next ? i : 2 - i) * 70),
    );
  };

  const enc = encodeURIComponent;
  const items = [
    { k: "in", label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { k: "WA", label: "Share on WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
  ];

  return (
    <div
      className="bloom"
      data-open={open || undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          set(false);
          btn.current?.focus();
        }
      }}
    >
      <button
        ref={btn}
        type="button"
        className="btn btn--glass liq liq--bloom"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => set(!open)}
      >
        <canvas ref={cv} className="liq__c" aria-hidden="true" />
        <span className="liq__t">Share</span>
      </button>
      <ul id={menuId} className="bloom__items" aria-label="Share this guide">
        {items.map((it, i) => (
          <li key={it.k} style={{ "--a": ANGLES[i] } as React.CSSProperties}>
            <a href={it.href} target="_blank" rel="noopener noreferrer" aria-label={it.label} tabIndex={open ? 0 : -1}>
              {it.k}
            </a>
          </li>
        ))}
        <li style={{ "--a": ANGLES[2] } as React.CSSProperties}>
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            aria-label={copied ? "Link copied" : "Copy link"}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? "✓" : "Link"}
          </button>
        </li>
      </ul>
    </div>
  );
}
