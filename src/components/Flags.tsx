export function FlagUS() {
  const stripes = Array.from({ length: 13 }, (_, i) => i);
  const stars: [number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) stars.push([1.6 + c * 2.1 + (r % 2 ? 1.05 : 0), 1.4 + r * 1.85]);
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" focusable="false">
      {stripes.map((i) => (
        <rect key={i} x="0" y={(i * 20) / 13} width="30" height={20 / 13 + 0.02} fill={i % 2 ? "#ffffff" : "#c8102e"} />
      ))}
      <rect x="0" y="0" width="13" height={(20 / 13) * 7} fill="#0a3161" />
      {stars.map(([x, y], i) => x < 12.6 && <circle key={i} cx={x} cy={y} r="0.42" fill="#ffffff" />)}
    </svg>
  );
}

export function FlagBR() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" focusable="false">
      <rect width="30" height="20" fill="#009c3b" />
      <path d="M15 2.2 L27.4 10 L15 17.8 L2.6 10 Z" fill="#ffdf00" />
      <circle cx="15" cy="10" r="4.6" fill="#002776" />
      <path d="M10.6 9 C13.4 8.2 17 8.6 19.5 10.6" stroke="#ffffff" strokeWidth="0.9" fill="none" />
    </svg>
  );
}
