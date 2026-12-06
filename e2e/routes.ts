import { cases } from "../src/content/cases/index.ts";

/** Every page the site exports. Each one gets the smoke, a11y and screenshot checks. */
export const ROUTES: { path: string; name: string }[] = [
  { path: "/", name: "home" },
  { path: "/privacy", name: "privacy" },
  ...cases.map((c) => ({ path: `/work/${c.slug}`, name: `work-${c.slug}` })),
];
