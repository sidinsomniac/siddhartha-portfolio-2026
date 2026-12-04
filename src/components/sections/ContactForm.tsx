"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/cx.ts";
import { Icon } from "@/components/ui/Icon.tsx";
import ui from "@/components/ui/ui.module.css";
import s from "./contact.module.css";

type Field = { label: string; placeholder: string };
type FieldName = "name" | "email" | "message";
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
  sending: string;
  success: string;
  error: string;
  fieldErrors: Record<FieldName, string>;
  honeypot: string;
  privacy: { label: string; href: string };
};

type Status = "idle" | "sending" | "sent" | "failed";

// The same rules /api/contact applies (worker/contact.ts), so most mistakes are caught here.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS: Record<FieldName, number> = { name: 100, email: 254, message: 5000 };
const FIELDS: FieldName[] = ["name", "email", "message"];

function check(values: Record<FieldName, string>): FieldName[] {
  return FIELDS.filter((f) => {
    const v = values[f].trim();
    if (!v || v.length > LIMITS[f]) return true;
    return f === "email" && !EMAIL.test(v);
  });
}

/**
 * The contact form. It posts JSON to /api/contact. A bad field gets its own message and focus; a
 * failed send keeps everything typed and points to email; a sent message swaps the form for a
 * thank-you that names the sender.
 */
export function ContactForm(f: Props) {
  const [intent, setIntent] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [invalid, setInvalid] = useState<FieldName[]>([]);
  const [sentTo, setSentTo] = useState("");
  const startedAt = useRef(0);
  const thanks = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status === "sent") thanks.current?.focus();
  }, [status]);

  const placeholder = f.intents.find((i) => i.value === intent)?.placeholder ?? f.defaultPlaceholder;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(FIELDS.map((k) => [k, String(data.get(k) ?? "")])) as Record<FieldName, string>;

    const bad = check(values);
    setInvalid(bad);
    if (bad.length) {
      setStatus("idle");
      form.querySelector<HTMLElement>(`[name="${bad[0]}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          intent,
          website: String(data.get("website") ?? ""),
          elapsed: Date.now() - startedAt.current,
        }),
      });
      if (res.ok) {
        setSentTo(values.name.trim());
        setStatus("sent");
        return;
      }
      if (res.status === 400) {
        const body = (await res.json().catch(() => ({}))) as { fields?: FieldName[] };
        const fields = (body.fields ?? []).filter((x) => FIELDS.includes(x));
        if (fields.length) {
          setInvalid(fields);
          setStatus("idle");
          form.querySelector<HTMLElement>(`[name="${fields[0]}"]`)?.focus();
          return;
        }
      }
      setStatus("failed");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div className={cx(ui.card, s.form, s.sent)}>
        <span className={cx(ui.well, s.sentWell)}>
          <Icon name="check" size={22} />
        </span>
        <p ref={thanks} tabIndex={-1} role="status" className={s.sentText}>
          {f.success.replace("{name}", sentTo)}
        </p>
      </div>
    );
  }

  const fieldProps = (name: FieldName) => {
    const bad = invalid.includes(name);
    return {
      id: `f-${name}`,
      name,
      className: s.input,
      placeholder: name === "message" ? placeholder : f[name].placeholder,
      maxLength: LIMITS[name],
      required: true,
      "aria-invalid": bad || undefined,
      "aria-describedby": bad ? `f-${name}-error` : undefined,
      onInput: () => {
        if (bad) setInvalid((prev) => prev.filter((x) => x !== name));
      },
    };
  };
  const fieldError = (name: FieldName) =>
    invalid.includes(name) ? (
      <p id={`f-${name}-error`} className={s.fieldError}>
        {f.fieldErrors[name]}
      </p>
    ) : null;

  return (
    <form
      className={cx(ui.card, s.form)}
      aria-label={f.label}
      aria-describedby="contact-required"
      method="post"
      action="/api/contact"
      noValidate
      onSubmit={onSubmit}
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
        <input {...fieldProps("name")} type="text" autoComplete="name" />
        {fieldError("name")}
      </div>
      <div className={s.field}>
        <label htmlFor="f-email">{f.email.label}</label>
        <input {...fieldProps("email")} type="email" autoComplete="email" />
        {fieldError("email")}
      </div>
      <div className={s.field}>
        <label htmlFor="f-message">{f.message.label}</label>
        <textarea {...fieldProps("message")} rows={5} />
        {fieldError("message")}
      </div>
      {/* Honeypot: hidden from people and assistive tech; a bot that fills it is quietly ignored */}
      <div className={s.honeypot} aria-hidden="true">
        <label htmlFor="f-website">{f.honeypot}</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        className={cx(ui.btn, ui.primary, s.submit)}
        aria-disabled={status === "sending" || undefined}
      >
        {status === "sending" ? f.sending : f.submit}
      </button>
      <p role="alert" className={s.error}>
        {status === "failed" ? f.error : null}
      </p>
      <p className={s.privacy}>
        <a href={f.privacy.href}>{f.privacy.label}</a>
      </p>
    </form>
  );
}
