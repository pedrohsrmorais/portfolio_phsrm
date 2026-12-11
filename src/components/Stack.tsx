import { useState } from "react";
import { useLang } from "../i18n";
import { useInViewOnce } from "../hooks";
import type { GroupId } from "../content";

const ORDER: GroupId[] = ["lang", "front", "back", "data", "chem", "ai"];
const CAPACITY = [2, 8, 8, 18];

function shells(n: number) {
  const out: number[] = [];
  let left = n;
  for (const cap of CAPACITY) {
    if (left <= 0) break;
    out.push(Math.min(cap, left));
    left -= cap;
  }
  return out;
}

function Bohr({ n }: { n: number }) {
  const s = shells(n);
  return (
    <svg className="bohr" viewBox="0 0 120 120" aria-hidden="true" key={n}>
      <circle cx="60" cy="60" r="7" className="bohr__nucleus" />
      {s.map((count, i) => {
        const r = 17 + i * 11;
        return (
          <g key={i} className="bohr__shell" style={{ animationDuration: `${7 + i * 5}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
            <circle cx="60" cy="60" r={r} className="bohr__orbit" />
            {Array.from({ length: count }, (_, k) => {
              const a = (k / count) * Math.PI * 2;
              return <circle key={k} cx={60 + r * Math.cos(a)} cy={60 + r * Math.sin(a)} r="2.6" className="bohr__electron" />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function Stack() {
  const { t } = useLang();
  const s = t.stack;
  const [sel, setSel] = useState(0);
  const [ref, inView] = useInViewOnce<HTMLDivElement>("0px 0px -20% 0px");
  const el = s.elements[sel];

  let order = 0;

  return (
    <section className="section stack" id="stack">
      <div className="wrap">
        <header className="section__head">
          <h2 className="h2">{s.heading}</h2>
          <p className="section__intro">{s.intro}</p>
        </header>

        <div className={`ptable ${inView ? "is-in" : ""}`} ref={ref}>
          <div className={`ptable__key g-${el.group}`} aria-live="polite">
            <div className="ptable__key-tile">
              <span className="num">{sel + 1}</span>
              <Bohr n={sel + 1} />
              <span className="sym" key={el.sym}>
                {el.sym}
              </span>
              <span className="name">{el.name}</span>
            </div>
            <dl>
              <div>
                <dt className="sr-only">Group</dt>
                <dd className="ptable__key-group">{s.groups[el.group]}</dd>
              </div>
              <div>
                <dt>{s.usedAtLabel}</dt>
                <dd>{el.usedAt}</dd>
              </div>
            </dl>
            <p className="ptable__hint">{s.hint}</p>
          </div>

          <div className="ptable__groups">
            {ORDER.map((g) => (
              <div key={g} className={`pgroup g-${g}`}>
                <h3 className="pgroup__name">{s.groups[g]}</h3>
                <ul className="pgroup__tiles">
                  {s.elements.map((e, i) => {
                    if (e.group !== g) return null;
                    const o = order++;
                    return (
                      <li key={e.sym} style={{ ["--i" as string]: o }}>
                        <button
                          type="button"
                          className="tile"
                          aria-pressed={i === sel}
                          onClick={() => setSel(i)}
                          onMouseEnter={() => setSel(i)}
                          onFocus={() => setSel(i)}
                        >
                          <span className="num">{i + 1}</span>
                          <span className="sym">{e.sym}</span>
                          <span className="name">{e.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
