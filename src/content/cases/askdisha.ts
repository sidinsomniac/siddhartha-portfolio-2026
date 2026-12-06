import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const askdisha = {
  slug: "askdisha",
  order: 2,
  draft: true,
  meta: {
    title: "IRCTC AskDisha · Case study · Siddhartha Chatterjee",
    description: "The frontend for Disha, IRCTC's NLP-powered AI chatbot and India's largest, built at CoRover in 2019.",
  },
  eyebrow: "CoRover · 2019",
  title: "IRCTC AskDisha",
  summary: "The frontend for Disha, IRCTC's NLP-powered AI chatbot and India's largest.",
  facts: [
    { label: "Role", value: "Frontend Developer" },
    { label: "Year", value: "2019" },
    { label: "Status", value: "Still live; the UI has changed since" },
  ],
  hero: {
    kind: "image",
    src: "/media/askdisha.webp",
    alt: "AskDisha answering two IRCTC questions, with links for group bookings and station details",
    ratio: "1280 / 720",
    caption: "Disha as it runs today. I built its 2019 frontend; the current UI has changed since.",
  },
  chips: ["Conversational AI", "Angular", "TypeScript", "jQuery"],
  blocks: [
    {
      kind: "bullets",
      heading: "What I built",
      items: [
        "The web chat interface for Disha, IRCTC's NLP chatbot and India's largest.",
        "Multilingual and video chatbots for GST, KSRTC and NPCI, with **100k+ users** between them.",
      ],
    },
    {
      kind: "diagram",
      heading: "Where my work sat",
      diagram: {
        title: "AskDisha, simplified",
        note: "Simplified",
        caption: "The NLP engine was CoRover's. My scope was the interface people talk to.",
        nodes: [
          { id: "user", label: "Traveller", detail: "web or app", col: 0, row: 0, kind: "client" },
          { id: "chat", label: "Chat interface", detail: "my part", col: 1, row: 0, kind: "client" },
          { id: "nlp", label: "NLP engine", detail: "CoRover", col: 2, row: 0, kind: "ai" },
          { id: "irctc", label: "IRCTC information", col: 3, row: 0, kind: "external" },
        ],
        edges: [
          { from: "user", to: "chat", label: "asks" },
          { from: "chat", to: "nlp" },
          { from: "nlp", to: "irctc" },
        ],
      },
    },
  ],
} satisfies z.input<typeof CaseStudy>;
