"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { LineArt, type LineId } from "@/components/site/LineArt";

export type StackPane = { id: LineId; n: string; title: string; href: string; colour: string };

/**
 * The hero figure: four panes of glass, one per line of work, stacked in
 * real 3D with one point of light passing through all of them.
 *
 * The stack turns with the pointer and the panes draw apart as the page
 * scrolls, so the reader can see they are separate layers. Each pane is a
 * link to its line.
 */
export function GlassStack({ panes }: { panes: StackPane[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = { x: 0, y: 0, open: 0 };
    const now = { x: 0, y: 0, open: 0 };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (0.5 - e.clientY / window.innerHeight) * 2;
    };
    const onScroll = () => {
      target.open = Math.min(1, window.scrollY / (window.innerHeight * 0.7));
    };
    const tick = () => {
      now.x += (target.x - now.x) * 0.07;
      now.y += (target.y - now.y) * 0.07;
      now.open += (target.open - now.open) * 0.1;
      el.style.setProperty("--tx", now.x.toFixed(3));
      el.style.setProperty("--ty", now.y.toFixed(3));
      el.style.setProperty("--open", now.open.toFixed(3));
      raf = requestAnimationFrame(tick);
    };

    onScroll();
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="stack" ref={ref}>
      <div className="stack__space">
        <div className="stack__floor" aria-hidden="true" />
        <div className="stack__ring" aria-hidden="true" />
        <div className="stack__ring stack__ring--b" aria-hidden="true" />
        <div className="stack__scan" aria-hidden="true" />
        {panes.map((p, i) => (
          <Link
            key={p.id}
            href={p.href}
            className="pane glass"
            style={{ "--i": i, "--acc": p.colour } as CSSProperties}
          >
            <i className="energy" aria-hidden="true" />
            <span className="pane__n">LAYER {p.n}</span>
            <span className="pane__top">
              <span className="pane__name">{p.title}</span>
              <span className="pane__art" aria-hidden="true">
                <LineArt id={p.id} />
              </span>
            </span>
          </Link>
        ))}
        <div className="stack__beam" aria-hidden="true">
          <i />
        </div>
      </div>
    </div>
  );
}
