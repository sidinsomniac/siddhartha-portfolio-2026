import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const dsaTrainer = {
  slug: "dsa-trainer",
  order: 5,
  draft: true,
  meta: {
    title: "DSA trainer · Case study · Siddhartha Chatterjee",
    description: "A whiteboard-interview trainer for data structures and algorithms: plan first, then code, then watch your own code run step by step.",
  },
  eyebrow: "My own project · 2026",
  title: "DSA trainer",
  summary:
    "Practice for data-structure and algorithm interviews, run like a whiteboard round: name the pattern, plan the steps and the cost, then write TypeScript and watch your own code solve it step by step.",
  facts: [
    { label: "Role", value: "Designer and developer" },
    { label: "Built", value: "By directing AI coding agents, with tests as the gate" },
    { label: "Status", value: "6 topics built" },
  ],
  hero: {
    kind: "image",
    src: "/media/game-dsa-replay.webp",
    alt: "The code stage: a TypeScript solution on the left, and on the right a replay on the input 4, 8, 15, 16, 8, 42 with its variables",
    ratio: "1248 / 560",
    caption: "Run your code and replay it on a real input, one step at a time",
  },
  play: { label: "Play it", href: "https://sidinsomniac.github.io/red-pill/" },
  chips: ["React", "TypeScript", "Sucrase", "Acorn", "Sandboxed iframe", "SVG", "Vitest", "Playwright"],
  blocks: [
    {
      kind: "metrics",
      heading: "In numbers",
      items: [
        { value: "45", label: "problems across 6 topics" },
        { value: "414", label: "content checks" },
        { value: "64", label: "unit tests" },
        { value: "≤ 130 KB", label: "gzipped bundle budget" },
      ],
    },
    {
      kind: "gallery",
      heading: "The round",
      images: [
        {
          kind: "image",
          src: "/media/game-dsa-plan.webp",
          alt: "The plan stage: pick the pattern, then build the approach from steps in order, with decoy steps that don't belong",
          ratio: "1248 / 570",
        },
        {
          kind: "image",
          src: "/media/game-dsa-growth.webp",
          alt: "A log-log chart of steps against input size: the solution's line climbs with the O(n squared) guide and stops at the step budget",
          ratio: "612 / 324",
        },
      ],
      caption: "Plan first, then code. A slow solution passes its tests but goes over the step budget, and the chart shows how it grows.",
    },
    {
      kind: "bullets",
      heading: "What it does",
      items: [
        "Every problem starts at the whiteboard: choose the pattern, put the steps in order (some don't belong) and state the time and space cost.",
        "Code is graded into zones, from optimal to failing, on examples, hidden edge cases and a large input.",
        "**Big-O is measured by counting steps, never by timing**, so the grade is the same on any machine. Every problem ships a naive solution that must go over its budget.",
        "The replay draws arrays, maps, sets, stacks, linked lists and trees as your code changes them.",
        "Unlabelled practice problems make you spot the pattern yourself.",
        "An optional AI reviewer scores the plan and never writes code. Without a key, a step board does the same job.",
      ],
    },
    {
      kind: "diagram",
      heading: "How it works",
      diagram: {
        title: "DSA trainer architecture",
        note: "From the code",
        caption: "Your TypeScript is compiled, instrumented to count steps, and run in a sandboxed iframe, away from the page.",
        nodes: [
          { id: "yaml", label: "Problems", detail: "YAML, indexed at build", col: 0, row: 0, kind: "data" },
          { id: "plan", label: "Plan stage", col: 1, row: 0, kind: "client" },
          { id: "review", label: "AI plan review", detail: "optional, your key", col: 2, row: 0, kind: "ai" },
          { id: "editor", label: "Code editor", detail: "CodeMirror", col: 0, row: 1, kind: "client" },
          { id: "sucrase", label: "Compile", detail: "Sucrase: TS to JS", col: 1, row: 1, kind: "service" },
          { id: "acorn", label: "Instrument", detail: "Acorn: count steps", col: 2, row: 1, kind: "service" },
          { id: "sandbox", label: "Sandboxed iframe", detail: "tests + scale run", col: 3, row: 1, kind: "service" },
          { id: "grade", label: "Grade", detail: "zone + XP", col: 4, row: 1, kind: "client" },
          { id: "replay", label: "Replay trace", col: 3, row: 2, kind: "client" },
          { id: "growth", label: "Growth chart", detail: "steps vs input size", col: 4, row: 2, kind: "client" },
        ],
        edges: [
          { from: "yaml", to: "plan" },
          { from: "plan", to: "review" },
          { from: "plan", to: "editor", label: "locked" },
          { from: "editor", to: "sucrase" },
          { from: "sucrase", to: "acorn" },
          { from: "acorn", to: "sandbox" },
          { from: "sandbox", to: "grade", label: "results" },
          { from: "sandbox", to: "replay", label: "trace" },
          { from: "grade", to: "growth" },
        ],
      },
    },
  ],
  note: "Shown here under a plain name. The game itself is a non-commercial fan project with its own theme.",
} satisfies z.input<typeof CaseStudy>;
