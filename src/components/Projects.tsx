import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n";
import { MOLECULES } from "../molecules";
import { useInViewOnce, useMediaQuery } from "../hooks";
import type { Element as El, Project } from "../content";
import MoleculeCanvas from "./MoleculeCanvas";

function Formula({ project, elements }: { project: Project; elements: El[] }) {
  return (
    <span className="formula" aria-label={MOLECULES[project.id].atoms.map((a) => a.sym).join(" ")}>
      {MOLECULES[project.id].atoms.map((a) => {
        const el = elements.find((e) => e.sym === a.sym);
        return (
          <span key={a.sym} className={`formula__el g-${el?.group ?? "lang"}`}>
            {a.sym}
          </span>
        );
      })}
    </span>
  );
}

function ElementChips({ project, elements, label }: { project: Project; elements: El[]; label: string }) {
  return (
    <div className="chips">
      <p className="chips__label">{label}</p>
      <ul>
        {MOLECULES[project.id].atoms.map((a, k) => {
          const el = elements.find((e) => e.sym === a.sym);
          return (
            <li key={a.sym} className={`chip g-${el?.group ?? "lang"}`} style={{ ["--i" as string]: k }}>
              <span className="chip__sym">{a.sym}</span>
              <span className="chip__name">{el?.name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MobileCompound({ project, index, total }: { project: Project; index: number; total: number }) {
  const { t } = useLang();
  const p = t.projects;
  const elements = t.stack.elements;
  const [ref, inView] = useInViewOnce<HTMLDivElement>("0px 0px -25% 0px");
  return (
    <article className="step step--mobile is-active">
      <div className="step__stage" ref={ref}>
        <MoleculeCanvas id={project.id} molecule={MOLECULES[project.id]} elements={elements} play={inView} compact />
      </div>
      <p className="step__label">
        {p.compound} {index + 1} {p.of} {total}
        <span>{project.kind}</span>
      </p>
      <h3 className="step__title">{project.title}</h3>
      <Formula project={project} elements={elements} />
      <p className="step__desc">{project.description}</p>
      <ElementChips project={project} elements={elements} label={p.elementsLabel} />
    </article>
  );
}

export default function Projects() {
  const { t } = useLang();
  const p = t.projects;
  const elements = t.stack.elements;
  const wide = useMediaQuery("(min-width: 961px)");
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const [stageRef, stageIn] = useInViewOnce<HTMLDivElement>("0px 0px -20% 0px");

  useEffect(() => {
    if (!wide) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [wide]);

  const goTo = (i: number) => stepRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
  const cur = p.projects[active];
  const total = p.projects.length;

  return (
    <section className="section projects" id="projects">
      <div className="wrap">
        <header className="section__head">
          <h2 className="h2">{p.heading}</h2>
          <p className="section__intro">{p.intro}</p>
        </header>

        {wide ? (
          <div className="lab">
            <div className="lab__stage" ref={stageRef}>
              <div className="lab__top">
                <p className="lab__count">
                  {p.compound} <strong>{active + 1}</strong> {p.of} {total}
                </p>
                <div className="lab__pips" role="tablist" aria-label={p.heading}>
                  {p.projects.map((proj, i) => (
                    <button
                      key={proj.id}
                      type="button"
                      role="tab"
                      aria-selected={i === active}
                      aria-label={proj.title}
                      className="lab__pip"
                      onClick={() => goTo(i)}
                    />
                  ))}
                </div>
              </div>
              <div className="lab__flask">
                <MoleculeCanvas id={cur.id} molecule={MOLECULES[cur.id]} elements={elements} play={stageIn} />
                <p className={`lab__hint ${active === total - 1 ? "is-last" : ""}`} aria-hidden="true">
                  {active < total - 1 ? `${p.dragHint} ${p.scrollHint}` : p.dragHint}
                </p>
              </div>
              <div className="lab__bottom">
                <p className="lab__name" key={cur.id}>
                  {cur.title}
                </p>
                <Formula project={cur} elements={elements} />
              </div>
            </div>

            <div className="lab__steps">
              {p.projects.map((proj, i) => (
                <article
                  key={proj.id}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  data-i={i}
                  className={`step ${i === active ? "is-active" : ""}`}
                >
                  <p className="step__label">
                    {p.compound} {i + 1}
                    <span>{proj.kind}</span>
                  </p>
                  <h3 className="step__title">{proj.title}</h3>
                  <p className="step__desc">{proj.description}</p>
                  <ElementChips project={proj} elements={elements} label={p.elementsLabel} />
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="lab lab--mobile">
            {p.projects.map((proj, i) => (
              <MobileCompound key={proj.id} project={proj} index={i} total={total} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
