import type { ReactNode } from "react";
import { cx } from "./cx.ts";
import s from "./ui.module.css";

/**
 * Browser window chrome around product screens. The dots and label are decoration; `action`
 * (for example a close button) sits at the bar's right end and stays in the accessibility tree.
 */
export function WindowFrame({
  label,
  action,
  children,
  className,
}: {
  label?: string | undefined;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.window, className)}>
      {label && (
        <div className={s.bar}>
          <span className={s.barChrome} aria-hidden="true">
            <i className={s.dot} />
            <i className={s.dot} />
            <i className={s.dot} />
            <span className={s.barLabel}>{label}</span>
          </span>
          {action && <span className={s.barAction}>{action}</span>}
        </div>
      )}
      {children}
    </div>
  );
}
