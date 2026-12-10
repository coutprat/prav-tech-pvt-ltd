import type { CSSProperties } from "react";
import { Tilt } from "@/components/fx/Tilt";
import { LineArt, type LineId } from "@/components/site/LineArt";
import { Mark } from "@/components/ui/Mark";

/**
 * The hero object for a page: three sheets of glass floating in depth, the
 * front one carrying the line's drawing, with a ring orbiting and a thread of
 * light running round its edge.
 */
function Holo({ id, colour, label }: { id?: LineId; colour: string; label: string }) {
  return (
    <Tilt className="holoviz" max={10} style={{ "--acc": colour } as CSSProperties}>
      <div className="holoviz__space" aria-hidden="true">
        <span className="holoviz__ring" />
        <span className="holoviz__ring holoviz__ring--b" />
        <span className="holoviz__sheet glass" data-d="2" />
        <span className="holoviz__sheet glass" data-d="1" />
        <span className="holoviz__sheet glass" data-d="0">
          <i className="energy" />
          <span className="mono holoviz__k">{label}</span>
          <span className="holoviz__art">{id ? <LineArt id={id} /> : <Mark size={120} />}</span>
        </span>
      </div>
    </Tilt>
  );
}

export const AgentVisual = () => <Holo id="enterprise-ai" colour="var(--violet)" label="AGENT · GATED" />;
export const PharmaVisual = () => <Holo id="pharma" colour="var(--emerald)" label="RECORD · REVIEWED" />;
export const MennieVisual = () => <Holo id="mennie" colour="var(--sky)" label="VOICE · INTAKE" />;
export const PhotonicsVisual = () => <Holo id="photonics" colour="var(--amber)" label="800G · 1.6T" />;
export const SovereignVisual = () => <Holo id="photonics" colour="var(--amber)" label="SOVEREIGN · IN-COUNTRY" />;
export const GovVisual = () => <Holo id="pharma" colour="var(--teal)" label="PUBLIC SECTOR" />;
export const PrismMark = () => <Holo colour="var(--teal)" label="PRAVERSE" />;
