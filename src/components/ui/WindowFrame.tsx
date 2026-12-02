import type { ReactNode } from "react";
import { cx } from "./cx.ts";
import s from "./ui.module.css";

/** Browser window chrome around product screens. */
export function WindowFrame({ label, children, className }: { label?: string | undefined; children: ReactNode; className?: string }) {
  return (
    <div className={cx(s.window, className)}>
      {label && (
        <div className={s.bar} aria-hidden="true">
          <i className={s.dot} />
          <i className={s.dot} />
          <i className={s.dot} />
          <span className={s.barLabel}>{label}</span>
        </div>
      )}
      {children}
    </div>
  );
}
