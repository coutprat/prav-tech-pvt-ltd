"use client";

import { useEffect, useRef } from "react";

/**
 * The instrument frame around the viewport: corner brackets, a clock in
 * India Standard Time, and how far down the page you are. Wide screens only.
 */
export function Hud() {
  const clock = useRef<HTMLSpanElement>(null);
  const depth = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => {
      if (clock.current) clock.current.textContent = fmt.format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 1000);

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        if (depth.current) depth.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleY(${p.toFixed(4)})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearInterval(id);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="hudframe" aria-hidden="true">
      <i className="hudframe__c" data-c="tl" />
      <i className="hudframe__c" data-c="tr" />
      <i className="hudframe__c" data-c="bl" />
      <i className="hudframe__c" data-c="br" />
      <div className="hudframe__left">
        <span>
          IST <span ref={clock}>--:--:--</span>
        </span>
        <span>22.31°N 73.18°E</span>
      </div>
      <div className="hudframe__right">
        <span className="hudframe__rail">
          <i ref={bar} />
        </span>
        <span>
          <span ref={depth}>000</span>%
        </span>
      </div>
    </div>
  );
}
