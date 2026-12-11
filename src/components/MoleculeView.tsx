import { useEffect, useRef, useState } from "react";
import type { Element as El } from "../content";
import type { Molecule } from "../molecules";

type Shown = { sym: string; x: number; y: number; leaving: boolean; order: number };

const R = 36;
const SCALE = 1.12;
const scaleAtom = <T extends { x: number; y: number }>(a: T): T => ({ ...a, x: 260 + (a.x - 260) * SCALE, y: 220 + (a.y - 220) * SCALE });

function bondLines(x1: number, y1: number, x2: number, y2: number, order: 1 | 2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // start and end at the atom edges
  const sx = x1 + ux * (R + 4);
  const sy = y1 + uy * (R + 4);
  const ex = x2 - ux * (R + 4);
  const ey = y2 - uy * (R + 4);
  if (order === 1) return [[sx, sy, ex, ey]];
  const off = 5.5;
  const px = -uy * off;
  const py = ux * off;
  return [
    [sx + px, sy + py, ex + px, ey + py],
    [sx - px, sy - py, ex - px, ey - py],
  ];
}

type Props = {
  id: string;
  molecule: Molecule;
  elements: El[];
  /** When false nothing is drawn yet (used to start the assembly on scroll). */
  play?: boolean;
  compact?: boolean;
};

export default function MoleculeView({ id, molecule, elements, play = true, compact = false }: Props) {
  const lookup = (sym: string) => {
    const i = elements.findIndex((e) => e.sym === sym);
    return { el: elements[i], num: i + 1 };
  };

  const [shown, setShown] = useState<Shown[]>([]);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!play) return;
    const next = molecule.atoms.map((a, i) => ({ ...scaleAtom(a), leaving: false, order: i }));
    setShown((prev) => {
      const keep = new Set(next.map((a) => a.sym));
      const leaving = prev.filter((p) => !keep.has(p.sym) && !p.leaving).map((p) => ({ ...p, leaving: true }));
      return [...next, ...leaving];
    });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShown((s) => s.filter((a) => !a.leaving)), 520);
    return () => window.clearTimeout(timer.current);
  }, [molecule, play]);

  return (
    <svg className={`mol ${compact ? "mol--compact" : ""}`} viewBox="0 0 520 440" role="img" aria-label={molecule.atoms.map((a) => lookup(a.sym).el?.name).join(", ")}>
      <g className="mol__bonds" key={`bonds-${id}`}>
        {play &&
          molecule.bonds.map((b, i) => {
            const A = scaleAtom(molecule.atoms[b.a]);
            const B = scaleAtom(molecule.atoms[b.b]);
            return bondLines(A.x, A.y, B.x, B.y, b.order ?? 1).map(([x1, y1, x2, y2], j) => (
              <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} className="mol__bond" style={{ animationDelay: `${0.35 + i * 0.09}s` }} />
            ));
          })}
      </g>
      {shown.map((a) => {
        const { el, num } = lookup(a.sym);
        return (
          <g
            key={a.sym}
            className={`atom g-${el?.group ?? "lang"} ${a.leaving ? "is-leaving" : ""}`}
            style={{ transform: `translate(${a.x}px, ${a.y}px)` }}
          >
            <g className="atom__drop" style={{ animationDelay: `${a.order * 0.07}s` }}>
              <g className="atom__vib" style={{ animationDelay: `${(a.order * 0.37) % 1.6}s` }}>
                <circle r={R + 9} className="atom__halo" />
                <circle r={R} className="atom__core" />
                <text className="atom__num" y={-15}>
                  {num}
                </text>
                <text className="atom__sym" y={11}>
                  {a.sym}
                </text>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
