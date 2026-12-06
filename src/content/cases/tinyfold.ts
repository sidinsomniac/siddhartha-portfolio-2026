import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const tinyfold = {
  slug: "tinyfold",
  order: 7,
  draft: true,
  meta: {
    title: "Tinyfold Ops · Case study · Siddhartha Chatterjee",
    description: "An open-source operations dashboard on synthetic data: KPIs, a 25,000-row orders grid, live updates, and questions in plain English answered with a chart.",
  },
  eyebrow: "My own product · 2026",
  title: "Tinyfold Ops",
  summary:
    "An open-source operations dashboard for a made-up apparel maker, on synthetic data, with an assistant that answers business questions in plain English.",
  facts: [
    { label: "Role", value: "Designer and full-stack developer" },
    { label: "Team", value: "Solo" },
    { label: "Status", value: "In progress" },
  ],
  hero: {
    kind: "image",
    src: "/media/ops-analytics.jpg",
    alt: "Tinyfold Ops analytics: sales, orders, the channel breakdown and the order fulfilment funnel",
    ratio: "1500 / 974",
    caption: "Analytics, on seeded data for a made-up brand",
  },
  chips: ["Next.js", "TypeScript", "Postgres", "Drizzle", "Tailwind", "TanStack Query", "AI SDK", "Zod"],
  blocks: [
    {
      kind: "bullets",
      heading: "What it does",
      items: [
        "See the business on one screen: each KPI streams in as soon as it's ready.",
        "Find any of 25,000 orders fast, with filters you can share as a link.",
        "Change many orders at once and undo a mistake, with no page reload.",
        "Watch new orders arrive live.",
        "Ask “Which SKUs ran out last month?” and get a chart, with the query shown.",
      ],
    },
    {
      kind: "diagram",
      heading: "Architecture",
      diagram: {
        title: "Tinyfold Ops architecture",
        note: "Planned",
        caption: "One Next.js app. Server Components render first paint, client islands handle interaction, and every read and write goes through one org-scoped data layer.",
        nodes: [
          { id: "browser", label: "Browser", col: 0, row: 0, kind: "client" },
          { id: "rsc", label: "Server Components", detail: "streamed KPI cards", col: 1, row: 0, kind: "service" },
          { id: "data", label: "Data layer", detail: "org-scoped", col: 2, row: 0, kind: "service" },
          { id: "pg", label: "Postgres", detail: "Drizzle", col: 3, row: 0, kind: "data" },
          { id: "cache", label: "Query cache", detail: "TanStack Query", col: 1, row: 1, kind: "client" },
          { id: "actions", label: "Server Actions", detail: "Zod + role check", col: 2, row: 1, kind: "service" },
          { id: "events", label: "Live events", detail: "SSE", col: 3, row: 1, kind: "service" },
          { id: "ask", label: "Ask panel", col: 0, row: 2, kind: "client" },
          { id: "llm", label: "LLM", detail: "question to QuerySpec", col: 1, row: 2, kind: "ai" },
          { id: "compile", label: "Query compiler", detail: "validated spec only", col: 2, row: 2, kind: "service" },
        ],
        edges: [
          { from: "browser", to: "rsc", label: "first paint" },
          { from: "rsc", to: "data" },
          { from: "data", to: "pg" },
          { from: "rsc", to: "cache", label: "hydrates" },
          { from: "cache", to: "actions", label: "edits" },
          { from: "actions", to: "data" },
          { from: "pg", to: "events" },
          { from: "events", to: "cache", label: "patches rows" },
          { from: "ask", to: "llm" },
          { from: "llm", to: "compile" },
          { from: "compile", to: "data" },
        ],
      },
    },
    {
      kind: "prose",
      heading: "Keeping the AI honest",
      paragraphs: [
        "The model never writes SQL. It turns a question into a typed query spec, which is validated before a compiler turns it into a query, so an unknown field fails instead of guessing. The one-line answer is written only from the result rows.",
      ],
    },
    {
      kind: "gallery",
      heading: "Screens",
      images: [
        {
          kind: "image",
          src: "/media/ops-overview.jpg",
          alt: "Tinyfold Ops overview with the weekly sales trend",
          ratio: "1500 / 974",
        },
      ],
    },
  ],
  note: "A self-initiated product on synthetic data. No real clients, users or business numbers.",
} satisfies z.input<typeof CaseStudy>;
