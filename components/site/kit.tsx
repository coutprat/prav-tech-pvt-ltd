import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { WeDo } from "@/content/wedo";
import { Tilt } from "@/components/fx/Tilt";

/**
 * The page kit: every route below the home page is composed from these.
 * Each block is a piece of glass over the aurora; the accent is the colour of
 * the line of work the page belongs to.
 */

export type Accent = "ent" | "pha" | "men" | "pho" | "white";
const ACCENT: Record<Accent, string> = {
  ent: "var(--violet)",
  pha: "var(--emerald)",
  men: "var(--sky)",
  pho: "var(--amber)",
  white: "var(--teal)",
};
const acc = (a?: Accent) => (a ? ({ "--acc": ACCENT[a] } as CSSProperties) : undefined);

export const Arrow = () => (
  <span className="arr" aria-hidden="true">
    →
  </span>
);

export function Section({
  id,
  children,
  tone,
  tight,
  className = "",
  accent,
}: {
  id?: string;
  children: ReactNode;
  tone?: "raised" | "deep";
  tight?: boolean;
  className?: string;
  accent?: Accent;
}) {
  return (
    <section id={id} className={`section wrap ${className}`} data-tight={tight || undefined} style={acc(accent)}>
      {tone ? <div className="slab glass glass--thick">{children}</div> : children}
    </section>
  );
}

export function SectionHead({
  index,
  eyebrow,
  title,
  lede,
  as: H = "h2",
  aside,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  as?: "h1" | "h2";
  aside?: ReactNode;
}) {
  return (
    <header className="head">
      <p className="eyebrow">
        {index ? <span className="eyebrow__i">{index}</span> : null}
        {eyebrow}
      </p>
      <H className="h-lg">{title}</H>
      {lede ? <p className="lede">{lede}</p> : null}
      {aside}
    </header>
  );
}

