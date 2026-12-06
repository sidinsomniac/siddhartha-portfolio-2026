import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const aiSpire = {
  slug: "ai-spire",
  order: 8,
  draft: true,
  meta: {
    title: "AI Spire · Case study · Siddhartha Chatterjee",
    description: "A visual builder that chains files, prompts and LLM calls into runnable AI pipelines, demoed as a screenshot-to-code agent.",
  },
  eyebrow: "Aspire Hackathon 2024",
  title: "AI Spire",
  summary: "An n8n-style visual builder that chains files, prompts and LLM calls into runnable AI pipelines.",
  facts: [
    { label: "Role", value: "Developer" },
    { label: "Event", value: "Aspire Hackathon 2024" },
    { label: "Status", value: "Hackathon prototype" },
  ],
  hero: {
    kind: "image",
    src: "/media/aispire.webp",
    alt: "AI Spire canvas: a file picker, a prompt factory and an LLM conversation chained into a render step",
    ratio: "1280 / 800",
    caption: "The demo pipeline: a screenshot goes in, working HTML comes out",
  },
  chips: ["React", "React Flow", "LLM APIs", "Claude"],
  blocks: [
    {
      kind: "bullets",
      heading: "What it does",
      items: [
        "Build an AI pipeline by connecting nodes on a canvas, with no code.",
        "Pick from Logic, Output, AI and Social nodes, from List Iterator and Condition to AI Conversation and Render HTML.",
        "See every node's latest output and status inline, so a broken step is easy to find.",
        "Choose the model per node. The demo runs Claude 3.5 Sonnet.",
      ],
    },
    {
      kind: "flow",
      heading: "The demo: screenshot to code",
      steps: [
        { title: "File Picker", text: "A screenshot of a page goes in." },
        { title: "Prompt Factory", text: "Builds a code-generation prompt for HTML and Tailwind." },
        { title: "AI Conversation", text: "Sends the prompt and the image to the model." },
        { title: "Render HTML", text: "Shows the generated page." },
      ],
    },
    {
      kind: "diagram",
      heading: "How it fits together",
      diagram: {
        title: "AI Spire architecture",
        note: "Simplified",
        caption: "The canvas holds the graph; a run engine executes the nodes in order and passes each output to the next.",
        nodes: [
          { id: "canvas", label: "Canvas", detail: "React Flow", col: 0, row: 1, kind: "client" },
          { id: "engine", label: "Run engine", detail: "order + status", col: 1, row: 1, kind: "service" },
          { id: "picker", label: "File Picker", col: 1, row: 0, kind: "service" },
          { id: "factory", label: "Prompt Factory", col: 2, row: 0, kind: "service" },
          { id: "chat", label: "AI Conversation", col: 3, row: 0, kind: "ai" },
          { id: "render", label: "Render HTML", col: 4, row: 0, kind: "client" },
          { id: "llm", label: "LLM provider", detail: "API key per node", col: 3, row: 1, kind: "external" },
        ],
        edges: [
          { from: "canvas", to: "engine", label: "graph" },
          { from: "engine", to: "picker", label: "runs" },
          { from: "picker", to: "factory", label: "image" },
          { from: "factory", to: "chat", label: "prompt" },
          { from: "chat", to: "llm" },
          { from: "chat", to: "render", label: "HTML" },
        ],
      },
    },
  ],
  note: "The screenshot fed into the demo is blurred.",
} satisfies z.input<typeof CaseStudy>;
