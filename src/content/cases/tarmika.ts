import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const tarmika = {
  slug: "tarmika",
  order: 3,
  draft: true,
  meta: {
    title: "Tarmika · Case study · Siddhartha Chatterjee",
    description: "Leading development of Tarmika, a US commercial insurance quoting platform for independent agents, as it grew from 1k to 10k+ users.",
  },
  eyebrow: "Connect Global One · Jun 2019 – Dec 2021",
  title: "Tarmika",
  summary: "A US commercial insurance quoting platform: independent agents enter a risk once and get quotes back from multiple carriers on one dashboard.",
  facts: [
    { label: "Role", value: "Full Stack Engineer, led development" },
    { label: "Growth", value: "1k → 10k+ users" },
    { label: "Status", value: "Still live" },
  ],
  hero: {
    kind: "image",
    src: "/media/tarmika-portal.webp",
    alt: "Tarmika's agent portal sign-in page: a welcome message describing single-entry quoting, beside the login form",
    ratio: "9 / 5",
    caption: "Tarmika's public agent portal as it runs today. I worked on the platform from 2019 to 2021.",
  },
  chips: ["Angular 11", "TypeScript", "ES6"],
  blocks: [
    {
      kind: "metrics",
      heading: "Results",
      items: [
        { value: "1k → 10k+", label: "users while I led development" },
        { value: "−50%", label: "code redundancy, from shared ES6 libraries" },
      ],
    },
    {
      kind: "bullets",
      heading: "What I built",
      items: [
        "Led development as the platform grew from **1k to 10k+ users**.",
        "Protected agents' data with authentication, CORS, CSP and encryption.",
        "Published shared ES6 libraries reused across apps, cutting code redundancy by **50%**.",
        "Shipped releases as WAR packages uploaded to the application server.",
      ],
    },
    {
      kind: "stack",
      heading: "Stack",
      items: [
        { name: "Angular 11", why: "The agent portal, where agents enter a risk once and compare quotes." },
        { name: "Shared ES6 libraries", why: "Common code published once and reused across apps." },
        { name: "WAR packages", why: "How releases shipped: built, then uploaded to the application server." },
      ],
    },
    {
      kind: "diagram",
      heading: "How quoting works",
      diagram: {
        title: "Tarmika, simplified",
        note: "Simplified",
        caption: "One entry from the agent fans out to the carriers they're appointed with, and the quotes come back to one dashboard.",
        nodes: [
          { id: "agent", label: "Independent agent", col: 0, row: 0, kind: "client" },
          { id: "portal", label: "Agent portal", detail: "Angular 11 · one entry", col: 1, row: 0, kind: "client" },
          { id: "api", label: "Quoting API", col: 2, row: 0, kind: "service" },
          { id: "carriers", label: "Insurance carriers", col: 3, row: 0, kind: "external" },
          { id: "libs", label: "Shared libraries", detail: "ES6", col: 1, row: 1, kind: "service" },
          { id: "security", label: "Security layer", detail: "auth, CSP, encryption", col: 2, row: 1, kind: "service" },
        ],
        edges: [
          { from: "agent", to: "portal" },
          { from: "portal", to: "api", label: "request" },
          { from: "api", to: "carriers", label: "fans out" },
          { from: "libs", to: "portal", label: "reused" },
          { from: "security", to: "api", label: "guards" },
        ],
      },
    },
  ],
  note: "Built at Connect Global One. Tarmika's own name and sign-in page are public; no internal screens or code are shown.",
} satisfies z.input<typeof CaseStudy>;
