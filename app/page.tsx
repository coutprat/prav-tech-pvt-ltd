import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { businessLines, company, howWeWork, mennie, people, pillars } from "@/content/company";
import { site, locations } from "@/content/site";
import { thesis } from "@/content/thesis";
import { Scramble } from "@/components/fx/Scramble";
import { GlassStack, type StackPane } from "@/components/fx/GlassStack";
import { FilmWindow } from "@/components/fx/FilmWindow";
import { Tilt } from "@/components/fx/Tilt";
import { LineArt, type LineId } from "@/components/site/LineArt";

const HOME_TITLE = "Praverse Tech | AI & ML Development Company, Vadodara, India";

export const metadata: Metadata = {
  ...pageMeta({
    title: HOME_TITLE,
    description:
      "AI and ML development company in Vadodara, Gujarat: custom AI agents, LLM apps, machine learning and computer vision for any industry, plus 800G/1.6T interconnect.",
    path: "/",
    og: "home"
  }),
  // Absolute: the layout's "· Praverse Tech" suffix would repeat the name.
  title: { absolute: HOME_TITLE }
};

/** The MENNIE film: the same clip the MENNIE page plays, scrubbed by scroll. */
const MENNIE_FILM = {
  src: "/media/mennie/cine-1280.mp4",
  srcMobile: "/media/mennie/cine-854.mp4",
  poster: "/media/mennie/cine-poster.webp",
  alt: "A figure in a white suit with lit seams looks out over an Indian city at sunrise."
};

/** One colour of light per line of work, used everywhere that line appears. */
const COLOUR: Record<LineId, string> = {
  "enterprise-ai": "var(--violet)",
  pharma: "var(--emerald)",
  mennie: "var(--sky)",
  photonics: "var(--amber)"
};

const PANES: StackPane[] = businessLines.map((l) => ({
  id: l.id,
  n: l.n,
  title: l.id === "mennie" ? "Healthcare AI · MENNIE" : l.title,
  href: l.href,
  colour: COLOUR[l.id]
}));

const Arrow = () => (
  <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function HomePage() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero__floor" aria-hidden="true" />
        <div className="hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">
              <Scramble text={`AI engineering · ${locations.hq}`} />
            </p>
            <h1 className="h-xl">
              {["Intelligence,", "engineered", "for", "industry."].map((w, i) => (
                <span key={w} className={i === 1 ? "w grad" : "w"} style={{ "--w": i } as CSSProperties}>
                  {w}{" "}
                </span>
              ))}
            </h1>
            <p className="lede">{company.oneLiner}</p>
            <div className="row">
              <Link href="/start-a-project" className="btn btn--solid">
                Tell us the problem <Arrow />
              </Link>
              <Link href="#lines" className="btn btn--glass">
                See what we build
              </Link>
            </div>
            <div className="hero__meta">
              <Scramble className="mono" text="Written plan in two business days" delay={900} />
              <Scramble className="mono" text="India · US · Europe" delay={1200} />
            </div>
          </div>
          <GlassStack panes={PANES} />
        </div>
      </section>

      <section className="section wrap" id="lines">
        <div className="head">
          <p className="eyebrow">Four lines of work</p>
          <h2 className="h-lg">One engineering practice, four layers deep.</h2>
        </div>
        <div className="lines">
          {businessLines.map((l) => (
            <Tilt key={l.id} className="rise rise--deep" style={{ "--acc": COLOUR[l.id] } as CSSProperties}>
              <Link href={l.href} className="line glass holo">
                <span className="line__glow" aria-hidden="true" />
                <span className="line__top lift">
                  <span className="mono" style={{ color: "var(--acc)" }}>
                    {l.n}
                  </span>
                  <span className="line__art" aria-hidden="true">
                    <LineArt id={l.id} />
                  </span>
                </span>
                <span className="line__body lift-2">
                  <h3 className="h-md">{l.title}</h3>
                  <span className="muted">{l.blurb}</span>
                  <span className="chips">
                    {l.tags.map((t) => (
                      <span className="chip" key={t}>
                        {t}
                      </span>
                    ))}
                  </span>
                  <span className="line__more">
                    Open <Arrow />
                  </span>
                </span>
              </Link>
            </Tilt>
          ))}
        </div>
      </section>

      <FilmWindow
        src={MENNIE_FILM.src}
        srcMobile={MENNIE_FILM.srcMobile}
        poster={MENNIE_FILM.poster}
        alt={MENNIE_FILM.alt}
        captions={mennie.hudSteps.map((s) => ({ label: s.meaning, text: s.tag }))}
      >
        <p className="eyebrow" style={{ "--acc": "var(--sky)" } as CSSProperties}>
          MENNIE · {thesis.closing.note}
        </p>
        <h2 className="h-md">{mennie.summary}</h2>
        <Link href="/mennie" className="line__more" style={{ "--acc": "var(--sky)" } as CSSProperties}>
          {thesis.closing.cta} <Arrow />
        </Link>
      </FilmWindow>

      <section className="section wrap">
        <div className="statement glass glass--thick rise">
          <div className="head" style={{ marginBottom: 0 }}>
            <p className="eyebrow">How we think</p>
            <h2 className="h-lg">
              The system drafts. <span className="grad">Your team decides.</span>
            </h2>
            <p className="lede">AI should not replace experts. It should amplify them.</p>
          </div>
          <div className="cols">
            {pillars.map((p, i) => (
              <Tilt key={p.title}>
                <div className="card glass">
                  <span className="card__n">0{i + 1}</span>
                  <h3 className="h-sm">{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="head">
          <p className="eyebrow">How we work</p>
          <h2 className="h-lg">From the workflow as it runs, to a system in it.</h2>
        </div>
        <ol className="steps">
          {howWeWork.map((s, i) => (
            <li key={s.step} className="step glass rise">
              <span className="step__dot">{i + 1}</span>
              <h3 className="h-sm">{s.step}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap">
        <div className="head">
          <p className="eyebrow">Leadership</p>
          <h2 className="h-lg">The people who answer for the work.</h2>
        </div>
        <div className="people">
          {people.map((p) => (
            <Tilt key={p.slug} className="rise" max={5}>
              <article className="person glass">
                <div className="person__photo">
                  <Image src={`/team/${p.slug}.webp`} alt={p.name} width={640} height={800} sizes="(max-width: 860px) 90vw, 380px" />
                </div>
                <div className="person__text lift">
                  <h3 className="h-sm">{p.name}</h3>
                  <p>{p.role}</p>
                </div>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      <section className="section wrap">
        <Tilt max={3}>
          <div className="cta glass glass--thick">
            <span className="line__glow" style={{ "--acc": "var(--teal)" } as CSSProperties} aria-hidden="true" />
            <h2 className="h-lg">{company.promise}</h2>
            <div className="cta__side">
              <Link href="/start-a-project" className="btn btn--solid">
                Start a project <Arrow />
              </Link>
              <a href={`mailto:${site.enquiryEmail}`} className="cta__mail">
                {site.enquiryEmail}
              </a>
            </div>
          </div>
        </Tilt>
      </section>
    </>
  );
}
