import Image from "next/image";
import type { ReactNode } from "react";
import type { z } from "zod";
import { isPlaceholder, PLACEHOLDER_PATTERN } from "@/content/placeholder.ts";
import type { Media as MediaSchema, SectionHeader as SectionHeaderSchema } from "@/content/schema.ts";
import { Icon, type IconName } from "./Icon.tsx";
import { cx } from "./cx.ts";
import { Accent } from "./RichText.tsx";
import s from "./ui.module.css";

type Media = z.output<typeof MediaSchema>;
type SectionHeader = z.output<typeof SectionHeaderSchema>;


/** A link styled as a button. Pending [placeholder] hrefs render as plain text, never as dead links. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  size,
  icon,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  size?: "small";
  icon?: IconName;
  className?: string;
}) {
  const cls = cx(s.btn, s[variant], size === "small" && s.small, className);
  return (
    <a href={href} className={cls}>
      {children}
      {icon && <Icon name={icon} size={16} />}
    </a>
  );
}

/** Cyan text link with a trailing icon. A [placeholder] href renders as a dashed to-do chip. */
export function TextLink({ href, children, icon = "arrowRight" }: { href: string; children: ReactNode; icon?: IconName }) {
  if (isPlaceholder(href)) return <span className={cx(s.chip, s.todo)}>{href}</span>;
  return (
    <a href={href} className={s.link}>
      {children}
      <Icon name={icon} size={16} />
    </a>
  );
}

export function Chips({ items, label }: { items: string[]; label?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={s.chips} aria-label={label}>
      {items.map((c) => (
        <li key={c} className={cx(s.chip, PLACEHOLDER_PATTERN.test(c) && s.todo)}>
          {c}
        </li>
      ))}
    </ul>
  );
}

export function Kicker({ children, as: Tag = "p", id }: { children: ReactNode; as?: "p" | "h2" | "h3"; id?: string }) {
  return (
    <Tag id={id} className={s.kicker}>
      {children}
    </Tag>
  );
}

/** Kicker + glitch heading + optional lede. Section numbers are kept in content but not shown. */
export function SectionHeading({ header, headingId, hideKicker }: { header: SectionHeader; headingId?: string; hideKicker?: boolean }) {
  return (
    <>
      {!hideKicker && <Kicker>{header.kicker}</Kicker>}
      <h2 id={headingId} className={s.h2}>
        <Accent text={header.title.text} accent={header.title.accent} className={s.accent} />
      </h2>
      {header.lede && <p className={s.lede}>{header.lede}</p>}
    </>
  );
}

/** Image in a box that reserves its ratio, or a dashed slot for a pending [IMG]. */
export function MediaFrame({ media, sizes, className, priority }: { media: Media; sizes: string; className?: string; priority?: boolean }) {
  if (media.kind === "placeholder") {
    return (
      <div className={cx(s.placeholder, className)} style={{ aspectRatio: media.ratio }}>
        {media.label}
      </div>
    );
  }
  return (
    <div className={cx(s.frame, className)} style={{ aspectRatio: media.ratio }}>
      <Image src={media.src} alt={media.alt} fill sizes={sizes} priority={priority} style={{ objectPosition: media.position }} />
    </div>
  );
}


export { WindowFrame } from "./WindowFrame.tsx";
export { s as ui, cx };
