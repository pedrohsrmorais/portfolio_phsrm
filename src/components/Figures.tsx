import type { Lang, Project } from "../content";

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
}

const L = {
  en: { email: "Email", agent: "AI agent", inbox: "Inbox", actions: "Actions", pure: "Extra virgin", adult: "Adulterated", ref: "Reference", pred: "Predicted", vol: "Volume", press: "Pressure", hot: "T hot", cold: "T cold", done: "Done" },
  pt: { email: "E-mail", agent: "Agente de IA", inbox: "Caixa única", actions: "Ações", pure: "Extravirgem", adult: "Adulterado", ref: "Referência", pred: "Previsto", vol: "Volume", press: "Pressão", hot: "T quente", cold: "T fria", done: "Feito" },
};

function Crm({ lang }: { lang: Lang }) {
  const l = L[lang];
  const ch = [
    { y: 70, label: "WhatsApp" },
    { y: 170, label: l.email },
    { y: 270, label: "Webchat" },
  ];
  return (
    <svg viewBox="0 0 600 340" className="fig fig--crm">
      {ch.map((c) => (
        <g key={c.label}>
          <rect x="30" y={c.y - 22} width="128" height="44" rx="22" className="fig-node" />
          <text x="94" y={c.y + 5} className="fig-label" textAnchor="middle">
            {c.label}
          </text>
          <path d={`M158 ${c.y} C 210 ${c.y}, 210 170, 252 170`} className="fig-flow" />
        </g>
      ))}
      <rect x="252" y="140" width="110" height="60" rx="6" className="fig-node fig-node--ink" />
      <text x="307" y="175" className="fig-label fig-label--inv" textAnchor="middle">
        {l.inbox}
      </text>
      <path d="M362 170 L 412 170" className="fig-flow fig-flow--accent" />
      <circle cx="452" cy="170" r="40" className="fig-node fig-node--accent" />
      <text x="452" y="175" className="fig-label fig-label--inv" textAnchor="middle">
        {l.agent}
      </text>
      {[90, 250].map((y, i) => (
        <g key={y}>
          <path d={`M480 ${i ? 198 : 142} L 520 ${y}`} className="fig-flow fig-flow--accent" />
          <rect x="520" y={y - 16} width="62" height="32" rx="4" className="fig-node" />
          <text x="551" y={y + 5} className="fig-label fig-label--sm" textAnchor="middle">
            {i ? "API" : l.actions}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Olive({ lang }: { lang: Lang }) {
  const l = L[lang];
  const r = rng(7);
  const ptsA = Array.from({ length: 26 }, () => [-1.3 + gauss(r) * 0.45, 0.45 + gauss(r) * 0.4]);
  const ptsB = Array.from({ length: 26 }, () => [1.2 + gauss(r) * 0.5, -0.35 + gauss(r) * 0.45]);
  const X = (v: number) => 300 + v * 95;
  const Y = (v: number) => 170 - v * 95;
  return (
    <svg viewBox="0 0 600 340" className="fig fig--olive">
      <line x1="40" y1="170" x2="560" y2="170" className="fig-axis" />
      <line x1="300" y1="20" x2="300" y2="320" className="fig-axis" />
      <text x="556" y="160" className="fig-label fig-label--sm" textAnchor="end">
        PC1
      </text>
      <text x="310" y="34" className="fig-label fig-label--sm">
        PC2
      </text>
      <ellipse cx={X(-1.3)} cy={Y(0.45)} rx="100" ry="78" className="fig-ellipse fig-ellipse--olive" transform={`rotate(-12 ${X(-1.3)} ${Y(0.45)})`} />
      <ellipse cx={X(1.2)} cy={Y(-0.35)} rx="110" ry="86" className="fig-ellipse fig-ellipse--accent" transform={`rotate(14 ${X(1.2)} ${Y(-0.35)})`} />
      {ptsA.map(([x, y], i) => (
        <circle key={`a${i}`} cx={X(x)} cy={Y(y)} r="4.5" className="fig-dot fig-dot--olive" />
      ))}
      {ptsB.map(([x, y], i) => (
        <circle key={`b${i}`} cx={X(x)} cy={Y(y)} r="4.5" className="fig-dot fig-dot--accent" />
      ))}
      <g transform="translate(46 290)">
        <circle cx="0" cy="0" r="5" className="fig-dot fig-dot--olive" />
        <text x="12" y="5" className="fig-label fig-label--sm">
          {l.pure}
        </text>
        <circle cx="130" cy="0" r="5" className="fig-dot fig-dot--accent" />
        <text x="142" y="5" className="fig-label fig-label--sm">
          {l.adult}
        </text>
      </g>
    </svg>
  );
}

function Spectro({ lang }: { lang: Lang }) {
  const l = L[lang];
  const curve = (k: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = i / 120;
      const y =
        0.08 +
        (0.5 + k * 0.12) * Math.exp(-((x - 0.3) ** 2) / 0.004) +
        (0.32 + k * 0.06) * Math.exp(-((x - 0.55) ** 2) / 0.006) +
        (0.22 - k * 0.04) * Math.exp(-((x - 0.78) ** 2) / 0.002);
      pts.push(`${(30 + x * 330).toFixed(1)},${(300 - y * 240).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const r = rng(3);
  const sc = Array.from({ length: 22 }, () => {
    const v = r();
    return [v, v + gauss(r) * 0.05];
  });
  return (
    <svg viewBox="0 0 600 340" className="fig fig--spectro">
      <line x1="30" y1="300" x2="360" y2="300" className="fig-axis" />
      {[0, 1, 2].map((k) => (
        <polyline key={k} points={curve(k)} className={`fig-line fig-line--s${k}`} />
      ))}
      <rect x="392" y="40" width="180" height="180" rx="4" className="fig-panel" />
      <line x1="408" y1="204" x2="556" y2="56" className="fig-axis fig-axis--dash" />
      {sc.map(([a, b], i) => (
        <circle key={i} cx={408 + a * 148} cy={204 - Math.max(0, Math.min(1, b)) * 148} r="3.5" className="fig-dot fig-dot--accent" />
      ))}
      <text x="482" y="246" className="fig-label fig-label--sm" textAnchor="middle">
        {l.ref}
      </text>
      <text x="380" y="130" className="fig-label fig-label--sm" textAnchor="middle" transform="rotate(-90 380 130)">
        {l.pred}
      </text>
    </svg>
  );
}

function Thermo({ lang }: { lang: Lang }) {
  const l = L[lang];
  const g = 1.67;
  const Th = 0.3;
  const Tc = 0.2;
  const V1 = 0.25;
  const V2 = 0.45;
  const f = Math.pow(Th / Tc, 1 / (g - 1));
  const V3 = V2 * f;
  const V4 = V1 * f;
  const X = (v: number) => 70 + ((v - 0.18) / 0.72) * 480;
  const Y = (p: number) => 300 - (p / 1.3) * 260;
  const seg = (fn: (v: number) => number, v0: number, v1: number) =>
    Array.from({ length: 41 }, (_, i) => {
      const v = v0 + ((v1 - v0) * i) / 40;
      return `${X(v).toFixed(1)},${Y(fn(v)).toFixed(1)}`;
    });
  const isoT = (T: number) => (v: number) => T / v;
  const adK = (K: number) => (v: number) => K / Math.pow(v, g);
  const K1 = Th * Math.pow(V2, g - 1);
  const K2 = Th * Math.pow(V1, g - 1);
  const cycle = `M${[...seg(isoT(Th), V1, V2), ...seg(adK(K1), V2, V3), ...seg(isoT(Tc), V3, V4), ...seg(adK(K2), V4, V1)].join(" L")} Z`;
  const corners: [number, number][] = [
    [V1, Th / V1],
    [V2, Th / V2],
    [V3, Tc / V3],
    [V4, Tc / V4],
  ];
  return (
    <svg viewBox="0 0 600 340" className="fig fig--thermo">
      <line x1="60" y1="300" x2="570" y2="300" className="fig-axis" />
      <line x1="60" y1="24" x2="60" y2="300" className="fig-axis" />
      <text x="566" y="322" className="fig-label fig-label--sm" textAnchor="end">
        {l.vol}
      </text>
      <text x="48" y="30" className="fig-label fig-label--sm" textAnchor="end" transform="rotate(-90 48 30)">
        {l.press}
      </text>
      <polyline points={seg(isoT(Th), 0.22, 0.9).join(" ")} className="fig-line fig-line--faint" />
      <polyline points={seg(isoT(Tc), 0.18, 0.9).join(" ")} className="fig-line fig-line--faint" />
      <path d={cycle} className="fig-area" />
      <path d={cycle} className="fig-line fig-line--accent" />
      {corners.map(([v, p], i) => (
        <g key={i}>
          <circle cx={X(v)} cy={Y(p)} r="4" className="fig-dot fig-dot--ink" />
          <text x={X(v) + (i === 0 ? -14 : 10)} y={Y(p) - 8} className="fig-label fig-label--sm">
            {i + 1}
          </text>
        </g>
      ))}
      <text x={X(0.86)} y={Y(Th / 0.86) - 10} className="fig-label fig-label--sm" textAnchor="end">
        {l.hot}
      </text>
      <text x={X(0.9)} y={Y(Tc / 0.9) + 22} className="fig-label fig-label--sm" textAnchor="end">
        {l.cold}
      </text>
    </svg>
  );
}

function Dashboard() {
  const bars = [0.42, 0.58, 0.5, 0.71, 0.64, 0.83, 0.77, 0.92];
  const line = [0.3, 0.36, 0.33, 0.48, 0.52, 0.5, 0.66, 0.74];
  return (
    <svg viewBox="0 0 600 340" className="fig fig--dash">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={30 + i * 184} y="24" width="168" height="70" rx="4" className="fig-panel" />
          <rect x={46 + i * 184} y="44" width="60" height="8" rx="2" className="fig-bar fig-bar--faint" />
          <rect x={46 + i * 184} y="62" width={i === 1 ? 110 : 84} height="16" rx="2" className={i === 1 ? "fig-bar fig-bar--accent" : "fig-bar"} />
        </g>
      ))}
      <rect x="30" y="114" width="352" height="200" rx="4" className="fig-panel" />
      {bars.map((b, i) => (
        <rect key={i} x={54 + i * 40} y={296 - b * 150} width="24" height={b * 150} className={i === bars.length - 1 ? "fig-bar fig-bar--accent" : "fig-bar"} />
      ))}
      <rect x="398" y="114" width="172" height="200" rx="4" className="fig-panel" />
      <polyline points={line.map((v, i) => `${414 + i * 20},${292 - v * 150}`).join(" ")} className="fig-line fig-line--accent" />
      {line.map((v, i) => (
        <circle key={i} cx={414 + i * 20} cy={292 - v * 150} r="3" className="fig-dot fig-dot--ink" />
      ))}
    </svg>
  );
}

function Productivity({ lang }: { lang: Lang }) {
  const r = rng(11);
  const cells = Array.from({ length: 7 * 14 }, () => r());
  return (
    <svg viewBox="0 0 600 340" className="fig fig--prod">
      {cells.map((v, i) => {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const lvl = v > 0.82 ? 4 : v > 0.6 ? 3 : v > 0.38 ? 2 : v > 0.18 ? 1 : 0;
        return <rect key={i} x={30 + col * 24} y={40 + row * 24} width="19" height="19" rx="3" className={`fig-cell fig-cell--${lvl}`} />;
      })}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(390 ${60 + i * 62})`}>
          <rect x="0" y="0" width="180" height="44" rx="4" className="fig-panel" />
          <rect x="14" y="13" width="18" height="18" rx="4" className={i < 2 ? "fig-check fig-check--on" : "fig-check"} />
          {i < 2 && <path d="M18 22 l4 4 l7 -9" className="fig-tick" />}
          <rect x="44" y="18" width={i === 1 ? 90 : 110} height="8" rx="2" className={i < 2 ? "fig-bar fig-bar--faint" : "fig-bar"} />
        </g>
      ))}
      <text x="390" y="270" className="fig-label fig-label--sm">
        2/3 {L[lang].done.toLowerCase()}
      </text>
    </svg>
  );
}

export default function Figure({ id, lang }: { id: Project["id"]; lang: Lang }) {
  switch (id) {
    case "crm":
      return <Crm lang={lang} />;
    case "olive":
      return <Olive lang={lang} />;
    case "spectro":
      return <Spectro lang={lang} />;
    case "thermo":
      return <Thermo lang={lang} />;
    case "dashboard":
      return <Dashboard />;
    case "productivity":
      return <Productivity lang={lang} />;
  }
}
