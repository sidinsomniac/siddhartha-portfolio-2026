// Case-study pages at /work/<slug>. One module per project; this file collects them and holds the
// page chrome. Drafts render in development and are dropped from the production build
// (CONTENT_STRICT=1), so an unapproved page never ships and its card shows no link.
import { CaseChrome, CaseStudy, parseContent } from "../schema.ts";
import { aiSpire } from "./ai-spire.ts";
import { askdisha } from "./askdisha.ts";
import { dsaTrainer } from "./dsa-trainer.ts";
import { medha } from "./medha.ts";
import { pythonTrainer } from "./python-trainer.ts";
import { retail } from "./retail.ts";
import { systemDesignTrainer } from "./system-design-trainer.ts";
import { tarmika } from "./tarmika.ts";
import { tinyfold } from "./tinyfold.ts";

const all = [medha, retail, askdisha, tarmika, pythonTrainer, dsaTrainer, systemDesignTrainer, tinyfold, aiSpire].map((c) =>
  parseContent(`cases/${c.slug}`, CaseStudy, c),
);

const slugs = all.map((c) => c.slug);
if (new Set(slugs).size !== slugs.length) throw new Error("Two case studies share a slug");

export type Case = (typeof all)[number];

/** The pages this build publishes, in Previous / Next order. */
export const cases: Case[] = all
  .filter((c) => process.env.CONTENT_STRICT !== "1" || !c.draft)
  .sort((a, b) => a.order - b.order);

export const hasPage = (slug: string) => cases.some((c) => c.slug === slug);

export const caseChrome = parseContent("caseChrome", CaseChrome, {
  kicker: "Case study",
  play: "Play it",
  prev: "Previous",
  next: "Next",
  all: { label: "All work", href: "/#work" },
  cta: {
    title: "Hiring for a role like this, or building something like it?",
    text: "Tell me what you need. I reply within 2 working days.",
    action: { label: "Let's talk", href: "/#contact" },
  },
  diagramList: "The same diagram as a list",
  diagramScroll: "Architecture diagram. Scroll sideways to see all of it.",
  enlarge: "Open full size:",
  close: "Close",
  facts: "Project facts",
  notes: {
    "From the code": "Drawn from the code in the repository.",
    Planned: "The planned architecture; the build is still in progress.",
    Simplified: "Simplified and from memory, with generic names. No client code or screens are shown.",
  },
});
