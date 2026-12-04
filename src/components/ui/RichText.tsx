import { Fragment } from "react";

/** Renders content text where **this** marks emphasis (schema `RichText`). */
export function RichText({ text, strongClassName }: { text: string; strongClassName?: string }) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className={strongClassName}>
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** A headline with one cyan word (schema `Accented`). */
export function Accent({ text, accent, className }: { text: string; accent?: string | undefined; className?: string }) {
  if (!accent) return text;
  const at = text.lastIndexOf(accent);
  return (
    <>
      {text.slice(0, at)}
      <span className={className}>{accent}</span>
      {text.slice(at + accent.length)}
    </>
  );
}
