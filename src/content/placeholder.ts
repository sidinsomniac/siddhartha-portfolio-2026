// Placeholder helpers, kept apart from schema.ts so client components can use them without zod.

/** Anything in [square brackets] is a placeholder Siddhartha still has to fill. */
export const PLACEHOLDER_PATTERN = /\[[^\]\n]+\]/;
export const isPlaceholder = (s: string) => /^\[[^\]\n]+\]$/.test(s.trim());
