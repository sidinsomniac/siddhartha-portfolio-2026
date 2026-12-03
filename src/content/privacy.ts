import { parseContent, Privacy } from "./schema.ts";

// Approved by Siddhartha on 3 Dec 2026 (critique F9). The bracketed items wait for M3, when the
// form starts sending, and keep the strict build from shipping this page until they're filled in.
export const privacy = parseContent("privacy", Privacy, {
  meta: {
    title: "Privacy · Siddhartha Chatterjee",
    description: "What happens to the details you send through the contact form, and what this site does and doesn't collect.",
  },
  kicker: "Privacy",
  title: "How I handle your message",
  paragraphs: [
    "When you send the contact form, I receive your name, your email address, your message and the option you picked. I use them only to reply to you. I don't add you to a mailing list, and I don't share or sell your details.",
    "Messages are delivered by [email delivery service, chosen in M3] and kept in my inbox.",
    "This site sets no cookies and runs no analytics. It's hosted on Cloudflare, which handles standard request data, such as IP addresses, to serve and protect the site.",
    "The intro video loads from YouTube's privacy-enhanced player only after you press “Watch the intro”. From then on, YouTube's own privacy policy applies.",
  ],
  deletion: {
    text: "To have your message deleted, email",
    email: { label: "chatterjeesid1993@gmail.com", href: "mailto:chatterjeesid1993@gmail.com" },
    end: ".",
  },
  updated: "Last updated [date]",
  back: { label: "Back to the home page", href: "/" },
});
