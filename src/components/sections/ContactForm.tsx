"use client";

import { useState } from "react";
import { cx } from "@/components/ui/cx.ts";
import ui from "@/components/ui/ui.module.css";
import s from "./contact.module.css";

type Field = { label: string; placeholder: string };
type Props = {
  label: string;
  legend: string;
  optional: string;
  requiredNote: string;
  intents: { value: string; label: string; placeholder: string }[];
  name: Field;
  email: Field;
  message: Field;
  defaultPlaceholder: string;
  submit: string;
  error: string;
  privacy: { label: string; href: string };
};

/**
 * The contact form's markup and fields. Sending (the /api/contact handler, sending and success
 * states) arrives in M3. Until then a submit keeps the message in place and shows the error line,
 * which points to email, so nothing typed is ever lost.
 */
export function ContactForm(f: Props) {
  const [intent, setIntent] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const placeholder =
    f.intents.find((i) => i.value === intent)?.placeholder ??
    f.defaultPlaceholder;

  return (
    <form
      className={cx(ui.card, s.form)}
      aria-label={f.label}
      aria-describedby="contact-required"
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        setFailed(true);
      }}
    >
      <p id="contact-required" className={s.note}>
        {f.requiredNote}
      </p>
      <fieldset className={s.fieldset}>
        <legend className={s.legend}>
          {f.legend}
          <span className={s.optional}>{f.optional}</span>
        </legend>
        <div className={s.intents}>
          {f.intents.map((i) => (
            <label key={i.value} className={s.intent}>
              <input
                type="radio"
                name="intent"
                value={i.value}
                checked={intent === i.value}
                onChange={() => setIntent(i.value)}
              />
              {i.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className={s.field}>
        <label htmlFor="f-name">{f.name.label}</label>
        <input
          id="f-name"
          name="name"
          className={s.input}
          type="text"
          autoComplete="name"
          placeholder={f.name.placeholder}
          required
        />
      </div>
      <div className={s.field}>
        <label htmlFor="f-email">{f.email.label}</label>
        <input
          id="f-email"
          name="email"
          className={s.input}
          type="email"
          autoComplete="email"
          placeholder={f.email.placeholder}
          required
        />
      </div>
      <div className={s.field}>
        <label htmlFor="f-message">{f.message.label}</label>
        <textarea
          id="f-message"
          name="message"
          className={s.input}
          rows={5}
          placeholder={placeholder}
          required
        />
      </div>
      <button type="submit" className={cx(ui.btn, ui.primary, s.submit)}>
        {f.submit}
      </button>
      <p role="alert" className={s.error}>
        {failed ? f.error : null}
      </p>
      <p className={s.privacy}>
        <a href={f.privacy.href}>{f.privacy.label}</a>
      </p>
    </form>
  );
}
