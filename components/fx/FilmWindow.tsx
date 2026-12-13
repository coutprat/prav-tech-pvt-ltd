"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * A film behind glass, played by the reader's scroll.
 *
 * The section is three screens tall and its window stays pinned; scrolling
 * through it moves the playhead, tips the window upright, and brings the
 * captions forward one by one. The clips are encoded with a short keyframe
 * interval (scripts/media/cinematic.sh), which is what makes seeking smooth.
 * With reduced motion the film sits still on its poster with every caption
 * shown.
 */
export function FilmWindow({
  src,
  srcMobile,
  poster,
  alt,
  captions,
  children
}: {
  src: string;
  srcMobile?: string;
  poster: string;
  alt: string;
  /** Shown in order as the film advances. */
  captions: { label: string; text: string }[];
  /** The title plate. */
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const sec = section.current;
    const w = win.current;
    const v = video.current;
    if (!sec || !w || !v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      w.style.setProperty("--in", "1");
      return;
    }

    let raf = 0;
    let p = 0;
    let lastSeek = -1;
    let lastShown = -1;
    let visible = false;

    const measure = () => {
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const entering = Math.max(0, Math.min(1, 1 - r.top / vh));
      const through = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
      return { entering, through };
    };

    const tick = () => {
      const { entering, through } = measure();
      p += (through - p) * 0.14;
      w.style.setProperty("--in", entering.toFixed(3));
      w.style.setProperty("--p", p.toFixed(4));
      const d = v.duration;
      if (d && Number.isFinite(d)) {
        const t = p * (d - 0.05);
        // A seek costs a decode even when it lands on the same frame.
        if (Math.abs(t - lastSeek) > 1 / 40) {
          lastSeek = t;
          try {
            v.currentTime = t;
          } catch {
            /* not seekable yet; the next frame retries */
          }
        }
      }
      const n = Math.min(captions.length, Math.floor(p * (captions.length + 0.6) + 0.15));
      if (n !== lastShown) {
        lastShown = n;
        setShown(n);
      }
      if (visible) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) {
          if (v.preload !== "auto") {
            v.preload = "auto";
            v.load();
          }
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "50% 0px" }
    );
    io.observe(sec);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [captions.length]);

  return (
    <section className="film" ref={section}>
      <div className="film__stick">
        <div className="film__window glass glass--thick" ref={win} style={{ "--in": 1 } as CSSProperties}>
          <video ref={video} poster={poster} muted playsInline preload="metadata" aria-label={alt}>
            {srcMobile ? <source src={srcMobile} type="video/mp4" media="(max-width: 760px)" /> : null}
            <source src={src} type="video/mp4" />
          </video>
          <div className="film__hud">
            {captions.map((c, i) => (
              <div key={c.label} className="hud glass glass--dark" data-on={i < shown}>
                <span>{c.label}</span>
                <b>{c.text}</b>
              </div>
            ))}
          </div>
          <div className="film__title glass glass--dark">{children}</div>
          <div className="film__bar" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}
