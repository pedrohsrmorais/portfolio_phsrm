import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../i18n";

type Peak = { x: number; h: number; w: number; label?: { en: string; pt: string }; minor?: boolean };

// x: 0..1 across the plot (4000 → 400 cm⁻¹), h: relative height, w: half-width
const PEAKS: Peak[] = [
  { x: 0.075, h: 0.18, w: 0.02 },
  { x: 0.12, h: 0.74, w: 0.011, label: { en: "Python", pt: "Python" } },
  { x: 0.165, h: 0.22, w: 0.014 },
  { x: 0.235, h: 0.52, w: 0.009, label: { en: "Node.js", pt: "Node.js" }, minor: true },
  { x: 0.27, h: 0.16, w: 0.02 },
  { x: 0.325, h: 0.64, w: 0.008, label: { en: "React", pt: "React" } },
  { x: 0.36, h: 0.2, w: 0.01 },
  { x: 0.415, h: 0.44, w: 0.007, label: { en: "TypeScript", pt: "TypeScript" }, minor: true },
  { x: 0.47, h: 0.3, w: 0.006, label: { en: "SQL", pt: "SQL" }, minor: true },
  { x: 0.505, h: 0.14, w: 0.012 },
  { x: 0.575, h: 0.96, w: 0.0075, label: { en: "AI agents", pt: "Agentes de IA" } },
  { x: 0.61, h: 0.34, w: 0.006 },
  { x: 0.665, h: 0.7, w: 0.0065, label: { en: "RPA", pt: "RPA" } },
  { x: 0.71, h: 0.24, w: 0.008 },
  { x: 0.775, h: 0.58, w: 0.007, label: { en: "Machine learning", pt: "Machine learning" } },
  { x: 0.82, h: 0.2, w: 0.006 },
  { x: 0.885, h: 0.48, w: 0.008, label: { en: "Chemometrics", pt: "Quimiometria" }, minor: true },
  { x: 0.935, h: 0.26, w: 0.01 },
];

const SPECTRAL = ["#8a5cf6", "#4f7cff", "#22b8cf", "#2fbf71", "#e8c547", "#f28c28", "#ef4b4b"];

function intensity(x: number) {
  let y = 0.035 + 0.025 * Math.sin(x * 5.2 + 0.6) + 0.02 * x;
  for (const p of PEAKS) y += (p.h * p.w * p.w) / ((x - p.x) * (x - p.x) + p.w * p.w);
  return y;
}

const toWavenumber = (x: number) => Math.round(4000 - x * 3600);
const TICKS = [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500];

