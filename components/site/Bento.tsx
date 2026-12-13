import Link from "next/link";
import type { CSSProperties } from "react";
import { flagshipSectors, sectors, type SectorIcon } from "@/content/sectors";
import { SectorMotif } from "@/components/widgets/SectorMotif";

/** The glint in each drawing takes the colour of the line the sector draws on. */
const LINE_COLOUR: Record<string, string> = {
  "/enterprise-ai": "var(--violet)",
  "/pharma": "var(--emerald)",
  "/mennie": "var(--sky)",
  "/photonics": "var(--amber)",
  "/sovereign-ai-data-centres": "var(--amber)",
  "/government": "var(--teal)",
};

export type BentoItem = {
  id: string;
  href: string;
  name: string;
  icon: SectorIcon;
  short: string;
  card: string[];
  colour: string;
  flagship: boolean;
};

export const bentoItems: BentoItem[] = [
  ...flagshipSectors.map((f) => ({
    id: f.href.slice(1),
    href: f.href,
    name: f.name,
    icon: f.icon,
    short: f.short,
    card: f.card,
    colour: LINE_COLOUR[f.href] ?? "var(--teal)",
    flagship: true,
  })),
  ...sectors.map((s) => ({
    id: s.slug,
    href: `/industries/${s.slug}`,
    name: s.name,
    icon: s.icon,
    short: s.short,
    card: s.card,
    colour: LINE_COLOUR[s.lines[0]?.href] ?? "var(--teal)",
    flagship: false,
  })),
];

/** Pharma leads; healthcare beside it; government spans the row beneath. */
const FEATURE_SPAN: Record<string, string> = { pharma: "7", mennie: "5", government: "12" };

export { Tile as BentoTile };

export function IndustriesBento({ exclude, flagshipOnly }: { exclude?: string; flagshipOnly?: boolean } = {}) {
  const flag = bentoItems.filter((b) => b.flagship);
  const ordered = [flag[1], flag[0], flag[2]].filter((b) => b && b.id !== exclude);
  const rest = bentoItems.filter((b) => !b.flagship && b.id !== exclude);
  if (flagshipOnly)
    return (
      <div className="bento">
        {ordered.map((b) => (
          <Tile key={b.id} b={b} span={FEATURE_SPAN[b.id]} />
        ))}
      </div>
    );
  return (
    <div className="bento">
      <p className="bento-label">
        <span>Where we go deepest</span>
        <span>03 flagship lines</span>
      </p>
      {ordered.map((b) => (
        <Tile key={b.id} b={b} span={FEATURE_SPAN[b.id]} />
      ))}
      <p className="bento-label">
        <span>Every sector we build for</span>
        <span>{String(rest.length).padStart(2, "0")} sectors</span>
      </p>
      {rest.map((b, i) => (
        <Tile key={b.id} b={b} n={i + 1} />
      ))}
    </div>
  );
}

function Tile({ b, span, n }: { b: BentoItem; span?: string; n?: number }) {
  const feature = b.flagship;
  return (
    <Link
      id={`s-${b.id}`}
      href={b.href}
      className="bt glass holo rise"
      data-feature={feature || undefined}
      data-span={span}
      style={{ "--acc": b.colour } as CSSProperties}
    >
      <span className="bt-top">
        <span className="bt-k mono">{feature ? "Flagship" : `Sector ${String(n).padStart(2, "0")}`}</span>
        {feature ? <span className="chip">Dedicated line</span> : null}
      </span>
      <span className="bt-art">
        <SectorMotif icon={b.icon} id={b.id} />
      </span>
      <span className="bt-name">{b.name}</span>
      <span className="bt-short">{b.short}</span>
      <ul className="bt-we" aria-label={`What we build for ${b.name}`}>
        {b.card.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <span className="line__more">
        {feature ? "See the line" : "Explore the sector"} <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
