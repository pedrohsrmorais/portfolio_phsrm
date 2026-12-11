import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n";
import LangToggle from "./LangToggle";

export const cvHref = (lang: "en" | "pt") => (lang === "pt" ? "/cv/Pedro-Schwanck-Curriculo.pdf" : "/cv/Pedro-Schwanck-CV.pdf");

export default function Nav() {
  const { t, lang } = useLang();
  const [onDark, setOnDark] = useState(true);
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      barRef.current?.style.setProperty("transform", `scaleX(${p.toFixed(4)})`);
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

  useEffect(() => {
    const darkSections = () => Array.from(document.querySelectorAll<HTMLElement>("[data-surface='dark']"));
    const update = () => {
      const probe = 32;
      const hit = darkSections().some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= probe && r.bottom >= probe;
      });
      setOnDark(hit);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    ["#about", t.nav.about],
    ["#stack", t.nav.stack],
    ["#projects", t.nav.projects],
    ["#experience", t.nav.experience],
    ["#contact", t.nav.contact],
  ] as const;

  return (
    <header className={`nav ${onDark ? "nav--dark" : "nav--paper"} ${open ? "nav--open" : ""}`}>
      <div className="nav__inner">
        <a className="nav__brand" href="#top" onClick={() => setOpen(false)} aria-label="Pedro Schwanck">
          <svg viewBox="0 0 40 20" aria-hidden="true">
            <path d="M1 17 C5 17 6 16 8 9 C9.5 4 11 4 12.5 11 C14 17 16 17 18 13 C20 9 21 2 23 2 C25 2 25.5 14 28 15.5 C30 17 32 13 33.5 11 C35 9 36 17 39 17" />
          </svg>
          <span>Pedro Schwanck</span>
        </a>

        <nav className="nav__links" aria-label="Main">
          {links.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <LangToggle />
          <a className="nav__cv" href={cvHref(lang)} download>
            {t.nav.cv}
          </a>
          <button type="button" className="nav__menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            {open ? t.nav.close : t.nav.menu}
          </button>
        </div>
      </div>

      <div className="nav__progress" ref={barRef} aria-hidden="true" />

      <div id="mobile-menu" className="nav__sheet" hidden={!open}>
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a className="nav__sheet-cv" href={cvHref(lang)} download onClick={() => setOpen(false)}>
          {t.nav.cv}
        </a>
      </div>
    </header>
  );
}