export function PageHero({
  eyebrow,
  title,
  lede,
  actions,
  accent,
  children,
  meta,
  visual,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  accent?: Accent;
  children?: ReactNode;
  meta?: string[];
  visual?: ReactNode;
}) {
  return (
    <section className="phero wrap" data-vis={visual ? "" : undefined} style={acc(accent ?? "white")}>
      <div className="hero__floor" aria-hidden="true" />
      <div className="phero__copy">
        {/* The eyebrow says what Praverse does on this page, so it is part of the H1. */}
        <h1 className="h1-group">
          <span className="eyebrow">{eyebrow}</span>
          <span className="h-xl phero__title">{title}</span>
        </h1>
        {lede ? <p className="lede">{lede}</p> : null}
        {actions ? <div className="row">{actions}</div> : null}
        {meta ? (
          <ul className="meta">
            {meta.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : null}
        {children}
      </div>
      {visual ? <div className="phero__vis">{visual}</div> : null}
    </section>
  );
}

export function Figure({
  n,
  title,
  caption,
  children,
  className = "",
}: {
  n: string;
  title: string;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <figure className={`fig glass glass--dark rise ${className}`}>
      <div className="fig__bar">
        <span className="mono">FIG. {n}</span>
        <span className="fig__t">{title}</span>
        <span className="fig__live mono" aria-hidden="true">
          LIVE
        </span>
      </div>
      <div className="fig__body">{children}</div>
      {caption ? <figcaption className="fig__cap">{caption}</figcaption> : null}
    </figure>
  );
}

export function Card({
  n,
  title,
  children,
  href,
  meta,
  accent,
  cta = "Explore",
}: {
  n?: string;
  title: ReactNode;
  children?: ReactNode;
  href?: string;
  meta?: ReactNode;
  accent?: Accent;
  cta?: string;
}) {
  const body = (
    <>
      {n ? <span className="card__n">{n}</span> : null}
      <h3 className="h-sm">{title}</h3>
      {children ? <div className="card__body">{children}</div> : null}
      {meta ? <div className="card__meta">{meta}</div> : null}
      {href ? (
        <span className="line__more">
          {cta} <Arrow />
        </span>
      ) : null}
    </>
  );
  return (
    <Tilt className="rise" max={5} style={acc(accent)}>
      {href ? (
        <Link href={href} className="card glass holo">
          {body}
        </Link>
      ) : (
        <div className="card glass holo">{body}</div>
      )}
    </Tilt>
  );
}

export function Grid({ cols = 3, children, className = "" }: { cols?: 2 | 3 | 4; children: ReactNode; className?: string }) {
  return (
    <div className={`grid ${className}`} data-cols={cols}>
      {children}
    </div>
  );
}

export function Stats({ items }: { items: { value: ReactNode; label: string; note?: string }[] }) {
  return (
    <dl className="nums">
      {items.map((s) => (
        <div className="num glass rise" key={s.label}>
          <dt className="mono">{s.label}</dt>
          <dd>
            <span className="num__v">{s.value}</span>
            {s.note ? <span className="num__n">{s.note}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function BigNums({ items }: { items: { value: string; label: string; note?: string }[] }) {
  return <Stats items={items} />;
}

export function Rows({ items }: { items: { k: string; title: ReactNode; body: ReactNode; aside?: ReactNode }[] }) {
  return (
    <ol className="rows">
      {items.map((r) => (
        <li key={r.k} className="rowi glass rise">
          <span className="rowi__k mono">{r.k}</span>
          <h3 className="h-sm">{r.title}</h3>
          <div className="rowi__b">{r.body}</div>
          {r.aside ? <div className="rowi__a">{r.aside}</div> : null}
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q} className="faq__i glass">
          <summary>
            <span>{f.q}</span>
            <span className="faq__x" aria-hidden="true" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="note mono">{children}</p>;
}

export function CtaBand({
  title,
  body,
  primary = { href: "/start-a-project", label: "Start a project" },
  secondary = { href: "/contact", label: "Talk to us" },
}: {
  title: ReactNode;
  body?: ReactNode;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string } | null;
}) {
  return (
    <section className="section wrap">
      <Tilt max={3}>
        <div className="cta glass glass--thick">
          <i className="energy" aria-hidden="true" />
          <span className="line__glow" aria-hidden="true" />
          <div>
            <h2 className="h-lg">{title}</h2>
            {body ? <p className="lede">{body}</p> : null}
          </div>
          <div className="cta__side">
            <Link className="btn btn--solid" href={primary.href}>
              {primary.label} <Arrow />
            </Link>
            {secondary ? (
              <Link className="btn btn--glass" href={secondary.href}>
                {secondary.label}
              </Link>
            ) : null}
          </div>
        </div>
      </Tilt>
    </section>
  );
}

export function LogoRow({ items }: { items: { name: string; src?: string; role: string; w?: number; h?: number }[] }) {
  return (
    <ul className="logos">
      {items.map((l) => (
        <li key={l.name} className="glass">
          {l.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={l.src} alt={l.name} width={l.w ?? 160} height={l.h ?? 48} style={l.h ? { height: l.h } : undefined} loading="lazy" />
          ) : (
            <span className="logos__word">{l.name}</span>
          )}
          <span className="logos__r">{l.role}</span>
        </li>
      ))}
    </ul>
  );
}

export type WallItem = {
  title: string;
  body?: string;
  tag?: string;
  kicker?: string;
  colour?: string;
  wide?: boolean;
  extra?: ReactNode;
};

export function CapWall({ items, kicker = "We build" }: { items: WallItem[]; kicker?: string }) {
  return (
    <ul className="wall">
      {items.map((it) => (
        <li
          key={it.title}
          className="wall__i glass holo rise"
          data-wide={it.wide || undefined}
          style={it.colour ? ({ "--acc": it.colour } as CSSProperties) : undefined}
        >
          <span className="wall__k mono">
            <i aria-hidden="true" />
            {it.kicker ?? kicker}
          </span>
          <h3 className="h-sm">{it.title}</h3>
          {it.body ? <p>{it.body}</p> : null}
          {it.extra ? <div className="wall__x">{it.extra}</div> : null}
          {it.tag ? <span className="chip wall__tag">{it.tag}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export const wallFromWeDo = (xs: readonly WeDo[], colour?: string, kicker?: string): WallItem[] =>
  xs.map((w) => ({ title: w.title, body: w.body, tag: w.backed, colour, kicker }));

export function Statement({
  eyebrow,
  lead,
  rest,
  foot,
}: {
  eyebrow?: string;
  lead: ReactNode;
  rest?: ReactNode;
  foot?: { title: string; body: string }[];
}) {
  return (
    <div className="say rise">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <p className="say__t">
        <span className="grad">{lead}</span>
        {rest ? <span className="say__rest"> {rest}</span> : null}
      </p>
      {foot ? (
        <div className="cols">
          {foot.map((f) => (
            <div key={f.title} className="card glass">
              <h3 className="h-sm">{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BigSteps({ items }: { items: { title: string; body: string; tag?: string }[] }) {
  return (
    <ol className="steps" data-n={items.length}>
      {items.map((s, i) => (
        <li key={s.title} className="step glass rise">
          <span className="step__dot">{i + 1}</span>
          <h3 className="h-sm">{s.title}</h3>
          <p>{s.body}</p>
          {s.tag ? <span className="chip">{s.tag}</span> : null}
        </li>
      ))}
    </ol>
  );
}

export function FeatureBand({
  eyebrow,
  title,
  lede,
  actions,
  visual,
  flip,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  visual: ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="split" data-flip={flip || undefined}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="h-lg">{title}</h2>
        {lede ? <p className="lede">{lede}</p> : null}
        {actions ? <div className="row">{actions}</div> : null}
      </div>
      <div>{visual}</div>
    </div>
  );
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="arrow-link" href={href}>
      {children} <Arrow />
    </Link>
  );
}
