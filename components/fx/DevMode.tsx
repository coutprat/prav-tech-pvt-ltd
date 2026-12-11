"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Developer mode: a switch in the nav, in the place a theme switch usually
 * sits. Turning it on plays a short keynote-style film of Praverse, written
 * entirely in code (the Web Animations API and CSS 3D, no keyframe tool),
 * with the timeline that drives it shown beside it. While it stays on, the
 * site keeps a few quiet extras: section labels as code comments, a live FPS
 * readout and the name of the component under the pointer.
 *
 * Sound is off by default. The tones are synthesised with Web Audio, so
 * there are no audio files; real sound design (ElevenLabs sound effects,
 * for example) can replace `tone()` later.
 */

const KEY = "pv-dev";
/** The quieter extras (code-comment labels, FPS and component bar) are held until the founder has seen the intro. */
const EXTRAS = false;
const EVT = "pv-dev-change";

type Beat = {
  /** What appears on screen. Several words appear one after another. */
  say: string[];
  /** Accent per word, from the site's line colours. */
  ink?: string[];
  /** Sheets of records fan past the camera during this beat. */
  sheets?: boolean;
  /** How long the beat holds, in ms. */
  hold: number;
};

/** The timeline. The code panel prints this array as the film plays. */
export const BEATS: Beat[] = [
  { say: ["Praverse."], hold: 1200 },
  { say: ["Four lines."], hold: 1100 },
  { say: ["One engineering core."], hold: 1300 },
  {
    say: ["Enterprise AI", "Pharma", "MENNIE", "Photonics"],
    ink: ["violet", "emerald", "sky", "amber"],
    hold: 1500,
  },
  { say: ["Every record, cited."], sheets: true, hold: 1600 },
  { say: ["Built in Vadodara."], hold: 1400 },
];

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"; // words settle: fast in, long glide
const CAMERA = "cubic-bezier(0.33, 0, 0.2, 1)"; // the push-in: weighted, never linear
const RISE = 1100; // a word rising out of the blur
const STAGGER = 160; // between words of one beat
const LEAVE = 360; // fade out with a drift towards the lens
const DARK = 400; // breathing room between beats

/* ---------------------------------------------------------- shared state */

const read = () => (typeof window !== "undefined" && localStorage.getItem(KEY) === "1");
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
};
function setDev(on: boolean) {
  localStorage.setItem(KEY, on ? "1" : "0");
  window.dispatchEvent(new Event(EVT));
}
function useDev() {
  return useSyncExternalStore(subscribe, read, () => false);
}
const STILL = "(prefers-reduced-motion: reduce)";
function useStill() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(STILL);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(STILL).matches,
    () => true,
  );
}

/* ----------------------------------------------------------------- sound */

let audio: AudioContext | null = null;
/** A soft two-note swell. Placeholder for generated sound effects. */
function tone(i: number) {
  audio ??= new AudioContext();
  const t = audio.currentTime;
  const out = audio.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(0.05, t + 0.12);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  out.connect(audio.destination);
  const base = [196, 220, 247, 262, 294, 330][i % 6];
  for (const f of [base, base * 1.5]) {
    const o = audio.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(out);
    o.start(t);
    o.stop(t + 1.5);
  }
}

/* ------------------------------------------------------------------ film */