export default function Spectrum() {
  const { lang, t } = useLang();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [revealed, setRevealed] = useState(0); // 0..1 scan progress milestone for labels
  const [hover, setHover] = useState<{ x: number; peak: number | null } | null>(null);
  const pointer = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  // geometry shared by canvas + labels
  const geo = useMemo(() => {
    const top = Math.max(56, size.h * 0.2);
    const bottom = size.h - 4;
    return { top, bottom, plotH: bottom - top };
  }, [size]);
  const yOf = (v: number) => geo.bottom - (v / 1.02) * geo.plotH;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.w === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const N = Math.min(900, Math.max(320, Math.round(size.w / 1.5)));
    const base = Array.from({ length: N + 1 }, (_, i) => intensity(i / N));
    const noise = new Float32Array(N + 1);

    const grad = ctx.createLinearGradient(0, 0, size.w, 0);
    SPECTRAL.forEach((c, i) => grad.addColorStop(i / (SPECTRAL.length - 1), c));

    const duration = 2600;
    if (startRef.current === null) startRef.current = performance.now();
    const start = startRef.current;
    let raf = 0;
    let visible = true;
    let lastNoise = 0;
    let lastReveal = -1;

    const draw = (now: number) => {
      const elapsed = now - start;
      const p = reduced ? 1 : Math.min(1, elapsed / duration);
      const eased = p < 1 ? 1 - Math.pow(1 - p, 2.2) : 1;

      if (!reduced && now - lastNoise > 70) {
        lastNoise = now;
        for (let i = 0; i <= N; i++) noise[i] = noise[i] * 0.6 + (Math.random() - 0.5) * 0.004;
      }

      const stepReveal = Math.floor(eased * 40) / 40;
      if (stepReveal !== lastReveal) {
        lastReveal = stepReveal;
        setRevealed(stepReveal);
      }

      ctx.clearRect(0, 0, size.w, size.h);

      // grid aligned with axis ticks
      ctx.strokeStyle = "rgba(226, 236, 233, 0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const tk of TICKS) {
        const gx = Math.round(((4000 - tk) / 3600) * size.w) + 0.5;
        ctx.moveTo(gx, geo.top - 24);
        ctx.lineTo(gx, geo.bottom);
      }
      for (let k = 1; k <= 3; k++) {
        const gy = Math.round(geo.bottom - (k / 4) * geo.plotH) + 0.5;
        ctx.moveTo(0, gy);
        ctx.lineTo(size.w, gy);
      }
      ctx.stroke();

      const last = Math.max(1, Math.floor(eased * N));
      const path = new Path2D();
      for (let i = 0; i <= last; i++) {
        const x = (i / N) * size.w;
        const y = yOf(base[i] + noise[i]);
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      const lastX = (last / N) * size.w;

      // area under the curve
      const area = new Path2D(path);
      area.lineTo(lastX, geo.bottom);
      area.lineTo(0, geo.bottom);
      area.closePath();
      ctx.save();
      ctx.globalAlpha = 0.13;
      ctx.fillStyle = grad;
      ctx.fill(area);
      ctx.restore();

      // glow
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 7;
      ctx.strokeStyle = grad;
      ctx.filter = "blur(7px)";
      ctx.stroke(path);
      ctx.restore();

      // trace
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.strokeStyle = grad;
      ctx.stroke(path);

      // scan head
      if (p < 1) {
        const sg = ctx.createLinearGradient(0, geo.top - 30, 0, geo.bottom);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.5, "rgba(255,255,255,0.55)");
        sg.addColorStop(1, "rgba(255,255,255,0.1)");
        ctx.fillStyle = sg;
        ctx.fillRect(lastX - 1, geo.top - 30, 2, geo.plotH + 30);
      }

      // crosshair
      if (p >= 1 && pointer.current !== null) {
        const px = pointer.current;
        const idx = Math.round((px / size.w) * N);
        const py = yOf(base[idx] + noise[idx]);
        ctx.strokeStyle = "rgba(240, 246, 244, 0.35)";
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(Math.round(px) + 0.5, geo.top - 24);
        ctx.lineTo(Math.round(px) + 0.5, geo.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f4f8f7";
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (visible && !(reduced && p >= 1 && pointer.current === null)) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    const kick = () => {
      if (reduced) raf = requestAnimationFrame(draw);
    };
    canvas.addEventListener("pointermove", kick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener("pointermove", kick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, reduced]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    pointer.current = x;
    const fx = x / r.width;
    let best: number | null = null;
    let bestD = 0.025;
    PEAKS.forEach((pk, i) => {
      if (!pk.label) return;
      const d = Math.abs(pk.x - fx);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setHover({ x, peak: best });
  };
  const onLeave = () => {
    pointer.current = null;
    setHover(null);
  };

  return (
    <figure className="spectrum" aria-label={t.hero.chartLabel}>
      <div className="spectrum__plot" ref={wrapRef} onPointerMove={onMove} onPointerLeave={onLeave}>
        <canvas ref={canvasRef} className="spectrum__canvas" aria-hidden="true" />
        {size.w > 0 &&
          PEAKS.map((pk, i) => {
            if (!pk.label) return null;
            const y = yOf(intensity(pk.x));
            const shown = revealed >= pk.x;
            const active = hover?.peak === i;
            return (
              <div
                key={i}
                className={`peak ${pk.minor ? "peak--minor" : ""} ${shown ? "is-shown" : ""} ${active ? "is-active" : ""}`}
                style={{ left: `${pk.x * 100}%`, top: `${y}px` }}
              >
                <span className="peak__label">{pk.label[lang]}</span>
                <span className="peak__line" />
              </div>
            );
          })}
        {hover && size.w > 0 && (
          <div className="spectrum__readout" style={{ left: `${Math.min(hover.x, size.w - 120)}px` }} aria-hidden="true">
            <span>{toWavenumber(hover.x / size.w)} cm⁻¹</span>
            {hover.peak !== null && PEAKS[hover.peak].label && (
              <strong>
                {t.hero.readoutPeak}: {PEAKS[hover.peak].label![lang]}
              </strong>
            )}
          </div>
        )}
      </div>
      <div className="spectrum__axis" aria-hidden="true">
        {TICKS.map((tk) => (
          <span key={tk} style={{ left: `${((4000 - tk) / 3600) * 100}%` }}>
            {tk}
          </span>
        ))}
        <em>{t.hero.axis}</em>
      </div>
    </figure>
  );
}
