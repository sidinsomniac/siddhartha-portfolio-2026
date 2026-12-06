import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const pythonTrainer = {
  slug: "python-trainer",
  order: 4,
  draft: true,
  meta: {
    title: "Python trainer · Case study · Siddhartha Chatterjee",
    description: "A browser game that teaches Python from zero: real Python in a Web Worker, tests on every exercise, and help that asks questions instead of giving answers.",
  },
  eyebrow: "My own project · 2026",
  title: "Python trainer",
  summary:
    "A browser game that teaches Python from zero. Your code runs as real Python in the page, every exercise is checked by tests, and the help asks you questions instead of handing over the answer.",
  facts: [
    { label: "Role", value: "Designer and developer" },
    { label: "Built", value: "By directing AI coding agents, with tests as the gate" },
    { label: "Status", value: "4 of 7 levels built" },
  ],
  hero: {
    kind: "image",
    src: "/media/game-python-replay.webp",
    alt: "The step-by-step replay: a five-line loop with line 3 highlighted, and the variables prices, total and p beside it",
    ratio: "728 / 473",
    caption: "The replay steps through your own code a line at a time, with every variable shown",
  },
  play: { label: "Play it", href: "https://sidinsomniac.github.io/python-learner/" },
  chips: ["React", "TypeScript", "Pyodide", "Web Workers", "CodeMirror", "Zustand", "Vitest", "Playwright"],
  blocks: [
    {
      kind: "metrics",
      heading: "In numbers",
      items: [
        { value: "85", label: "lessons" },
        { value: "259", label: "exercises, each with tests" },
        { value: "153", label: "unit tests" },
        { value: "55", label: "browser tests" },
      ],
    },
    {
      kind: "bullets",
      heading: "What it does",
      items: [
        "Each lesson is a short story, a lecture with runnable examples and checkpoint questions, then a warm-up, a core exercise and an optional hard one.",
        "Wrong answers turn into guiding questions. A five-step hint ladder goes from a nudge to pseudocode, and never to the answer.",
        "A replay steps through your code line by line, showing the variables and the call stack as they change.",
        "Spaced-repetition cards bring back what you learnt, on a schedule.",
        "An optional AI tutor uses your own API key, kept in your browser. A guard rewrites any reply that would paste more than two lines of code.",
        "It works offline once loaded.",
      ],
    },
    {
      kind: "diagram",
      heading: "How it works",
      diagram: {
        title: "Python trainer architecture",
        note: "From the code",
        caption: "Lesson content is YAML and Markdown. Code runs in Pyodide inside a Web Worker, so the page never freezes.",
        nodes: [
          { id: "content", label: "Lessons", detail: "YAML + Markdown", col: 0, row: 0, kind: "data" },
          { id: "validator", label: "Content validator", detail: "Pyodide in Node", col: 1, row: 0, kind: "service" },
          { id: "tutor", label: "AI tutor", detail: "optional, your key", col: 0, row: 2, kind: "ai" },
          { id: "guard", label: "Leak guard", detail: "no pasted answers", col: 1, row: 2, kind: "service" },
          { id: "editor", label: "Code editor", detail: "CodeMirror", col: 0, row: 1, kind: "client" },
          { id: "runner", label: "Runner", col: 1, row: 1, kind: "service" },
          { id: "worker", label: "Python", detail: "Pyodide, Web Worker", col: 2, row: 1, kind: "service" },
          { id: "harness", label: "Test harness", detail: "hidden tests", col: 3, row: 1, kind: "service" },
          { id: "feedback", label: "Feedback and grade", col: 4, row: 1, kind: "client" },
          { id: "save", label: "Progress", detail: "localStorage", col: 4, row: 2, kind: "data" },
        ],
        edges: [
          { from: "content", to: "validator", label: "checked" },
          { from: "content", to: "editor" },
          { from: "editor", to: "runner", label: "code" },
          { from: "runner", to: "worker" },
          { from: "worker", to: "harness" },
          { from: "harness", to: "feedback", label: "results" },
          { from: "feedback", to: "save" },
          { from: "editor", to: "tutor", label: "question" },
          { from: "tutor", to: "guard", label: "reply" },
        ],
      },
    },
    {
      kind: "prose",
      heading: "Keeping 259 exercises honest",
      paragraphs: [
        "A content validator runs every exercise through Python before it ships: each reference solution must pass its tests, each starter must fail them, and no hint may contain a line of the solution. Solutions never reach the browser.",
      ],
    },
  ],
  note: "Shown here under a plain name. The game itself is a non-commercial fan project with its own theme.",
} satisfies z.input<typeof CaseStudy>;
