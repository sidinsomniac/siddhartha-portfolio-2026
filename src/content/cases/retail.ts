import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const retail = {
  slug: "retail-platform",
  order: 1,
  draft: true,
  meta: {
    title: "Retail platform · Case study · Siddhartha Chatterjee",
    description: "Leading the move from a monolith to separately released micro-frontends on one accessible design system, for a large US retail platform.",
  },
  eyebrow: "Publicis Sapient · Dec 2021 – present",
  title: "Modernizing a large US retail platform",
  summary:
    "Leading the move from a monolith to an Nx-based polyrepo with micro-frontends, a GraphQL gateway and a shared design system.",
  facts: [
    { label: "Role", value: "Senior Experience Engineer, leading 4 pods" },
    { label: "Team", value: "20+ engineers" },
    { label: "Status", value: "In production" },
  ],
  chips: ["Next.js", "React", "TypeScript", "Nx", "Micro-frontends", "Apollo GraphQL", "Fastify", "Redis", "Docker", "GitHub Actions"],
  blocks: [
    {
      kind: "metrics",
      heading: "Results",
      items: [
        { value: "−20%", label: "release cycle time" },
        { value: "−22%", label: "API payloads" },
        { value: "−30%", label: "deployment errors" },
        { value: "+40%", label: "test coverage" },
        { value: "100%", label: "accessibility score on micro-frontends" },
        { value: "+15%", label: "user engagement" },
      ],
    },
    {
      kind: "bullets",
      heading: "What changed for the teams",
      items: [
        "Teams ship from their own repos in an Nx-based polyrepo, and release cycles got **20%** shorter.",
        "Pages fetch only the data they need through an Apollo GraphQL gateway: **22%** smaller API payloads, with Redis caching and stale-while-revalidate cutting time to first byte.",
        "Releases are safer: Dockerized GitHub Actions pipelines with pre-commit checks, canary releases and automated rollbacks cut deployment errors by **30%**.",
        "Every micro-frontend scores **100%** on accessibility, built on one WCAG-compliant design system of tokenized components.",
        "Content adapts to live user signals through an event-driven personalization engine: **+15%** engagement.",
      ],
    },
    {
      kind: "diagram",
      heading: "Architecture",
      diagram: {
        title: "Retail platform architecture",
        note: "Simplified",
        caption: "Separately released micro-frontends share one design system and fetch through one GraphQL gateway.",
        nodes: [
          { id: "browser", label: "Shopper", detail: "browser", col: 0, row: 0, kind: "client" },
          { id: "shell", label: "Storefront shell", detail: "Next.js", col: 1, row: 0, kind: "client" },
          { id: "gateway", label: "GraphQL gateway", detail: "Apollo on Fastify", col: 2, row: 0, kind: "service" },
          { id: "services", label: "Domain services", col: 3, row: 0, kind: "external" },
          { id: "mfe", label: "Micro-frontends", detail: "one repo per team", col: 1, row: 1, kind: "client" },
          { id: "cache", label: "Redis cache", detail: "stale-while-revalidate", col: 2, row: 1, kind: "data" },
          { id: "ds", label: "Design system", detail: "tokenized, WCAG", col: 1, row: 2, kind: "service" },
          { id: "ci", label: "CI/CD", detail: "canary + auto rollback", col: 0, row: 1, kind: "service" },
        ],
        edges: [
          { from: "browser", to: "shell" },
          { from: "shell", to: "mfe", label: "composes" },
          { from: "mfe", to: "gateway", label: "just what it needs" },
          { from: "gateway", to: "services" },
          { from: "gateway", to: "cache" },
          { from: "mfe", to: "ds", label: "built on" },
          { from: "ci", to: "mfe", label: "releases" },
        ],
      },
    },
    {
      kind: "flow",
      heading: "The release pipeline",
      steps: [
        { title: "Pre-commit", text: "Lint, types and unit tests before code leaves a laptop." },
        { title: "Build", text: "Each app builds in Docker on GitHub Actions." },
        { title: "Gates", text: "SonarQube and Veracode must pass." },
        { title: "Canary", text: "A small share of traffic gets the release first." },
        { title: "Rollback", text: "A failing canary rolls back automatically." },
      ],
    },
    {
      kind: "prose",
      heading: "Leading the teams",
      paragraphs: [
        "I led 4 pods of 20+ engineers, screened and onboarded 40+ developers and wrote the engineering playbook. I also designed the parallel-rollout framework for a multi-product rebrand, which became the reusable standard.",
      ],
    },
  ],
  note: "Client confidential: no client code, screens or service names are shown.",
} satisfies z.input<typeof CaseStudy>;
