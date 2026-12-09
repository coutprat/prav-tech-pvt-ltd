import type { Metadata } from "next";
import { brief } from "@/lib/answers";
import { pageMeta } from "@/lib/seo";
import { PrismHero } from "@/components/hero/PrismHero";
import Link from "next/link";
import { weDo } from "@/content/wedo";
import { sectors } from "@/content/sectors";
import { CapWall, Statement } from "@/components/pv/kit3";
import { CtaBand, Figure, Section } from "@/components/pv/kit";
import { Flow } from "@/components/pv/Flow";
import { ScrollFilm, type FilmChapter } from "@/components/pv/ScrollFilm";
import { getVerifyItem } from "@/content/verify";
import "./film.css";

/**
 * Who already trusts us. Only shown while the owner-confirmed engagement note
 * in content/verify.ts stands, and written as descriptions: no client is
 * named on this site.
 */
const ENGAGED = getVerifyItem("pharma-engagements").confirmed;

const HOME_TITLE = "Praverse Tech | AI & ML Development Company, Vadodara, India";

export const metadata: Metadata = {
  ...pageMeta({
    title: HOME_TITLE,
    description:
      "AI and ML development company in Vadodara, Gujarat: custom AI agents, LLM apps, machine learning and computer vision for any industry, plus 800G/1.6T interconnect.",
    path: "/",
    og: "home",
  }),
  // Absolute: the layout's "· Praverse Tech" suffix would repeat the name.
  title: { absolute: HOME_TITLE },
};

/**
 * The four lines as film chapters, in the same order and colours as the beams
 * leaving the prism in the hero. One line, one sentence, three points each;
 * everything else is on the line's own page.
 */
const CHAPTERS: FilmChapter[] = [
  {
    id: "enterprise",
    n: "01",
    name: "Enterprise AI & Agents",
    colour: "#9b7bff",
    world: "pages",
    title: (
      <>
        Answers that <em>show their page</em>.
      </>
    ),
    body: "Agents, copilots and document intelligence inside the systems your teams already use, stopping for a named reviewer before anything is sent, filed or changed.",
    points: weDo.ent.slice(0, 3).map((w) => w.title),
    href: "/enterprise-ai",
    cta: "Enterprise AI",
  },
  {
    id: "pharma",
    n: "02",
    name: "Pharma & Regulatory AI",
    colour: "#22c98f",
    world: "blister",
    title: (
      <>
        Drafts a <em>qualified person</em> signs.
      </>
    ),
    body: "FDA 483 responses, CAPA reasoning, data-integrity review and inspection readiness, built alongside people who stand in front of inspectors for a living.",
    points: weDo.pha.slice(0, 3).map((w) => w.title),
    href: "/pharma",
    cta: "Pharma AI",
  },
  {
    id: "mennie",
    n: "03",
    name: "Healthcare AI · MENNIE",
    colour: "#45bdf5",
    world: "voice",
    title: (
      <>
        The patient speaks. <em>The clinician reads.</em>
      </>
    ),
    body: "MENNIE meets people at the door, the kiosk or on their phone, and hands the clinician a structured picture before the consultation starts.",
    points: weDo.men.slice(0, 3).map((w) => w.title),
    href: "/mennie",
    cta: "Meet MENNIE",
  },
  {
    id: "photonics",
    n: "04",
    name: "Photonics & AI Data Centres",
    colour: "#f5a524",
    world: "fibre",
    title: (
      <>
        The light <em>between the GPUs</em>.
      </>
    ),
    body: "Copper and optical interconnect at 800G and 1.6T — DAC, ACC, AEC, AOC and pluggable optics — designed in and qualified in India with our US technology partner.",
    points: weDo.pho.slice(0, 3).map((w) => w.title),
    href: "/photonics",
    cta: "Photonics",
  },
];

export default function HomePage() {
  return (
    <>
      <PrismHero
        lead={brief("/").lead}
        proof={ENGAGED ? "Already working with global and Indian pharmaceutical companies" : undefined}
      />

      <ScrollFilm chapters={CHAPTERS} />

      {/* Everything the film leaves out, one click away. */}
      <nav className="sf-also" aria-label="More of what we do">
        <Link href="/government">
          <span>Also</span> Sovereign AI for government <b aria-hidden="true">→</b>
        </Link>
        <Link href="/industries">
          <span>Reach</span> {sectors.length} industries we build for <b aria-hidden="true">→</b>
        </Link>
        <Link href="/company">
          <span>People</span> Who stands behind the work <b aria-hidden="true">→</b>
        </Link>
      </nav>

      {/* ------------------------------------------- operating principle */}
      <Section tone="raised">
        <Statement
          eyebrow="Operating principle"
          lead={
            <>
              The system drafts. <em>Your experts</em> decide.
            </>
          }
          rest="The review gate is part of the architecture, not a setting."
        />
        <div style={{ marginTop: "clamp(48px, 6vw, 88px)" }}>
          <Figure
            n="01"
            title="Where a person sits in every system we ship"
            caption="Illustrative run. Nothing leaves the gate until a named reviewer approves it, and the ledger is written as it goes."
          >
            <Flow
              accent="var(--acc-pha)"
              nodes={[
                {
                  k: "Input",
                  title: "Your documents & data",
                  body: "SOPs, records, tickets, images — where they already live.",
                  tags: ["SOP", "Records", "Email"],
                },
                {
                  k: "Agent",
                  title: "Reads, checks, drafts",
                  body: "Every claim carries the source it came from.",
                },
                {
                  k: "Gate",
                  title: "Named reviewer",
                  body: "Approves, edits or rejects the draft.",
                  gate: true,
                  wait: "Awaiting review",
                  ok: "Approved",
                },
                {
                  k: "Action",
                  title: "Sent, filed, actioned",
                  body: "Only now does anything change in your systems.",
                },
              ]}
              ledger={[
                { t: "09:41", k: "Asked by", v: "Quality lead, via the team inbox" },
                { t: "09:42", k: "Surfaced", v: "Three SOP sections and four batch records, each linked" },
                { t: "10:05", k: "Decided by", v: "Named reviewer — draft edited, then approved" },
              ]}
            />
          </Figure>
        </div>
      </Section>

      {/* ------------------------------------------------ already at work */}
      {ENGAGED ? (
        <Section>
          <Statement
            eyebrow="Already at work"
            lead={
              <>
                Described here, <em>never named</em>.
              </>
            }
            rest="Client names are kept confidential. We describe the work, never the client."
          />
          <div style={{ marginTop: "clamp(40px, 5vw, 72px)" }} />
          <CapWall
            kicker="Engagement"
            items={[
              {
                title: "A global generics manufacturer",
                body: "Headquartered in the United States, with manufacturing plants in India.",
                colour: "var(--acc-pha)",
              },
              {
                title: "Two Indian pharmaceutical groups",
                body: "Pharmaceutical groups in India that we work with directly.",
                colour: "var(--acc-pha)",
              },
              {
                title: "A pharma regulatory-technology company",
                body: "An FDA 483 intelligence platform, built under contract.",
                wide: true,
                colour: "var(--acc-pha)",
                tag: "Built",
              },
            ]}
          />
        </Section>
      ) : null}

      <CtaBand
        title={
          <>
            Tell us the <em>problem</em>.
          </>
        }
        body="You get a written plan within two business days, not a pitch deck."
      />
    </>
  );
}
