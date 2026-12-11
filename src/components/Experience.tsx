import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n";

export default function Experience() {
  const { t } = useLang();
  const x = t.experience;
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = list.getBoundingClientRect();
      const probe = window.innerHeight * 0.55;
      const p = Math.min(1, Math.max(0, (probe - r.top) / r.height));
      list.style.setProperty("--p", p.toFixed(4));
      list.querySelectorAll<HTMLElement>(".role").forEach((li) => {
        li.classList.toggle("is-passed", li.getBoundingClientRect().top + 36 < probe);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section className="section experience" id="experience">
      <div className="wrap">
        <header className="section__head">
          <h2 className="h2">{x.heading}</h2>
          <p className="section__intro">{x.intro}</p>
        </header>

        <ol className="roles" ref={listRef}>
          <li className="roles__rail" aria-hidden="true" />
          {x.roles.map((r, i) => {
            const isOpen = open.has(i);
            const id = `role-${i}`;
            return (
              <li key={r.company} className={`role ${r.current ? "role--current" : ""} ${isOpen ? "is-open" : ""}`}>
                <div className="role__years">
                  <span>{r.start}</span>
                  <span className="role__dash" aria-hidden="true" />
                  <span>{r.current ? x.present : r.end}</span>
                </div>
                <div className="role__main">
                  <h3 className="role__title">
                    {r.title}
                    <span className="role__company">{r.company}</span>
                  </h3>
                  <p className="role__summary">{r.summary}</p>
                  <div className="role__details" id={id} hidden={!isOpen}>
                    <ul>
                      {r.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    <p className="role__tech">
                      <span>{x.techLabel}</span> {r.tech.join(", ")}
                    </p>
                  </div>
                </div>
                <button type="button" className="role__toggle" aria-expanded={isOpen} aria-controls={id} onClick={() => toggle(i)}>
                  <span className="role__toggle-text">{isOpen ? x.showLess : x.showMore}</span>
                  <span className="role__toggle-icon" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
