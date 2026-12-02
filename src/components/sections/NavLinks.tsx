"use client";

import { useEffect, useState } from "react";
import s from "./chrome.module.css";

type NavLink = { label: string; href: string };

/** In-page links; the one whose section is in view gets aria-current. */
export function NavLinks({ links }: { links: NavLink[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = links
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        // First section (in page order) that crosses the reading band wins.
        setActive(sections.find((el) => visible.get(el.id))?.id ?? null);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [links]);

  return (
    <ul className={s.links}>
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} aria-current={active === l.href.slice(1) ? "location" : undefined}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
