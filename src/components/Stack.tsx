import { useState } from "react";
import { useLang } from "../i18n";
import type { GroupId } from "../content";

const ORDER: GroupId[] = ["lang", "front", "back", "data", "chem", "ai"];

export default function Stack() {
  const { t } = useLang();
  const s = t.stack;
  const [sel, setSel] = useState(0);
  const el = s.elements[sel];

  return (
    <section className="section stack" id="stack">
      <div className="wrap">
        <header className="section__head">
          <h2 className="h2">{s.heading}</h2>
          <p className="section__intro">{s.intro}</p>
        </header>

        <div className="ptable">
          <div className={`ptable__key g-${el.group}`} aria-live="polite">
            <div className="ptable__key-tile">
              <span className="num">{sel + 1}</span>
              <span className="sym">{el.sym}</span>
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
                  {s.elements.map((e, i) =>
                    e.group === g ? (
                      <li key={e.sym}>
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
                    ) : null,
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
