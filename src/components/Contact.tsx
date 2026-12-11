import { useRef, useState, type FormEvent } from "react";
import { useLang } from "../i18n";
import { contact } from "../content";

// EmailJS IDs from the previous version of the site (public by design)
const EMAILJS = { service: "service_x4cotwi", template: "template_fayr4hs", publicKey: "kSHjNQJtCYQWyrugh" };

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const { t } = useLang();
  const c = t.contactSection;
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formRef.current || status === "sending") return;
    setStatus("sending");
    try {
      const emailjs = await import("@emailjs/browser");
      await emailjs.sendForm(EMAILJS.service, EMAILJS.template, formRef.current, { publicKey: EMAILJS.publicKey });
      setStatus("sent");
      formRef.current.reset();
    } catch {
      setStatus("error");
    }
  };

  const channels = [
    { label: c.channels.whatsapp, value: contact.phoneDisplay, href: contact.whatsapp },
    { label: c.channels.linkedin, value: "pedro-henrique-morais", href: contact.linkedin },
    { label: c.channels.github, value: "pedrohsrmorais", href: contact.github },
  ];

  return (
    <section className="contact" id="contact" data-surface="dark">
      <div className="wrap contact__grid">
        <div className="contact__intro">
          <h2 className="contact__heading">{c.heading}</h2>
          <p className="contact__lead">{c.lead}</p>

          <div className="contact__email">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <button type="button" className="btn btn--ghost btn--sm" onClick={copyEmail}>
              {copied ? c.copied : c.copy}
            </button>
          </div>

          <ul className="channels">
            {channels.map((ch) => (
              <li key={ch.label}>
                <a href={ch.href} target="_blank" rel="noopener noreferrer">
                  <span className="channels__label">{ch.label}</span>
                  <span className="channels__value">{ch.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form ref={formRef} className="form" onSubmit={onSubmit}>
          <h3 className="form__heading">{c.form.heading}</h3>
          <div className="form__row">
            <label>
              <span>{c.form.name}</span>
              <input name="user_name" type="text" required autoComplete="name" />
            </label>
            <label>
              <span>{c.form.email}</span>
              <input name="user_email" type="email" required autoComplete="email" />
            </label>
          </div>
          <label>
            <span>{c.form.interest}</span>
            <select name="user_interest" defaultValue={c.form.interestOptions[0]}>
              {c.form.interestOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{c.form.message}</span>
            <textarea name="message" rows={5} required placeholder={c.form.messagePlaceholder} />
          </label>
          <div className="form__foot">
            <button type="submit" className="btn btn--solid" disabled={status === "sending"}>
              {status === "sending" ? c.form.sending : c.form.send}
            </button>
            <p className={`form__status form__status--${status}`} role="status">
              {status === "sent" ? c.form.sent : status === "error" ? c.form.error : ""}
            </p>
          </div>
        </form>
      </div>

      <footer className="wrap footer">
        <p>© 2026 Pedro Schwanck</p>
        <p>{c.footer}</p>
      </footer>
    </section>
  );
}
