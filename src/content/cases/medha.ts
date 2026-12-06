import type { z } from "zod";
import type { CaseStudy } from "../schema.ts";

export const medha = {
  slug: "medha",
  order: 0,
  draft: true,
  meta: {
    title: "Medha · Case study · Siddhartha Chatterjee",
    description: "An AI recruiting agent that takes a candidate from résumé to first-round interview: screening with a confidence score, scheduling, interview and recap.",
  },
  eyebrow: "AI Expo 2026 · Team lead",
  title: "Medha",
  summary: "An autonomous AI recruiting agent that takes a candidate from résumé to first-round interview.",
  facts: [
    { label: "Role", value: "Team lead" },
    { label: "Event", value: "AI Expo 2026" },
    { label: "Status", value: "Hackathon prototype" },
  ],
  hero: {
    kind: "image",
    src: "/media/medha-score.jpg",
    alt: "Medha's candidate report: an 85% confidence score, strengths and gaps to probe",
    ratio: "1500 / 844",
    caption: "The screening report: a verdict with a confidence score, strengths and the gaps to probe",
  },
  chips: ["LLM agents", "Next.js", "Microsoft Graph API", "Microsoft Teams"],
  blocks: [
    {
      kind: "flow",
      heading: "The pipeline",
      steps: [
        { title: "Screen", text: "A résumé and a role go in. Medha extracts the profile and scores it against a competency rubric." },
        { title: "Verdict", text: "The recruiter sees a verdict with a confidence score, the strengths and the gaps to probe." },
        { title: "Plan", text: "It drafts a question plan aimed at those gaps, at the right difficulty. The recruiter can ask for changes in plain words." },
        { title: "Schedule", text: "On approval, the interview is booked in Microsoft Teams with no back-and-forth." },
        { title: "Interview and recap", text: "The first round runs by chat, then everyone gets a recap email." },
      ],
    },
    {
      kind: "gallery",
      heading: "Screens",
      images: [
        {
          kind: "image",
          src: "/media/medha-screen.webp",
          alt: "Screen a candidate: upload a résumé, pick the target role and add an optional job requirement",
          ratio: "850 / 612",
        },
        {
          kind: "image",
          src: "/media/medha-plan.webp",
          alt: "Approve and schedule: the interview time, the brief for the interviewer, and a question plan of eleven medium and hard questions",
          ratio: "852 / 788",
        },
      ],
      caption: "From the demo video. Names and email addresses are blurred.",
    },
    {
      kind: "diagram",
      heading: "How it fits together",
      diagram: {
        title: "Medha pipeline",
        note: "Simplified",
        caption: "Each stage hands a structured record to the next, so the recruiter can approve or adjust at every step.",
        nodes: [
          { id: "upload", label: "Résumé + role", col: 0, row: 0, kind: "client" },
          { id: "extract", label: "Profile extraction", detail: "LLM", col: 1, row: 0, kind: "ai" },
          { id: "score", label: "Rubric scoring", detail: "verdict + confidence", col: 2, row: 0, kind: "ai" },
          { id: "plan", label: "Question plan", detail: "LLM", col: 3, row: 0, kind: "ai" },
          { id: "approve", label: "Recruiter approves", col: 3, row: 1, kind: "client" },
          { id: "teams", label: "Teams meeting", detail: "Graph API", col: 2, row: 1, kind: "external" },
          { id: "interview", label: "Interview agent", detail: "chat", col: 1, row: 1, kind: "ai" },
          { id: "recap", label: "Recap email", col: 0, row: 1, kind: "external" },
        ],
        edges: [
          { from: "upload", to: "extract" },
          { from: "extract", to: "score" },
          { from: "score", to: "plan" },
          { from: "plan", to: "approve" },
          { from: "approve", to: "teams", label: "books" },
          { from: "teams", to: "interview" },
          { from: "interview", to: "recap" },
        ],
      },
    },
  ],
} satisfies z.input<typeof CaseStudy>;
