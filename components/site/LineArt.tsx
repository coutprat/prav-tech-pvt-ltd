export type LineId = "enterprise-ai" | "pharma" | "mennie" | "photonics";

/**
 * One small drawing per line of work, each of a real thing the line does:
 * an agent chain with a human gate, a record moving through review, a voice,
 * and lanes of light. Drawn in currentColor so the pane's accent tints it.
 */
export function LineArt({ id }: { id: LineId }) {
  const common = {
    viewBox: "0 0 240 120",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    role: "presentation"
  };

  if (id === "enterprise-ai") {
    // Data, agent, reviewer (the gate), action.
    return (
      <svg {...common}>
        <path d="M34 60h36M106 60h28M170 60h36" opacity=".6" />
        <circle cx="20" cy="60" r="12" />
        <rect x="72" y="42" width="34" height="36" rx="9" />
        <path d="M152 38l18 22-18 22-18-22z" fill="currentColor" fillOpacity=".25" />
        <circle cx="220" cy="60" r="12" fill="currentColor" />
        <path d="M82 60h14M89 53v14" strokeWidth="2" />
        <circle className="la-run" cx="20" cy="60" r="5" fill="#fff" stroke="none" />
      </svg>
    );
  }
  if (id === "pharma") {
    // A record with a finding traced to its line, and a sign-off.
    return (
      <svg {...common}>
        <rect x="30" y="10" width="110" height="100" rx="12" />
        <path d="M48 34h74M48 52h58M48 88h40" opacity=".55" />
        <path className="la-scan" d="M48 70h74" strokeWidth="6" />
        <path d="M140 70h34" opacity=".6" />
        <circle cx="196" cy="70" r="22" fill="currentColor" fillOpacity=".2" />
        <path className="la-tick" d="M186 70l8 8 14-16" pathLength={1} />
      </svg>
    );
  }
  if (id === "mennie") {
    // A voice.
    const bars = [18, 44, 76, 100, 62, 88, 40, 70, 96, 52, 28, 60, 34, 16];
    return (
      <svg {...common} strokeWidth={7}>
        {bars.map((h, i) => (
          <path key={i} className="la-bar" style={{ animationDelay: `${(i % 5) * -0.23}s` }} d={`M${16 + i * 16} ${60 - h / 2}v${h}`} opacity={0.45 + (h / 100) * 0.55} />
        ))}
      </svg>
    );
  }
  // Photonics: four lanes, a pulse on each.
  return (
    <svg {...common}>
      {[24, 48, 72, 96].map((y, i) => (
        <g key={y}>
          <path d={`M10 ${y}h220`} opacity=".4" />
          <path className="la-lane" style={{ animationDuration: `${1.6 + i * 0.35}s` }} d={`M0 ${y}h46`} strokeWidth="6" />
        </g>
      ))}
    </svg>
  );
}
