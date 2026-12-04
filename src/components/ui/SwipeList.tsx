"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A list that becomes a sideways swipe row on phones. It takes keyboard focus (so arrow keys can
 * scroll it) only while it actually overflows; on wide screens it is a plain list.
 */
export function SwipeList({ className, children, ...aria }: { className?: string | undefined; children: ReactNode } & (
  | { "aria-label": string }
  | { "aria-labelledby": string }
)) {
  const ref = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <ul ref={ref} className={className} tabIndex={scrolls ? 0 : undefined} {...aria}>
      {children}
    </ul>
  );
}
