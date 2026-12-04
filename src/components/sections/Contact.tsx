import { contact } from "@/content/home.ts";
import { isPlaceholder } from "@/content/placeholder.ts";
import { Accent } from "@/components/ui/RichText.tsx";
import { cx, Kicker, MediaFrame, ui } from "@/components/ui/primitives.tsx";
import { ContactForm } from "./ContactForm.tsx";
import s from "./contact.module.css";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("");

export function Contact() {
  const { header, body, person, links, form } = contact;
  return (
    <section id={header.id} className={cx("wrap", ui.section, s.contact)} aria-labelledby="contact-title">
      <div className={s.inner}>
        <div className={s.side}>
          <Kicker>{header.kicker}</Kicker>
          <h2 id="contact-title" className={ui.h2}>
            <Accent text={header.title.text} accent={header.title.accent} className={ui.accent} />
          </h2>
          <p className={s.body}>{body}</p>
          <div className={s.person}>
            <div className={s.monogram} aria-hidden={person.portrait.kind === "placeholder"}>
              {person.portrait.kind === "image" ? <MediaFrame media={person.portrait} sizes="64px" /> : initials(person.name)}
            </div>
            <div>
              <p className={s.name}>{person.name}</p>
              <p className={s.where}>{person.location}</p>
            </div>
          </div>
          <ul className={s.links}>
            {links.map((l) =>
              isPlaceholder(l.href) ? (
                <li key={l.label} className={cx(s.row, s.pending)}>
                  <span>{l.label}</span>
                  <span className={cx(ui.chip, ui.todo)}>{l.href}</span>
                </li>
              ) : (
                <li key={l.label}>
                  <a href={l.href} className={s.row}>
                    <span>{l.label}</span>
                    <span className={s.hint}>{l.hint}</span>
                  </a>
                </li>
              ),
            )}
          </ul>
        </div>
        <ContactForm
          label={form.label}
          legend={form.legend}
          optional={form.optional}
          requiredNote={form.requiredNote}
          intents={form.intents}
          name={form.name}
          email={form.email}
          message={form.message}
          defaultPlaceholder={form.defaultPlaceholder}
          submit={form.submit}
          sending={form.sending}
          success={form.success}
          error={form.error}
          fieldErrors={form.fieldErrors}
          honeypot={form.honeypot}
          privacy={form.privacy}
        />
      </div>
    </section>
  );
}
