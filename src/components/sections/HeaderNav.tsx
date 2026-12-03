"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.tsx";
import { cx } from "@/components/ui/cx.ts";
import ui from "@/components/ui/ui.module.css";
import s from "./chrome.module.css";

type Link = { label: string; href: string };
type Props = {
  label: string;
  links: Link[];
  cta: Link;
  /** Résumé link for the phone menu; omitted while it is still a [placeholder]. */
  resume: Link | null;
  openMenu: string;
  closeMenu: string;
};

/** "#work" and "/#work" both name the section "work". */
const sectionId = (href: string) => href.split("#")[1] ?? "";

/** The id of the last tracked section whose top has passed the reading line (35% down). */
function useCurrentSection(idList: string) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const ids = idList.split(" ");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let found: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      // A short last section may never reach the line: the page bottom counts as reaching it
      // (on pages that have that section).
      const last = ids.at(-1);
      setCurrent(atBottom && last && document.getElementById(last) ? last : found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [idList]);
  return current;
}

/**
 * Header links, the "Let's talk" button and the phone menu. The link for the section being read
 * gets aria-current; at Contact the header button steps back to a ghost so the form's button is
 * the only filled cyan one. Sections between nav targets (Capabilities, Promises) keep the
 * previous link lit.
 */
export function HeaderNav({ label, links, cta, resume, openMenu, closeMenu }: Props) {
  // A string, so the effect only re-runs when the targets really change
  const current = useCurrentSection([...links, cta].map((l) => sectionId(l.href)).join(" "));
  const atCta = current === sectionId(cta.href);
  const sheet = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    sheet.current?.showModal();
    setOpen(true);
  };
  const hide = () => sheet.current?.close();

  // Widening past the phone layout (rotation, resizing) closes the sheet: its button is gone there
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 721px)");
    const onChange = () => {
      if (wide.matches) sheet.current?.close();
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <ul className={s.links}>
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} aria-current={current === sectionId(l.href) ? "location" : undefined}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <a
        href={cta.href}
        className={cx(ui.btn, ui.small, atCta ? ui.ghost : ui.primary)}
        aria-current={atCta ? "location" : undefined}
      >
        {cta.label}
      </a>
      <button
        type="button"
        className={s.menuButton}
        aria-label={openMenu}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={show}
      >
        <Icon name="menu" size={22} />
      </button>

      {/* Native modal dialog: the page behind is inert, Esc closes it, focus returns to the button */}
      <dialog
        id="site-menu"
        ref={sheet}
        className={s.sheet}
        aria-label={label}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === sheet.current) hide();
        }}
      >
        <div className={s.sheetInner}>
          <button type="button" className={s.menuButton} aria-label={closeMenu} onClick={hide}>
            <Icon name="close" size={22} />
          </button>
          <ul className={s.sheetLinks}>
            {[...links, cta, ...(resume ? [resume] : [])].map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={hide} aria-current={current === sectionId(l.href) ? "location" : undefined}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
