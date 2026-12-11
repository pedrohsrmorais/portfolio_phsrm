import type { Project } from "./content";

export type Atom = { sym: string; x: number; y: number };
export type Bond = { a: number; b: number; order?: 1 | 2 };
export type Molecule = { atoms: Atom[]; bonds: Bond[] };

// Coordinates live in a 520 × 440 box. Bond length ≈ 110.
const hex = (cx: number, cy: number, r: number) =>
  [-90, -30, 30, 90, 150, 210].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: Math.round(cx + r * Math.cos(a)), y: Math.round(cy + r * Math.sin(a)) };
  });

const ring = hex(260, 220, 112);

export const MOLECULES: Record<Project["id"], Molecule> = {
  // Benzene-like ring: six services held together in one platform
  crm: {
    atoms: [
      { sym: "Ll", ...ring[0] },
      { sym: "No", ...ring[1] },
      { sym: "My", ...ring[2] },
      { sym: "Ap", ...ring[3] },
      { sym: "Re", ...ring[4] },
      { sym: "Wa", ...ring[5] },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 1, b: 2 },
      { a: 2, b: 3, order: 2 },
      { a: 3, b: 4 },
      { a: 4, b: 5, order: 2 },
      { a: 5, b: 0 },
    ],
  },
  // Zig-zag chain with a cis double bond, like oleic acid in olive oil
  olive: {
    atoms: [
      { sym: "Py", x: 70, y: 262 },
      { sym: "Pd", x: 165, y: 178 },
      { sym: "Sk", x: 260, y: 262 },
      { sym: "Pc", x: 355, y: 178 },
      { sym: "Is", x: 450, y: 262 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 1, b: 2 },
      { a: 2, b: 3, order: 2 },
      { a: 3, b: 4 },
    ],
  },
  spectro: {
    atoms: [
      { sym: "Tf", x: 250, y: 220 },
      { sym: "Rn", x: 140, y: 220 },
      { sym: "Ex", x: 85, y: 125 },
      { sym: "Pl", x: 305, y: 125 },
      { sym: "Sk", x: 305, y: 315 },
      { sym: "Py", x: 415, y: 315 },
    ],
    bonds: [
      { a: 1, b: 0 },
      { a: 1, b: 2, order: 2 },
      { a: 0, b: 3 },
      { a: 0, b: 4 },
      { a: 4, b: 5, order: 2 },
    ],
  },
  // Bent, like a water molecule
  thermo: {
    atoms: [
      { sym: "Rn", x: 260, y: 185 },
      { sym: "Js", x: 173, y: 253 },
      { sym: "Fb", x: 347, y: 253 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
    ],
  },
  // Trigonal planar
  dashboard: {
    atoms: [
      { sym: "Ap", x: 260, y: 230 },
      { sym: "Re", x: 260, y: 120 },
      { sym: "No", x: 165, y: 285 },
      { sym: "Bi", x: 355, y: 285 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 0, b: 3, order: 2 },
    ],
  },
  productivity: {
    atoms: [
      { sym: "No", x: 260, y: 220 },
      { sym: "Re", x: 260, y: 110 },
      { sym: "Ts", x: 370, y: 220 },
      { sym: "My", x: 260, y: 330 },
      { sym: "Ll", x: 150, y: 220 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2, order: 2 },
      { a: 0, b: 3 },
      { a: 0, b: 4 },
    ],
  },
};
