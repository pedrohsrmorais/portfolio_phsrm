import { useLang } from "../i18n";
import { FlagBR, FlagUS } from "./Flags";

export default function LangToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang" role="group" aria-label={t.nav.language}>
      <button type="button" className="lang__btn" aria-pressed={lang === "en"} onClick={() => setLang("en")} title="English">
        <span className="lang__flag">
          <FlagUS />
        </span>
        <span className="lang__code">EN</span>
      </button>
      <button type="button" className="lang__btn" aria-pressed={lang === "pt"} onClick={() => setLang("pt")} title="Português">
        <span className="lang__flag">
          <FlagBR />
        </span>
        <span className="lang__code">PT</span>
      </button>
    </div>
  );
}
