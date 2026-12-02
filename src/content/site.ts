import { z } from "zod";

const SiteSchema = z.object({
  name: z.string().min(1),
  coreLine: z.string().min(1),
  skipLink: z.string().min(1),
  meta: z.object({
    title: z.string().min(1).max(60),
    description: z.string().min(1).max(155),
  }),
});

export type Site = z.infer<typeof SiteSchema>;

// Copy from docs/seo.md and the 26 Nov design. Parsed at build: a bad value fails the build.
export const site: Site = SiteSchema.parse({
  name: "Siddhartha Chatterjee",
  coreLine: "Design, build and AI under one roof.",
  skipLink: "Skip to content",
  meta: {
    title: "Siddhartha Chatterjee · Senior Full-Stack Engineer",
    description:
      "Design, build and AI under one roof. 9+ years shipping React and Next.js products, from enterprise platforms to AI agents. Kolkata, remote.",
  },
});