/** Waits on animation frames, so time stands still while the tab is hidden. */
const wait = (ms: number, stop: { v: boolean }) =>
  new Promise<void>((res) => {
    let left = ms;
    let last = performance.now();
    const tick = (now: number) => {
      left -= Math.min(now - last, 50);
      last = now;
      if (stop.v || left <= 0) res();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

const lowEndDevice = () =>
  window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;

function Film({ onClose, sound, setSound }: { onClose: () => void; sound: boolean; setSound: (v: boolean) => void }) {
  const still = useStill();
  const stage = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const soundRef = useRef(sound);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  useEffect(() => {
    skipRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Load the three.js sheets shot while the first beats play. If WebGL is
  // missing or fails, the CSS sheets stand in.
  const gl = useRef<HTMLCanvasElement>(null);
  const sheets = useRef<import("./devSheets").Sheets | null>(null);
  const buildSheets = useRef<(() => import("./devSheets").Sheets | null) | null>(null);
  useEffect(() => {
    if (still) return;
    let gone = false;
    // fetch the module now; build the scene later, in the first dark gap
    import("./devSheets")
      .then((m) => {
        if (!gone) buildSheets.current = () => (gl.current ? m.createSheets(gl.current, lowEndDevice()) : null);
      })
      .catch(() => {});
    return () => {
      gone = true;
      sheets.current?.dispose();
      sheets.current = null;
    };
  }, [still]);

  // Freeze every running animation while the tab is hidden.
  useEffect(() => {
    const vis = () =>
      stage.current
        ?.getAnimations({ subtree: true })
        .forEach((a) => (document.hidden ? a.pause() : a.play()));
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  // Play the timeline. Each beat: the camera pushes in slowly while the words
  // rise out of a blur, hold, then drift past the lens; a breath of dark follows.
  useEffect(() => {
    if (still) return;
    const stop = { v: false };
    (async () => {
      for (let i = 0; i < BEATS.length && !stop.v; i++) {
        setBeat(i);
        if (soundRef.current) tone(i);
        const b = BEATS[i];
        const words = [...(stage.current?.querySelectorAll<HTMLElement>(`[data-beat="${i}"] .dv-word`) ?? [])];
        const span = b.hold + (words.length - 1) * STAGGER + LEAVE;
        stage.current
          ?.querySelector<HTMLElement>(`[data-beat="${i}"]`)
          ?.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }], {
            duration: span,
            easing: CAMERA,
            fill: "both",
          });
        words.forEach((w, j) =>
          w.animate(
            [
              { opacity: 0, transform: "translateY(30px)", filter: "blur(16px)" },
              { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
            ],
            { duration: RISE, delay: j * STAGGER, easing: EASE, fill: "both" },
          ),
        );
        if (b.sheets) {
          const shot = sheets.current;
          if (shot && gl.current) {
            gl.current.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
              duration: span + DARK,
              easing: "ease-in-out",
              fill: "both",
            });
            void shot.play(span + DARK);
          } else {
            stage.current?.querySelectorAll<HTMLElement>(".dv-sheet").forEach((sh, j) =>
              sh.animate(
                [
                  { opacity: 0, transform: `translate3d(${(j - 3) * 46}px, 40px, -1400px) rotateX(58deg) rotateZ(${(j - 3) * 7}deg)` },
                  { opacity: 0.9, offset: 0.35 },
                  { opacity: 0, transform: `translate3d(${(j - 3) * 120}px, -60px, 700px) rotateX(18deg) rotateZ(${(j - 3) * 12}deg)` },
                ],
                { duration: span, delay: j * 110, easing: CAMERA, fill: "both" },
              ),
            );
          }
        }
        await wait(b.hold + (words.length - 1) * STAGGER, stop);
        if (stop.v) break;
        await Promise.all(
          words.map(
            (w) =>
              w.animate(
                [
                  { opacity: 1, transform: "translateY(0) scale(1)", filter: "blur(0px)" },
                  { opacity: 0, transform: "translateY(0) scale(1.06)", filter: "blur(12px)" },
                ],
                { duration: LEAVE, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "both" },
              ).finished,
          ),
        ).catch(() => {});
        // The screen is dark here, so compiling the WebGL scene can't be seen.
        if (!sheets.current && buildSheets.current) {
          try {
            sheets.current = buildSheets.current();
          } catch {
            buildSheets.current = null; // no WebGL: the CSS sheets stand in
          }
        }
        if (i < BEATS.length - 1) await wait(DARK, stop);
      }
      if (!stop.v) onClose();
    })();
    return () => {
      stop.v = true;
    };
  }, [still, onClose]);

  return createPortal(
    <div
      className="dv"
      role="dialog"
      aria-modal="true"
      aria-label="Developer mode introduction"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Tab") {
          const f = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
          const i = f.indexOf(document.activeElement as HTMLElement);
          const n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
          e.preventDefault();
          f[n]?.focus();
        }
      }}
    >
      <div className="dv__stage" ref={stage}>
        {still ? (
          <div className="dv__static">
            {BEATS.map((b, i) => (
              <p key={i}>
                {b.say.map((w, j) => (
                  <span key={j} className="dv-word" data-ink={b.ink?.[j]}>
                    {w}{" "}
                  </span>
                ))}
              </p>
            ))}
          </div>
        ) : (
          <>
            <canvas ref={gl} className="dv__gl" aria-hidden="true" />
            <div className="dv__sheets" aria-hidden="true">
              {Array.from({ length: 7 }, (_, j) => (
                <i key={j} className="dv-sheet" />
              ))}
            </div>
            {BEATS.map((b, i) => (
              <p key={i} className="dv__beat" data-beat={i} hidden={i !== beat} aria-hidden="true">
                {b.say.map((w, j) => (
                  <span key={j} className="dv-word" data-ink={b.ink?.[j]}>
                    {w}
                  </span>
                ))}
              </p>
            ))}
            <p className="sr-only" aria-live="polite">
              {BEATS[beat].say.join(", ")}
            </p>
          </>
        )}
      </div>

      <aside className="dv__code mono" aria-label="Timeline source">
        <p className="dv__code-h">components/fx/DevMode.tsx · BEATS</p>
        <pre>
          {BEATS.map((b, i) => (
            <code key={i} data-on={!still && i === beat ? "" : undefined}>
              {`{ say: ${JSON.stringify(b.say)}${b.ink ? `,\n  ink: ${JSON.stringify(b.ink)}` : ""}${b.sheets ? ", sheets: true" : ""}, hold: ${b.hold} },`}
              {"\n"}
            </code>
          ))}
        </pre>
        <p className="dv__code-f">el.animate(rise, {"{"} duration: {RISE}, easing: &quot;{EASE}&quot; {"}"})</p>
      </aside>

      <div className="dv__bar">
        <button type="button" className="btn btn--glass dv__btn" aria-pressed={sound} onClick={() => setSound(!sound)}>
          {sound ? "Sound on" : "Sound off"}
        </button>
        <button ref={skipRef} type="button" className="btn btn--solid dv__btn" onClick={onClose}>
          {still ? "Continue" : "Skip intro"} <span aria-hidden="true">Esc</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------ dev extras */

const NAMES: [string, string][] = [
  ["liq", "Liquid"],
  ["tilt", "Tilt"],
  ["stack", "GlassStack"],
  ["film", "FilmWindow"],
  ["fig", "Figure"],
  ["faq", "Faq"],
  ["steps", "BigSteps"],
  ["phero", "PageHero"],
  ["hero", "Hero"],
  ["nav", "Nav"],
  ["footer", "Footer"],
  ["glass", "Glass"],
];

function DevHud({ onReplay }: { onReplay: () => void }) {
  const [fps, setFps] = useState(0);
  const [name, setName] = useState("");

  useEffect(() => {
    let raf = 0;
    let n = 0;
    let t0 = performance.now();
    const loop = (t: number) => {
      n++;
      if (t - t0 >= 500) {
        setFps(Math.round((n * 1000) / (t - t0)));
        n = 0;
        t0 = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    let marked: Element | null = null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      let el = e.target as Element | null;
      while (el && el !== document.body) {
        const hit = NAMES.find(([c]) => el!.classList.contains(c));
        if (hit) {
          if (marked !== el) {
            marked?.removeAttribute("data-dev-hover");
            el.setAttribute("data-dev-hover", "");
            marked = el;
            setName(hit[1]);
          }
          return;
        }
        el = el.parentElement;
      }
    };
    document.addEventListener("pointerover", over);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerover", over);
      marked?.removeAttribute("data-dev-hover");
    };
  }, []);

  return (
    <div className="devhud mono" role="status" aria-live="off">
      <span className="devhud__dot" aria-hidden="true" />
      <span>dev</span>
      <span>{fps} fps</span>
      {name ? <span className="devhud__name">&lt;{name} /&gt;</span> : null}
      <button type="button" onClick={onReplay}>
        replay intro
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- switch */

export function DevModeSwitch() {
  const on = useDev();
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.dataset.dev = EXTRAS && on ? "on" : "off";
  }, [on]);

  const close = useCallback(() => {
    setPlaying(false);
    btn.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={btn}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Developer mode"
        className="devswitch"
        onClick={() => {
          setDev(!on);
          if (!on) setPlaying(true);
        }}
      >
        <span className="devswitch__track" aria-hidden="true">
          <span className="devswitch__thumb" />
        </span>
        <span className="devswitch__l">Developer mode</span>
        <span className="devswitch__s mono" aria-hidden="true">
          &lt;/&gt;
        </span>
      </button>
      {playing ? <Film onClose={close} sound={sound} setSound={setSound} /> : null}
      {EXTRAS && on && !playing ? createPortal(<DevHud onReplay={() => setPlaying(true)} />, document.body) : null}
    </>
  );
}
