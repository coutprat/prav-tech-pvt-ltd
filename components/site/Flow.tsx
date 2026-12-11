import type { CSSProperties, ReactNode } from "react";

/**
 * A process drawn as glass nodes joined by lit links. A pulse runs along the
 * links in the direction the work moves and waits at the gate: the node where
 * a named person approves. The ledger underneath is what the system wrote down.
 */
export type FlowNode = {
  k: string;
  title: string;
  body?: ReactNode;
  gate?: boolean;
  wait?: string;
  ok?: string;
  tags?: string[];
};

export function Flow({
  nodes,
  ledger,
  accent,
  cycle = 7,
}: {
  nodes: FlowNode[];
  ledger?: { t: string; k: string; v: string }[];
  accent?: string;
  cycle?: number;
}) {
  return (
    <div className="flow" style={{ ...(accent ? { "--acc": accent } : {}), "--cycle": `${cycle}s`, "--n": nodes.length } as CSSProperties}>
      <ol className="flow__row">
        {nodes.map((n, i) => (
          <li key={n.k} className="flow__node glass" data-gate={n.gate || undefined} style={{ "--i": i } as CSSProperties}>
            {i > 0 ? <span className="flow__link" aria-hidden="true" /> : null}
            <span className="flow__k mono">{n.k}</span>
            <span className="flow__t">{n.title}</span>
            {n.body ? <span className="flow__b">{n.body}</span> : null}
            {n.gate ? (
              <span className="flow__gate mono">
                <span className="flow__wait">{n.wait ?? "Awaiting review"}</span>
                <span className="flow__ok">{n.ok ?? "Approved"}</span>
              </span>
            ) : null}
            {n.tags ? (
              <span className="chips">
                {n.tags.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      {ledger ? (
        <div className="ledger">
          <p className="mono ledger__h">Audit trail · written as it runs</p>
          <ul>
            {ledger.map((r) => (
              <li key={r.k}>
                <span className="mono">{r.t}</span>
                <span className="ledger__k">{r.k}</span>
                <span>{r.v}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
