import { useLang } from "../i18n";
import Figure from "./Figures";

const SPANS = ["wide", "narrow", "narrow", "wide", "half", "half"] as const;

export default function Projects() {
  const { t, lang } = useLang();
  const p = t.projects;
  return (
    <section className="section projects" id="projects">
      <div className="wrap">
        <header className="section__head">
          <h2 className="h2">{p.heading}</h2>
          <p className="section__intro">{p.intro}</p>
        </header>
        <div className="projects__grid">
          {p.projects.map((proj, i) => (
            <article key={proj.id} className={`project project--${SPANS[i]}`}>
              <div className="project__figure">
                <Figure id={proj.id} lang={lang} />
              </div>
              <div className="project__caption">
                <p className="project__fig">
                  {p.figure} {i + 1}
                  <span>{proj.kind}</span>
                </p>
                <h3 className="project__title">{proj.title}</h3>
                <p className="project__desc">{proj.description}</p>
                <p className="project__tech">{proj.tech.join(", ")}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
