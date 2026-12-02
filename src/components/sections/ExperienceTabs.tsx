"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { cx } from "@/components/ui/cx.ts";
import ui from "@/components/ui/ui.module.css";
import s from "./sections.module.css";

type Role = {
  id: string;
  company: string;
  companyFull: string;
  title: string;
  dates: string;
  place: string;
  summary: string;
  bullets: { text: string }[];
  chips: string[];
};

/** In the accordion the summary already names the company and dates, so the body skips them. */
function RoleBody({ role, compact }: { role: Role; compact?: boolean }) {
  return (
    <>
      <h3 className={s.roleTitle}>
        {role.title}
        {!compact && <span>{["", role.companyFull].join(" · ")}</span>}
      </h3>
      <p className={cx(ui.meta, s.rolePlace)}>{compact ? role.place : [role.dates, role.place].join(" · ")}</p>
      <p className={s.roleSummary}>{role.summary}</p>
      <ul className={s.bullets}>
        {role.bullets.map((b) => (
          <li key={b.text}>
            <RichText text={b.text} />
          </li>
        ))}
      </ul>
      {role.chips.length > 0 && (
        <ul className={cx(ui.chips, s.roleChips)}>
          {role.chips.map((c) => (
            <li key={c} className={ui.chip}>
              {c}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/**
 * Desktop: a vertical WAI-ARIA tablist (arrow keys, Home and End, roving tabindex).
 * Phones: the same roles as an accordion of <details>, open on the first.
 */
export function ExperienceTabs({ roles, label }: { roles: Role[]; label: string }) {
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    const next = (i + roles.length) % roles.length;
    setCurrent(next);
    tabs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => select(current + 1),
      ArrowRight: () => select(current + 1),
      ArrowUp: () => select(current - 1),
      ArrowLeft: () => select(current - 1),
      Home: () => select(0),
      End: () => select(roles.length - 1),
    };
    const run = keys[e.key];
    if (run) {
      e.preventDefault();
      run();
    }
  };

  return (
    <>
      <div className={s.exp}>
        <div role="tablist" aria-label={label} aria-orientation="vertical" className={s.tabs} onKeyDown={onKeyDown}>
          {roles.map((r, i) => (
            <button
              key={r.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${r.id}`}
              aria-selected={i === current}
              aria-controls={`panel-${r.id}`}
              tabIndex={i === current ? 0 : -1}
              className={s.tab}
              onClick={() => setCurrent(i)}
            >
              <span className={s.tabName}>{r.company}</span>
              <span className={s.tabDates}>{r.dates}</span>
            </button>
          ))}
        </div>
        {/* All panels share one grid cell: the tallest sets the height, so switching never shifts the page */}
        <div className={s.panels}>
          {roles.map((r, i) => (
            <div
              key={r.id}
              role="tabpanel"
              id={`panel-${r.id}`}
              aria-labelledby={`tab-${r.id}`}
              tabIndex={i === current ? 0 : -1}
              inert={i !== current}
              className={cx(ui.card, s.panel)}
            >
              <RoleBody role={r} />
            </div>
          ))}
        </div>
      </div>

      <div className={s.accordion}>
        {roles.map((r, i) => (
          <details key={r.id} className={ui.card} open={i === 0}>
            <summary>
              <span>
                <span className={s.tabName}>{r.company}</span>
                <span className={s.tabDates}>{r.dates}</span>
              </span>
              <Icon name="arrowRight" size={18} />
            </summary>
            <div>
              <RoleBody role={r} compact />
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
