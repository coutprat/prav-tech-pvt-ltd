"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Developer mode: a switch in the nav, in the place a theme switch usually
 * sits. Turning it on takes a camera through the whole live site in one
 * take: the real page tilts back into a sheet in space, glides through each
 * section, and settles flat on the top of the page. All of it is CSS 3D on
 * the actual DOM, driven by one eased timeline.
 *
 * Sound is off by default. The tones are synthesised with Web Audio, so
 * there are no audio files; real sound design (ElevenLabs sound effects,
 * for example) can replace `tone()` later.
 */

const KEY = "pv-dev";
/** The quieter extras (code-comment labels, FPS and component bar) are held until the founder has seen the intro. */
const EXTRAS = false;
const EVT = "pv-dev-change";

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

/* ------------------------------------------------------------------ tour */

/**
 * One camera move through the live page. The real <main> is tilted and
 * scaled as a sheet in space (CSS 3D on the actual DOM, no screenshots)
 * while the window scrolls underneath, so the camera can travel the whole
 * page and settle back flat on the top of the real site.
 */
type Cam = { y: number; s: number; rx: number; ry: number; rz: number };
type Key = Cam & { t: number; say?: string };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Builds the shot list from the page itself: a pull-back, then each section. */
function plan(main: HTMLElement, phone: boolean): Key[] {
  const top = main.getBoundingClientRect().top + window.scrollY;
  const h = main.scrollHeight;
  const vh = window.innerHeight;
  const all = [...main.querySelectorAll<HTMLElement>(":scope > section, :scope > * > section")];
  // up to six stops, spread evenly from the hero to the last section
  const n = Math.min(6, all.length);
  const stops = Array.from({ length: n }, (_, i) => all[n < 2 ? 0 : Math.round((i * (all.length - 1)) / (n - 1))]);
  const centre = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return r.top + window.scrollY + Math.min(r.height, vh) / 2;
  };
  const flat: Cam = { y: window.scrollY + vh / 2, s: 1, rx: 0, ry: 0, rz: 0 };
  const wide = phone ? 0.26 : 0.17;
  const keys: Key[] = [
    { t: 0, ...flat },
    { t: 2.2, y: top + h * 0.42, s: wide, rx: 38, ry: -16, rz: -5, say: "Praverse." },
    { t: 3.1, y: top + h * 0.46, s: wide * 1.06, rx: 34, ry: -12, rz: -4, say: "Praverse." },
  ];
  let t = 3.1;
  stops.forEach((el, i) => {
    const side = i % 2 ? 1 : -1;
    const y = centre(el);
    t += 0.95; // the glide in
    keys.push({ t, y, s: phone ? 0.86 : 0.8, rx: 9, ry: 7 * side, rz: 0.6 * side, say: i === stops.length - 1 ? "Built in Vadodara." : undefined });
    t += 0.75; // the hold, drifting
    keys.push({ t, y: y + 40, s: phone ? 0.89 : 0.84, rx: 7, ry: 5 * side, rz: 0.4 * side, say: i === stops.length - 1 ? "Built in Vadodara." : undefined });
  });
  t += 1.6; // settle back flat on the top of the live page
  keys.push({ t, y: vh / 2, s: 1, rx: 0, ry: 0, rz: 0 });
  return keys;
}

function sample(keys: Key[], time: number): Key {
  let i = 0;
  while (i < keys.length - 2 && time > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const p = ease(Math.min(1, Math.max(0, (time - a.t) / (b.t - a.t))));
  return {
    t: time,
    y: lerp(a.y, b.y, p),
    s: lerp(a.s, b.s, p),
    rx: lerp(a.rx, b.rx, p),
    ry: lerp(a.ry, b.ry, p),
    rz: lerp(a.rz, b.rz, p),
    say: p < 0.5 ? a.say : b.say,
  };
}

function Tour({ onClose, sound, setSound }: { onClose: () => void; sound: boolean; setSound: (v: boolean) => void }) {
  const still = useStill();
  const skipRef = useRef<HTMLButtonElement>(null);
  const soundRef = useRef(sound);
  const [say, setSay] = useState<string | undefined>();

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  useEffect(() => {
    if (still) {
      onClose(); // reduced motion: no tour, the switch just turns on
      return;
    }
    const main = document.getElementById("main");
    if (!main) return onClose();
    skipRef.current?.focus();

    const root = document.documentElement;
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const keys = plan(main, phone);
    const end = keys[keys.length - 1].t;
    root.classList.add("dv-touring");

    // The camera owns the scroll while it flies.
    const block = (e: Event) => e.preventDefault();
    const keysBlock = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key) && !(e.target as HTMLElement)?.closest?.(".dv-ui")) e.preventDefault();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", keysBlock);

    let raf = 0;
    let time = 0;
    let last = performance.now();
    let lastSay: string | undefined;
    let stop = -1;
    // measured once, before anything is transformed
    const top0 = main.getBoundingClientRect().top + window.scrollY;
    const mainTop = () => top0;

    const frame = (now: number) => {
      time += Math.min(now - last, 50) / 1000; // a hidden tab pauses the shot
      last = now;
      const c = sample(keys, Math.min(time, end));
      const vh = window.innerHeight;
      window.scrollTo({ top: Math.max(0, c.y - vh / 2), behavior: "instant" });
      // put the focus point at the centre of the screen, then tilt about it
      const fy = c.y - mainTop();
      const dy = vh / 2 - (c.y - window.scrollY);
      main.style.transformOrigin = `50% ${fy}px`;
      main.style.transform = `translate3d(0, ${dy}px, 0) perspective(${1000 / c.s}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz}deg) scale(${c.s})`;
      if (c.say !== lastSay) {
        lastSay = c.say;
        setSay(c.say);
      }
      const k = keys.findIndex((x) => x.t > time) ;
      if (k !== stop) {
        stop = k;
        if (soundRef.current && k > 0 && k % 2 === 1) tone(k);
      }
      if (time < end) raf = requestAnimationFrame(frame);
      else onClose();
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", keysBlock);
      // nothing stays transformed: the real page, flat, at the top
      main.style.transform = "";
      main.style.transformOrigin = "";
      root.classList.remove("dv-touring");
      window.scrollTo({ top: 0, behavior: "instant" });
    };
  }, [still, onClose]);

  if (still) return null;
  return createPortal(
    <div
      className="dv-ui"
      role="dialog"
      aria-modal="true"
      aria-label="Developer mode tour of the site"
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
      <div className="dv-ui__veil" aria-hidden="true" />
      <p className="dv-ui__say" aria-live="polite" key={say ?? "none"}>
        {say}
      </p>
      <div className="dv-ui__bar">
        <button type="button" className="btn btn--glass dv-ui__btn" aria-pressed={sound} onClick={() => setSound(!sound)}>
          {sound ? "Sound on" : "Sound off"}
        </button>
        <button ref={skipRef} type="button" className="btn btn--solid dv-ui__btn" onClick={onClose}>
          Skip tour <span aria-hidden="true">Esc</span>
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
        replay tour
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
      {playing ? <Tour onClose={close} sound={sound} setSound={setSound} /> : null}
      {EXTRAS && on && !playing ? createPortal(<DevHud onReplay={() => setPlaying(true)} />, document.body) : null}
    </>
  );
}
