import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const systemDesignTrainer = {
  slug: "system-design-trainer",
  order: 6,
  draft: true,
  meta: {
    title: "System-design trainer · Case study · Siddhartha Chatterjee",
    description: "A trainer for machine-coding and system-design interviews: real React in a sandbox, and an architecture canvas with a traffic simulator.",
  },
  eyebrow: "My own project · 2026",
  title: "System-design trainer",
  summary:
    "Takes a frontend developer from “what happens when I type a URL” to senior interview rounds: machine coding in real React against hidden tests, and system design on a canvas that simulates traffic and failures.",
  facts: [
    { label: "Role", value: "Designer and developer" },
    { label: "Built", value: "By directing AI coding agents, with tests as the gate" },
    { label: "Grading", value: "Deterministic, no AI" },
  ],
  hero: {
    kind: "image",
    src: "/media/game-design-canvas.webp",
    alt: "The design canvas after a run: clients wired to a service at 120% load and failing, and a key-value store at 6%",
    ratio: "888 / 659",
    caption: "Wire up a design, run the simulation, and see which part breaks first",
  },
  play: { label: "Play it", href: "https://sidinsomniac.github.io/built-in-a-cave/" },
  chips: ["React", "TypeScript", "React Flow", "Sucrase", "axe-core", "Testing Library", "Vitest", "Playwright"],
  blocks: [
    {
      kind: "metrics",
      heading: "In numbers",
      items: [
        { value: "56", label: "lessons" },
        { value: "9", label: "design cases, from a URL shortener to a collaborative editor" },
        { value: "105", label: "unit tests" },
        { value: "313", label: "content checks" },
      ],
    },
    {
      kind: "gallery",
      heading: "Lessons and cases",
      images: [
        {
          kind: "image",
          src: "/media/game-design-lecture.webp",
          alt: "A lesson on clients and servers, with a five-step walkthrough of an app asking a server for a schedule",
          ratio: "1200 / 654",
        },
        {
          kind: "image",
          src: "/media/game-design-parts.webp",
          alt: "Three component cards: load balancer, service and key-value store, each with what it does and its capacity",
          ratio: "1216 / 336",
        },
      ],
    },
    {
      kind: "bullets",
      heading: "What it does",
      items: [
        "Machine-coding rounds in real React and TypeScript, run in a sandbox against hidden tests, accessibility checks and a timer, then reviewed against lint rules.",
        "A drag-and-wire architecture canvas runs a seeded traffic and failure simulation and shows the load on every box.",
        "Follow-up scenarios push harder on your own design, the way an interviewer would.",
        "A performance lab models LCP, INP and CLS across device profiles.",
        "Event-loop and React-render puzzles are checked against what JavaScript and React really do.",
        "Three motion settings: full, calm and off.",
      ],
    },
    {
      kind: "diagram",
      heading: "How it works",
      diagram: {
        title: "System-design trainer architecture",
        note: "From the code",
        caption: "Code missions run in a fresh sandboxed iframe each time. Design missions run through a seeded simulator, so the same design always gets the same grade.",
        nodes: [
          { id: "lessons", label: "Lessons and cases", detail: "YAML, built to JSON", col: 0, row: 1, kind: "data" },
          { id: "editor", label: "Code editor", detail: "CodeMirror", col: 1, row: 0, kind: "client" },
          { id: "compile", label: "Compile", detail: "Sucrase + module shim", col: 2, row: 0, kind: "service" },
          { id: "sandbox", label: "Sandboxed iframe", detail: "fresh each run", col: 3, row: 0, kind: "service" },
          { id: "tests", label: "Hidden tests", detail: "axe + network mocks", col: 4, row: 0, kind: "service" },
          { id: "canvas", label: "Design canvas", detail: "React Flow", col: 1, row: 2, kind: "client" },
          { id: "sim", label: "Traffic simulator", detail: "seeded", col: 2, row: 2, kind: "service" },
          { id: "rubric", label: "Rubric", col: 3, row: 2, kind: "service" },
          { id: "zone", label: "Zone and audit", col: 4, row: 1, kind: "client" },
        ],
        edges: [
          { from: "lessons", to: "editor" },
          { from: "lessons", to: "canvas" },
          { from: "editor", to: "compile" },
          { from: "compile", to: "sandbox" },
          { from: "sandbox", to: "tests" },
          { from: "tests", to: "zone" },
          { from: "canvas", to: "sim", label: "graph" },
          { from: "sim", to: "rubric", label: "load per box" },
          { from: "rubric", to: "zone" },
        ],
      },
    },
  ],
  note: "Shown here under a plain name. The game itself is a non-commercial fan project with its own theme.",
} satisfies z.input<typeof CaseStudy>;
