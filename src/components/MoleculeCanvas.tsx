import { useEffect, useMemo, useRef, useState } from "react";
import type { Element as El, GroupId } from "../content";
import type { Molecule } from "../molecules";

/* Colours tuned for the dark stage (same hues as the periodic table). */
const GROUP_HEX: Record<GroupId, string> = {
  lang: "#9466ff",
  front: "#4f7cff",
  back: "#1cb5c9",
  data: "#2fbf71",
  chem: "#e8b021",
  ai: "#f0524c",
};

type RGB = [number, number, number];
const hex2rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [6, 12, 18];
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const easeInOut = (t: number) => {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = (t: number) => {
  t = clamp01(t);
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

type Body = {
  sym: string;
  num: number;
  name: string;
  group: GroupId;
  col: RGB;
  from: [number, number, number];
  to: [number, number, number];
  t0: number;
  dur: number;
  aFrom: number;
  aTo: number;
  aT0: number;
  aDur: number;
  aEase: (t: number) => number;
  phase: number;
  leaving: boolean;
  removeAt: number;
  // last projected position
  sx: number;
  sy: number;
  sr: number;
  sz: number;
};
type BondState = { a: string; b: string; order: 1 | 2; t0: number; fadeT0: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; col: RGB; size: number; tx?: number; ty?: number };
type Dust = { u: number; v: number; d: number; s: number; a: number; ph: number };

function zFor(sym: string, i: number) {
  let h = 7;
  for (const ch of sym) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return ((h % 11) / 10 - 0.5) * 0.9 + (i % 2 ? 0.22 : -0.22);
}

type Props = {
  id: string;
  molecule: Molecule;
  elements: El[];
  play?: boolean;
  compact?: boolean;
};

export default function MoleculeCanvas({ id, molecule, elements, play = true, compact = false }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ sym: string; name: string; group: GroupId } | null>(null);

  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  // Mutable scene shared between effects
  const scene = useRef({
    bodies: new Map<string, Body>(),
    bonds: [] as BondState[],
    oldBonds: [] as BondState[],
    particles: [] as Particle[],
    dust: [] as Dust[],
    shock: -1,
    yaw: 0,
    pitch: 0,
    dragVel: 0,
    dragging: false,
    lastX: 0,
    pointer: { x: 0, y: 0, inside: false, px: -1, py: -1 },
    hovered: "" as string,
    W: 0,
    H: 0,
    U: 1,
    first: true,
    wake: () => {},
  });

  const lookup = useMemo(() => {
    const m = new Map<string, { num: number; name: string; group: GroupId }>();
    elements.forEach((e, i) => m.set(e.sym, { num: i + 1, name: e.name, group: e.group }));
    return m;
  }, [elements]);

  /* ── apply a molecule: start the "reaction" ── */
  useEffect(() => {
    if (!play) return;
    const S = scene.current;
    const now = performance.now();
    const next = new Set(molecule.atoms.map((a) => a.sym));
    const instant = reduced;
    const wasEmpty = S.bodies.size === 0;

    // leaving atoms burst into particles
    S.bodies.forEach((b) => {
      if (!next.has(b.sym) && !b.leaving) {
        b.leaving = true;
        b.aFrom = 1;
        b.aTo = 0;
        b.aT0 = now;
        b.aDur = 380;
        b.aEase = easeOutCubic;
        b.removeAt = now + 420;
        if (!instant && b.sr > 0) {
          for (let k = 0; k < 26; k++) {
            const ang = Math.random() * Math.PI * 2;
            const sp = 60 + Math.random() * 220;
            S.particles.push({
              x: b.sx + Math.cos(ang) * b.sr * 0.5,
              y: b.sy + Math.sin(ang) * b.sr * 0.5,
              vx: Math.cos(ang) * sp,
              vy: Math.sin(ang) * sp,
              life: 0,
              max: 0.6 + Math.random() * 0.7,
              col: mix(b.col, WHITE, Math.random() * 0.5),
              size: 1.2 + Math.random() * 2.4,
            });
          }
        }
      }
    });

    molecule.atoms.forEach((a, i) => {
      const to: [number, number, number] = [(a.x - 260) / 92, (a.y - 220) / 92, zFor(a.sym, i)];
      const info = lookup.get(a.sym);
      const existing = S.bodies.get(a.sym);
      if (existing && !existing.leaving) {
        // shared atom: glide to its new place
        const cur = currentPos(existing, now);
        existing.from = cur;
        existing.to = to;
        existing.t0 = now;
        existing.dur = instant ? 1 : 1100;
      } else {
        const delay = instant ? 0 : (wasEmpty ? 120 : 420) + i * 95;
        const body: Body = {
          sym: a.sym,
          num: info?.num ?? 0,
          name: info?.name ?? a.sym,
          group: info?.group ?? "lang",
          col: hex2rgb(GROUP_HEX[info?.group ?? "lang"]),
          from: instant ? to : [to[0] * 0.4, to[1] - 1.6, to[2] - 0.6],
          to,
          t0: now + delay,
          dur: instant ? 1 : 900,
          aFrom: instant ? 1 : 0,
          aTo: 1,
          aT0: now + delay,
          aDur: 760,
          aEase: easeOutBack,
          phase: Math.random() * Math.PI * 2,
          leaving: false,
          removeAt: Infinity,
          sx: 0,
          sy: 0,
          sr: 0,
          sz: 0,
        };
        S.bodies.set(a.sym, body);
      }
    });

    // bonds: old ones fade, new ones grow after the atoms land
    S.oldBonds = S.bonds.map((b) => ({ ...b, fadeT0: now }));
    S.bonds = molecule.bonds.map((b, i) => ({
      a: molecule.atoms[b.a].sym,
      b: molecule.atoms[b.b].sym,
      order: b.order ?? 1,
      t0: instant ? 0 : now + (wasEmpty ? 650 : 1000) + i * 110,
      fadeT0: -1,
    }));

    if (!wasEmpty && !instant) S.shock = now;
    S.first = false;
    S.wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [molecule, play, id]);

  /* ── render loop ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const S = scene.current;

    let dpr = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      S.W = Math.max(1, r.width);
      S.H = Math.max(1, r.height);
      canvas.width = Math.round(S.W * dpr);
      canvas.height = Math.round(S.H * dpr);
      S.U = Math.min(S.W / (compact ? 5.7 : 5.1), S.H / (compact ? 4.4 : 4.2));
      if (S.dust.length === 0) {
        const n = compact ? 40 : 90;
        for (let i = 0; i < n; i++) S.dust.push({ u: Math.random(), v: Math.random(), d: 0.3 + Math.random() * 0.7, s: 0.5 + Math.random() * 1.6, a: 0.12 + Math.random() * 0.4, ph: Math.random() * 6.28 });
      }
      S.wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    let running = false;
    let visible = true;
    let last = performance.now();
    const t00 = performance.now();

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t00) / 1000;
      const { W, H } = S;
      let busy0 = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // rotation: idle spin + drag inertia + pointer tilt
      if (!S.dragging) {
        // fling inertia, then a soft spring back to facing the viewer
        S.dragVel *= Math.pow(0.18, dt);
        S.yaw += S.dragVel * dt;
        if (Math.abs(S.dragVel) < 0.8) {
          const home = Math.round(S.yaw / (Math.PI * 2)) * Math.PI * 2;
          S.yaw += (home - S.yaw) * Math.min(1, dt * 1.6);
          if (Math.abs(home - S.yaw) > 0.01) busy0 = true;
        } else busy0 = true;
      }
      const sway = reduced ? 0.35 : 0.62 * Math.sin(t * 0.42);
      const tiltTarget = (reduced ? -0.12 : 0.26 * Math.sin(t * 0.31 + 1.2)) + (S.pointer.inside ? S.pointer.y * 0.5 : 0);
      S.pitch += (tiltTarget - S.pitch) * Math.min(1, dt * 3);
      const yaw = S.yaw + sway + (S.pointer.inside ? S.pointer.x * 0.5 : 0);
      const cy_ = Math.cos(yaw);
      const sy_ = Math.sin(yaw);
      const cp = Math.cos(S.pitch);
      const sp = Math.sin(S.pitch);
      const breathe = reduced ? 1 : 1 + 0.015 * Math.sin(t * 0.9);
      const U = S.U * breathe;
      const cx = W / 2;
      const cyy = H / 2;
      const D = 6.5;

      /* dust field */
      for (const d of S.dust) {
        if (!reduced) {
          d.u += Math.sin(t * 0.15 + d.ph) * 0.00025 * d.d;
          d.v -= 0.00012 * d.d;
          if (d.v < -0.02) d.v = 1.02;
        }
        const px = (d.u + (S.pointer.inside ? -S.pointer.x * 0.02 * d.d : 0)) * W;
        const py = (d.v + (S.pointer.inside ? -S.pointer.y * 0.02 * d.d : 0)) * H;
        const tw = 0.6 + 0.4 * Math.sin(t * 1.3 + d.ph);
        ctx.fillStyle = `rgba(190, 215, 255, ${d.a * tw})`;
        ctx.beginPath();
        ctx.arc(px, py, d.s * d.d, 0, Math.PI * 2);
        ctx.fill();
      }

      /* shockwave */
      if (S.shock > 0) {
        const k = (now - S.shock) / 1100;
        if (k >= 1) S.shock = -1;
        else {
          const rad = easeOutCubic(k) * Math.max(W, H) * 0.65;
          ctx.strokeStyle = `rgba(255, 92, 168, ${0.35 * (1 - k)})`;
          ctx.lineWidth = 2 + 10 * (1 - k);
          ctx.beginPath();
          ctx.arc(cx, cyy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      /* project bodies */
      type Item = { z: number; draw: () => void };
      const items: Item[] = [];
      let busy = busy0 || S.shock > 0 || S.particles.length > 0;
      S.bodies.forEach((b, key) => {
        if (b.leaving && now >= b.removeAt) {
          S.bodies.delete(key);
          return;
        }
        const p = currentPos(b, now);
        const ak = b.aDur > 0 ? (now - b.aT0) / b.aDur : 1;
        const appear = ak <= 0 ? b.aFrom : b.aFrom + (b.aTo - b.aFrom) * b.aEase(ak);
        if (now < b.t0 + b.dur || ak < 1) busy = true;
        const vib = reduced ? 0 : 0.035;
        const x = p[0] + vib * Math.sin(t * 2.3 + b.phase);
        const y = p[1] + vib * Math.sin(t * 1.9 + b.phase * 1.7);
        const z = p[2] + vib * Math.sin(t * 2.7 + b.phase * 0.6);
        const x1 = x * cy_ + z * sy_;
        const z1 = -x * sy_ + z * cy_;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const s = D / (D - z2);
        b.sx = cx + x1 * s * U;
        b.sy = cyy + y2 * s * U;
        b.sz = z2;
        b.sr = Math.max(0, U * 0.36 * s * appear);
        if (b.sr > 0.5) items.push({ z: z2, draw: () => drawAtom(ctx, b, S.hovered === b.sym, U) });
      });

      /* bonds */
      const drawBondSet = (set: BondState[], fading: boolean) => {
        for (const bd of set) {
          const A = S.bodies.get(bd.a);
          const B = S.bodies.get(bd.b);
          if (!A || !B || A.sr < 1 || B.sr < 1) continue;
          let g = 1;
          let alpha = 1;
          if (fading) {
            alpha = 1 - clamp01((now - bd.fadeT0) / 260);
            if (alpha <= 0) continue;
            busy = true;
          } else {
            g = easeInOut((now - bd.t0) / 480);
            if (g <= 0) {
              busy = true;
              continue;
            }
            if (g < 1) busy = true;
          }
          items.push({ z: (A.sz + B.sz) / 2 - 0.05, draw: () => drawBond(ctx, A, B, bd.order, g, alpha, U) });
        }
      };
      drawBondSet(S.oldBonds, true);
      drawBondSet(S.bonds, false);

      items.sort((a, b) => a.z - b.z);
      for (const it of items) it.draw();

      /* particles (additive) */
      if (S.particles.length) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        S.particles = S.particles.filter((p) => {
          p.life += dt;
          if (p.life >= p.max) return false;
          p.vx *= Math.pow(0.18, dt);
          p.vy *= Math.pow(0.18, dt);
          p.vy += 18 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const k = 1 - p.life / p.max;
          ctx.fillStyle = rgba(p.col, 0.85 * k);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * k), 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
        ctx.restore();
      }

      /* condensing clouds for atoms that are about to appear */
      if (!reduced) {
        S.bodies.forEach((b) => {
          if (b.leaving) return;
          const k = (now - (b.aT0 - 380)) / 520;
          if (k > 0 && k < 1) {
            busy = true;
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            const target = U * 0.36;
            for (let j = 0; j < 10; j++) {
              const ang = b.phase + j * 0.628 + k * 2.4;
              const rad = target * (2.8 - 2.4 * easeOutCubic(k));
              ctx.fillStyle = rgba(mix(b.col, WHITE, 0.4), 0.6 * Math.sin(k * Math.PI));
              ctx.beginPath();
              ctx.arc(b.sx + Math.cos(ang) * rad, b.sy + Math.sin(ang) * rad, 1.6 + (j % 3), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        });
      }

      /* hover */
      if (S.pointer.px >= 0) {
        let hit = "";
        let bestZ = -Infinity;
        S.bodies.forEach((b) => {
          if (b.leaving || b.sr < 2) return;
          const d = Math.hypot(S.pointer.px - b.sx, S.pointer.py - b.sy);
          if (d < b.sr * 1.05 && b.sz > bestZ) {
            bestZ = b.sz;
            hit = b.sym;
          }
        });
        if (hit !== S.hovered) {
          S.hovered = hit;
          const b = hit ? S.bodies.get(hit) : undefined;
          setTip(b ? { sym: b.sym, name: b.name, group: b.group } : null);
        }
      } else if (S.hovered) {
        S.hovered = "";
        setTip(null);
      }
      if (S.hovered && tipRef.current) {
        const b = S.bodies.get(S.hovered);
        if (b) tipRef.current.style.transform = `translate(${Math.round(b.sx)}px, ${Math.round(b.sy - b.sr - 12)}px) translate(-50%, -100%)`;
      }

      const keepGoing = visible && (!reduced || busy || S.dragging || S.pointer.inside);
      if (keepGoing) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const start = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    S.wake = start;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(wrap);
    const onVis = () => {
      visible = !document.hidden;
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      S.wake = () => {};
    };
  }, [compact, reduced]);

  /* ── pointer: tilt, hover, drag to spin ── */
  const onPointerMove = (e: React.PointerEvent) => {
    const S = scene.current;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (e.pointerType !== "touch") {
      S.pointer.inside = true;
      S.pointer.x = px / r.width - 0.5;
      S.pointer.y = py / r.height - 0.5;
      S.pointer.px = px;
      S.pointer.py = py;
    }
    if (S.dragging) {
      const dx = e.clientX - S.lastX;
      S.lastX = e.clientX;
      S.yaw += dx * 0.012;
      S.dragVel = S.dragVel * 0.5 + dx * 0.9;
    }
    S.wake();
  };
  const onPointerDown = (e: React.PointerEvent) => {
    const S = scene.current;
    S.dragging = true;
    S.lastX = e.clientX;
    S.dragVel = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    S.wake();
  };
  const onPointerUp = () => {
    scene.current.dragging = false;
    scene.current.wake();
  };
  const onPointerLeave = () => {
    const S = scene.current;
    S.pointer.inside = false;
    S.pointer.px = -1;
    S.pointer.py = -1;
    S.wake();
  };

  return (
    <div
      ref={wrapRef}
      className={`mc ${compact ? "mc--compact" : ""}`}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      role="img"
      aria-label={molecule.atoms.map((a) => lookup.get(a.sym)?.name ?? a.sym).join(", ")}
    >
      <canvas ref={canvasRef} className="mc__canvas" />
      <div ref={tipRef} className={`mc__tip g-${tip?.group ?? "lang"} ${tip ? "is-on" : ""}`} aria-hidden="true">
        {tip && (
          <>
            <strong>{tip.sym}</strong> {tip.name}
          </>
        )}
      </div>
    </div>
  );
}

function currentPos(b: Body, now: number): [number, number, number] {
  const k = b.dur > 0 ? easeInOut((now - b.t0) / b.dur) : 1;
  return [b.from[0] + (b.to[0] - b.from[0]) * k, b.from[1] + (b.to[1] - b.from[1]) * k, b.from[2] + (b.to[2] - b.from[2]) * k];
}

function drawAtom(ctx: CanvasRenderingContext2D, b: Body, hovered: boolean, U: number) {
  const { sx: x, sy: y, sr: r, col } = b;
  // depth fog: far atoms get darker
  const fog = clamp01((b.sz + 1.6) / 3.2);
  const base = mix(BLACK, col, 0.55 + 0.45 * fog);

  // electron cloud
  const halo = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * (hovered ? 2.9 : 2.3));
  halo.addColorStop(0, rgba(col, hovered ? 0.5 : 0.32));
  halo.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * (hovered ? 2.9 : 2.3), 0, Math.PI * 2);
  ctx.fill();

  // sphere
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.06, x, y, r * 1.08);
  g.addColorStop(0, rgba(mix(base, WHITE, 0.75)));
  g.addColorStop(0.28, rgba(mix(base, WHITE, 0.18)));
  g.addColorStop(0.75, rgba(base));
  g.addColorStop(1, rgba(mix(base, BLACK, 0.55)));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // rim light from below
  ctx.strokeStyle = rgba(mix(col, WHITE, 0.5), 0.35);
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.93, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  // symbol
  if (r > 9) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,255,255,0.97)";
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = r * 0.15;
    ctx.font = `800 ${Math.round(r * 0.74)}px "Archivo Variable", "Archivo", system-ui, sans-serif`;
    ctx.fillText(b.sym, x, y + r * 0.08);
    ctx.shadowBlur = 0;
    if (r > 22) {
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = `600 ${Math.round(Math.max(9, r * 0.24))}px "Archivo Variable", "Archivo", system-ui, sans-serif`;
      ctx.fillText(String(b.num), x, y - r * 0.52);
    }
  }
  void U;
}

function drawBond(ctx: CanvasRenderingContext2D, A: Body, B: Body, order: 1 | 2, g: number, alpha: number, U: number) {
  const dx = B.sx - A.sx;
  const dy = B.sy - A.sy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  // start and end just inside each sphere so the stick never paints over a far atom
  const ax = A.sx + ux * A.sr * 0.82;
  const ay = A.sy + uy * A.sr * 0.82;
  const bx = B.sx - ux * B.sr * 0.82;
  const by = B.sy - uy * B.sr * 0.82;
  if ((bx - ax) * ux + (by - ay) * uy <= 0) return;
  const ex = ax + (bx - ax) * g;
  const ey = ay + (by - ay) * g;
  const fogA = clamp01((A.sz + 1.6) / 3.2);
  const fogB = clamp01((B.sz + 1.6) / 3.2);
  const w = U * 0.1 * (order === 2 ? 0.62 : 1);
  const offs = order === 2 ? [-w * 0.95, w * 0.95] : [0];

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  for (const o of offs) {
    const x1 = ax + nx * o;
    const y1 = ay + ny * o;
    const x2 = ex + nx * o;
    const y2 = ey + ny * o;
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, rgba(mix(BLACK, mix(A.col, WHITE, 0.15), 0.45 + 0.4 * fogA)));
    grad.addColorStop(1, rgba(mix(BLACK, mix(B.col, WHITE, 0.15), 0.45 + 0.4 * fogB)));
    ctx.strokeStyle = grad;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // highlight to make it read as a cylinder
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = w * 0.28;
    ctx.beginPath();
    ctx.moveTo(x1 - nx * w * 0.2, y1 - ny * w * 0.2);
    ctx.lineTo(x2 - nx * w * 0.2, y2 - ny * w * 0.2);
    ctx.stroke();
  }
  // growing tip spark
  if (g < 1) {
    ctx.globalCompositeOperation = "lighter";
    const spark = ctx.createRadialGradient(ex, ey, 0, ex, ey, w * 2.2);
    spark.addColorStop(0, "rgba(255,255,255,0.9)");
    spark.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = spark;
    ctx.beginPath();
    ctx.arc(ex, ey, w * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
