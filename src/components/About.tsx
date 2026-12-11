import { useLang } from "../i18n";

export default function About() {
  const { t } = useLang();
  const a = t.about;
  return (
    <section className="section about" id="about">
      <div className="wrap about__grid">
        <h2 className="h2 about__heading">{a.heading}</h2>
        <div className="about__body">
          {a.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? "about__first" : undefined}>
              {p}
            </p>
          ))}
        </div>
        <aside className="about__aside">
          <dl className="facts">
            {a.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="h3">{a.educationHeading}</h3>
          <ul className="edu">
            {a.education.map((e) => (
              <li key={e.degree}>
                <span className="edu__degree">{e.degree}</span>
                <span className="edu__school">{e.school}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
