import { parseContent, Site } from "./schema.ts";

// Copy from docs/seo.md and design/pages/Main.dc.html (26 Nov redesign).
export const site = parseContent("site", Site, {
  name: "Siddhartha Chatterjee",
  coreLine: "Design, build and AI under one roof.",
  skipLink: "Skip to content",
  meta: {
    title: "Siddhartha Chatterjee · Senior Full-Stack Engineer",
    description:
      "Design, build and AI under one roof. 9+ years shipping React and Next.js products, from enterprise platforms to AI agents. Kolkata, remote.",
  },
  nav: {
    label: "Main",
    brand: "Siddhartha",
    links: [
      { label: "Work", href: "#work" },
      { label: "How I work", href: "#how" },
      { label: "Reviews", href: "#reviews" },
      { label: "Experience", href: "#experience" },
    ],
    cta: { label: "Let's talk", href: "#contact" },
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  footer: {
    copyright: "© 2026 Siddhartha Chatterjee",
    built: "Built with Next.js, deployed on Cloudflare",
    backToTop: { label: "Back to top ↑", href: "#top" },
    privacy: { label: "Privacy", href: "/privacy" },
  },
});
