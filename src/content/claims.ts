// The claims guard. portfolio-plan.md §2 is the only source of numbers; these phrasings must
// never appear anywhere in the site's content.
export const BANNED: { pattern: RegExp; why: string }[] = [
  { pattern: /\b50\s*\+\s*(projects|clients)/i, why: "no source for 50+ projects/clients" },
  { pattern: /\b1[05]\s*\+?\s*years?\b/i, why: "experience is 9+ years" },
  { pattern: /\bten[- ]years?\b/i, why: "experience is 9+ years" },
  { pattern: /fin-?tech/i, why: "no FinTech claim" },
  { pattern: /payment engines?/i, why: "no payment-engine claim" },
  { pattern: /bug[- ]free|zero defects/i, why: "no bug-free claim" },
  { pattern: /millions? of users/i, why: "no millions-of-users claim" },
];

/** A user or traffic figure. AskDisha must never carry one. */
const USER_FIGURE = /\d[\d,.]*\s*[km]?\+?\s*(users|people|daily|monthly|conversations|queries)/i;

export function claimViolations(text: string): string[] {
  const found = BANNED.filter((b) => b.pattern.test(text)).map((b) => `${b.why}: "${text}"`);
  if (/disha/i.test(text) && USER_FIGURE.test(text) && !/GST|KSRTC|NPCI/.test(text))
    found.push(`AskDisha gets no user figure: "${text}"`);
  return found;
}

/** Every string inside a content value, for scanning. */
export function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}
