import { useLang } from "../i18n";
import { contact } from "../content";

/** Hidden on screen. Rendered only when printing, and used to generate the downloadable CV PDFs. */
export default function PrintResume() {
  const { t } = useLang();
  const r = t.resume;
  return (
    <article className="resume" aria-hidden="true">
      <header className="resume__head">
        <h1>Pedro Henrique Schwanck Ramos de Morais</h1>
        <p className="resume__role">{r.title}</p>
        <p className="resume__contact">
          <span>{contact.email}</span>
          <span>{contact.phoneDisplay}</span>
          <span>portifolio-schwanck.com.br</span>
          <span>linkedin.com/in/pedro-henrique-morais-56008b204</span>
          <span>github.com/pedrohsrmorais</span>
          <span>{t.hero.place}</span>
        </p>
      </header>

      <section>
        <h2>{r.summaryHeading}</h2>
        <p>{r.summary}</p>
      </section>

      <section>
        <h2>{r.experienceHeading}</h2>
        {t.experience.roles.map((role) => (
          <div key={role.company} className="resume__role-block">
            <div className="resume__role-head">
              <h3>
                {role.title}, {role.company}
              </h3>
              <span>
                {role.start}–{role.current ? t.experience.present : role.end}
              </span>
            </div>
            <ul>
              {role.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="resume__cols">
        <div>
          <h2>{r.educationHeading}</h2>
          <ul className="resume__plain">
            {t.about.education.map((e) => (
              <li key={e.degree}>
                {e.degree}, {e.school}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{r.skillsHeading}</h2>
          <ul className="resume__plain">
            {r.skills.map((s) => (
              <li key={s.label}>
                <strong>{s.label}:</strong> {s.items}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2>{r.projectsHeading}</h2>
        <ul className="resume__plain">
          {t.projects.projects.map((p) => (
            <li key={p.id}>
              <strong>{p.title}.</strong> {p.description}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
