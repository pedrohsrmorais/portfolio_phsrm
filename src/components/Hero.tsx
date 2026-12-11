import { useEffect, useState } from "react";
import { useLang } from "../i18n";
import Spectrum from "./Spectrum";

function useLocalTime(lang: "en" | "pt") {
  const fmt = () =>
    new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    setTime(fmt());
    const id = window.setInterval(() => setTime(fmt()), 20_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return time;
}

export default function Hero() {
  const { t, lang } = useLang();
  const time = useLocalTime(lang);

  return (
    <section className="hero" id="top" data-surface="dark">
      <div className="hero__inner">
        <h1 className="hero__name">
          <span>{t.hero.first}</span>
          <span>{t.hero.last}</span>
        </h1>

        <p className="hero__lead">{t.hero.lead}</p>

        <div className="hero__row">
          <div className="hero__ctas">
            <a className="btn btn--solid" href="#projects">
              {t.hero.ctaPrimary}
            </a>
            <a className="btn btn--ghost" href="#contact">
              {t.hero.ctaSecondary}
            </a>
          </div>
          <dl className="hero__meta">
            <div>
              <dt className="sr-only">Now</dt>
              <dd>
                <span className="live-dot" aria-hidden="true" />
                {t.hero.current}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Location</dt>
              <dd>
                {t.hero.place}, <time>{time}</time>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <Spectrum />
    </section>
  );
}
