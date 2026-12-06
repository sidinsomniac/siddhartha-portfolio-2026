import type { z } from "zod";
import type { Diagram as DiagramSchema } from "@/content/schema.ts";
import { caseChrome } from "@/content/cases/index.ts";
import { cx } from "@/components/ui/cx.ts";
import s from "./case.module.css";

type DiagramData = z.output<typeof DiagramSchema>;
type Node = DiagramData["nodes"][number];

// Grid geometry, in SVG units (1 unit = 1 CSS pixel at natural size).
const W = 160;
const H = 60;
const GAP_X = 72;
const GAP_Y = 48;
const PAD = 12;
const ARC = 44;

const left = (n: Node) => PAD + n.col * (W + GAP_X);
const top = (n: Node) => PAD + n.row * (H + GAP_Y);

type Pt = [number, number];

/**
 * The path between two boxes. Neighbours join side to side (or top to bottom); a link that would
 * cross a box in between arcs through the gap below the row (or right of the column) instead.
 */
function route(a: Node, b: Node): { d: string; mid: Pt } {
  const ax = left(a), ay = top(a), bx = left(b), by = top(b);
  const bez = (p0: Pt, c0: Pt, c1: Pt, p1: Pt) => {
    const t = 0.5, u = 0.5;
    const mid: Pt = [
      u * u * u * p0[0] + 3 * u * u * t * c0[0] + 3 * u * t * t * c1[0] + t * t * t * p1[0],
      u * u * u * p0[1] + 3 * u * u * t * c0[1] + 3 * u * t * t * c1[1] + t * t * t * p1[1],
    ];
    return { d: `M${p0.join(" ")} C${c0.join(" ")} ${c1.join(" ")} ${p1.join(" ")}`, mid };
  };
  const dc = b.col - a.col, dr = b.row - a.row;

  if (dr === 0 && Math.abs(dc) > 1) {
    const p0: Pt = [ax + W / 2, ay + H], p1: Pt = [bx + W / 2, by + H];
    return bez(p0, [p0[0], p0[1] + ARC], [p1[0], p1[1] + ARC], p1);
  }
  if (dc === 0 && Math.abs(dr) > 1) {
    const p0: Pt = [ax + W, ay + H / 2], p1: Pt = [bx + W, by + H / 2];
    return bez(p0, [p0[0] + ARC, p0[1]], [p1[0] + ARC, p1[1]], p1);
  }
  if (dc === 0) {
    const down = dr > 0;
    const p0: Pt = [ax + W / 2, down ? ay + H : ay], p1: Pt = [bx + W / 2, down ? by : by + H];
    return { d: `M${p0.join(" ")} L${p1.join(" ")}`, mid: [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2] };
  }
  const right = dc > 0;
  const p0: Pt = [right ? ax + W : ax, ay + H / 2], p1: Pt = [right ? bx : bx + W, by + H / 2];
  if (dr === 0) return { d: `M${p0.join(" ")} L${p1.join(" ")}`, mid: [(p0[0] + p1[0]) / 2, p0[1]] };
  const k = (p1[0] - p0[0]) / 2;
  return bez(p0, [p0[0] + k, p0[1]], [p1[0] - k, p1[1]], p1);
}

/**
 * An architecture diagram drawn as static SVG from content. The picture is for sighted readers;
 * screen readers get the ordered list underneath, which is open to everyone on request.
 */
export function Diagram({ diagram, id }: { diagram: DiagramData; id: string }) {
  const byId = new Map(diagram.nodes.map((n) => [n.id, n]));
  const cols = Math.max(...diagram.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...diagram.nodes.map((n) => n.row)) + 1;
  const arcsBelow = diagram.edges.some((e) => {
    const a = byId.get(e.from)!, b = byId.get(e.to)!;
    return a.row === rows - 1 && b.row === rows - 1 && Math.abs(a.col - b.col) > 1;
  });
  const width = PAD * 2 + cols * W + (cols - 1) * GAP_X;
  const height = PAD * 2 + rows * H + (rows - 1) * GAP_Y + (arcsBelow ? ARC : 0);
  const marker = `${id}-arrow`;

  return (
    <figure className={s.diagram}>
      <div className={s.diagramScroll} tabIndex={0} role="region" aria-label={caseChrome.diagramScroll}>
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" className={s.svg}>
          <defs>
            <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" className={s.arrowHead} />
            </marker>
          </defs>
          {diagram.edges.map((e) => {
            const { d } = route(byId.get(e.from)!, byId.get(e.to)!);
            return <path key={`${e.from}-${e.to}`} d={d} className={s.edge} markerEnd={`url(#${marker})`} />;
          })}
          {diagram.nodes.map((n) => (
            <g key={n.id} transform={`translate(${left(n)} ${top(n)})`} className={cx(s.node, s[`kind-${n.kind}`])}>
              <rect width={W} height={H} rx="10" />
              <text x={W / 2} y={n.detail ? 26 : 35} className={s.nodeLabel}>
                {n.label}
              </text>
              {n.detail && (
                <text x={W / 2} y={44} className={s.nodeDetail}>
                  {n.detail}
                </text>
              )}
            </g>
          ))}
          {diagram.edges.map((e) => {
            if (!e.label) return null;
            const { mid } = route(byId.get(e.from)!, byId.get(e.to)!);
            return (
              <text key={`${e.from}-${e.to}-label`} x={mid[0]} y={mid[1] - 7} className={s.edgeLabel}>
                {e.label}
              </text>
            );
          })}
        </svg>
      </div>
      <figcaption className={s.diagramCaption}>
        <span className={s.diagramNote}>{diagram.note}</span>
        {diagram.caption} {caseChrome.notes[diagram.note]}
      </figcaption>
      <details className={s.diagramList}>
        <summary>{caseChrome.diagramList}</summary>
        <ol>
          {diagram.edges.map((e) => {
            const a = byId.get(e.from)!, b = byId.get(e.to)!;
            return (
              <li key={`${e.from}-${e.to}`}>
                {[a.label, a.detail && `(${a.detail})`, "→", b.label, b.detail && `(${b.detail})`, e.label && `: ${e.label}`]
                  .filter(Boolean)
                  .join(" ")}
              </li>
            );
          })}
        </ol>
      </details>
    </figure>
  );
}
