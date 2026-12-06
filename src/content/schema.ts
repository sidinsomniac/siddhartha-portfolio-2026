// Zod schemas for every piece of copy on the site. Content modules call parseContent(), so a
// missing field, a bad link or (in strict mode) a leftover [placeholder] fails the build.
import { z } from "zod";
import { isPlaceholder, PLACEHOLDER_PATTERN } from "./placeholder.ts";

// ---------- Placeholders ----------

export { isPlaceholder, PLACEHOLDER_PATTERN };

/** Paths (like `hero.ctas.resume.href`) of every string that still holds a placeholder. */
export function findPlaceholders(value: unknown, path = ""): string[] {
  if (typeof value === "string") return PLACEHOLDER_PATTERN.test(value) ? [path || "(root)"] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => findPlaceholders(v, `${path}[${i}]`));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => findPlaceholders(v, path ? `${path}.${k}` : k));
  return [];
}

/**
 * Validates one content module. With CONTENT_STRICT=1 (the production deploy) any remaining
 * [placeholder] is an error too.
 */
export function parseContent<S extends z.ZodType>(name: string, schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) throw new Error(`Invalid content in "${name}":\n${z.prettifyError(result.error)}`);
  if (process.env.CONTENT_STRICT === "1") {
    const found = findPlaceholders(result.data);
    if (found.length) throw new Error(`Placeholders left in "${name}": ${found.join(", ")}`);
  }
  return result.data;
}

// ---------- Primitives ----------

export const Text = z.string().trim().min(1);

/** Inline emphasis is written as **bold**; the markers must pair up. */
export const RichText = Text.refine((v) => (v.match(/\*\*/g)?.length ?? 0) % 2 === 0, "unbalanced ** markers");

/** A headline with at most one cyan word, which must appear in the text. */
export const Accented = z
  .object({ text: Text, accent: Text.optional() })
  .refine((v) => !v.accent || v.text.includes(v.accent), { message: "accent must be part of text", path: ["accent"] });

export const Href = Text.refine(
  (v) => isPlaceholder(v) || /^(https:\/\/|mailto:|\/(?!\/)|#)/.test(v),
  "href must start with https://, mailto:, /, # or be a [placeholder]",
);

export const Link = z.object({ label: Text, href: Href });

/** The 11-character id of a YouTube video URL (watch?v=, youtu.be/, embed/, shorts/), or null. */
export function youtubeId(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, "");
  const id =
    host === "youtu.be"
      ? u.pathname.slice(1)
      : host === "youtube.com" || host === "youtube-nocookie.com"
        ? u.pathname === "/watch"
          ? u.searchParams.get("v")
          : u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1]
        : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const YouTubeUrl = z.url({ protocol: /^https$/ }).refine((u) => youtubeId(u) !== null, "must be a YouTube video URL");

export const Ratio = z.string().regex(/^\d+ \/ \d+$/, 'ratio is written like "16 / 10"');

export const Glyph = z.enum(["✎", "✓", "</>", "⟶", "▦", "✦"]);

export const Image = z.object({
  kind: z.literal("image"),
  src: z.string().regex(/^\/media\/[a-z0-9-]+\.(jpg|png|webp|avif|svg)$/, "src is /media/<kebab-name>.<ext>"),
  alt: Text,
  ratio: Ratio,
  position: z.string().optional(),
});

export const Placeholder = z.object({
  kind: z.literal("placeholder"),
  label: Text.refine(isPlaceholder, "label must be [bracketed]"),
  ratio: Ratio,
});

export const Media = z.discriminatedUnion("kind", [Image, Placeholder]);

/** What sits in a card's preview slot. */
export const Visual = z.discriminatedUnion("kind", [
  Image,
  Placeholder,
  z.object({ kind: z.literal("pair"), layout: z.enum(["overlay", "phones"]), items: z.tuple([Media, Media]) }),
  z.object({ kind: z.literal("terminal"), lines: z.array(Text).min(1), result: Text }),
  z.object({ kind: z.literal("concept"), question: Text, footnote: Text }),
]);

export const SectionHeader = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  number: z.string().regex(/^\d{2}$/),
  kicker: Text,
  title: Accented,
  lede: Text.optional(),
});

// ---------- Site chrome ----------

export const Site = z.object({
  name: Text,
  coreLine: Text,
  skipLink: Text,
  meta: z.object({ title: Text.max(60), description: Text.max(155) }),
  nav: z.object({
    label: Text,
    brand: Text,
    links: z.array(Link).min(1),
    cta: Link,
    openMenu: Text,
    closeMenu: Text,
  }),
  footer: z.object({ copyright: Text, built: Text, backToTop: Link, privacy: Link }),
});

// ---------- Home sections ----------

export const Hero = z.object({
  kicker: Text,
  title: z.object({ lines: z.array(Text).min(1).max(3), accent: Text }),
  lede: Text,
  audiences: z.array(z.object({ label: Text, text: Text })).max(2),
  ctas: z.object({ primary: Link, secondary: Link, resume: Link }),
  /** The silent loop in the hero card. Poster shows first, when paused and under reduced motion. */
  reel: z.object({
    poster: Image,
    sources: z
      .array(
        z.object({
          src: z.string().regex(/^\/media\/[a-z0-9-]+\.(webm|mp4)$/, "src is /media/<kebab-name>.webm|mp4"),
          type: z.enum(["video/webm", "video/mp4"]),
        }),
      )
      .min(1)
      .refine((s) => s.every((v) => v.src.endsWith(v.type === "video/webm" ? ".webm" : ".mp4")), "type must match the file extension"),
    barLabel: Text,
    caption: Text,
    pause: Text,
    play: Text,
  }),
  /** The intro video on YouTube, loaded only when the visitor clicks. */
  intro: z.object({
    url: YouTubeUrl.optional(),
    button: Text,
    ariaLabel: Text,
    close: Text,
  }),
});

export const Stats = z.object({
  label: Text,
  items: z.array(z.object({ value: Text, star: z.boolean().default(false), label: Text })).min(1),
});

/** Where the work was done, kept apart from what shipped, so employers never read as clients. */
export const BuiltFor = z.object({
  label: Text,
  groups: z.array(z.object({ label: Text, items: z.array(Text).min(1) })).min(1),
});

const Status = z.object({ kind: z.enum(["live", "progress"]), label: Text });
const Metric = z.object({ value: Text, label: Text });

export const FeaturedProject = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  size: z.enum(["wide", "narrow", "full", "third"]),
  meta: Text,
  status: Status.optional(),
  barLabel: Text.optional(),
  visual: Visual.optional(),
  caption: Text.optional(),
  title: Text,
  summary: Text,
  chips: z.array(Text).max(7),
  highlight: Metric.optional(),
  metrics: z.array(Metric).max(6).optional(),
  link: Link.optional(),
  /** The live app, opened in a new tab. Only for projects that are hosted. */
  play: Link.optional(),
  note: Text.optional(),
});

export const MoreBuild = z.object({
  /** Set when the build has a case-study page. */
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  title: Text,
  meta: Text,
  summary: Text,
  visual: Visual,
  badge: Text.optional(),
  link: Link.optional(),
  note: Text.optional(),
});

export const Work = z.object({
  header: SectionHeader,
  featured: z.array(FeaturedProject).min(1),
  /** Label of the link from a card to its case-study page. */
  read: Text,
  /** Screen-reader suffix for links that open in a new tab. */
  newTab: Text,
  more: z.object({ title: Text, lede: Text, items: z.array(MoreBuild) }),
});

export const HowIWork = z.object({
  header: SectionHeader,
  steps: z.array(z.object({ glyph: Glyph, title: Text, text: Text, chips: z.array(Text) })).length(4),
  /** The staged problem line ("the Fix Moment") that settles into the calm heading. */
  fixMoment: Text,
  promises: z.object({ label: Text, items: z.array(Text).min(1) }),
  proof: RichText,
});

export const Reviews = z.object({
  header: SectionHeader,
  rating: Text,
  ratingLabel: Text,
  summary: Text,
  period: Text,
  quotes: z.array(z.object({ text: Text, by: Text, stars: z.number().int().min(1).max(5) })),
});

export const Experience = z.object({
  header: SectionHeader,
  tabsLabel: Text,
  roles: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        company: Text,
        companyFull: Text,
        title: Text,
        dates: Text,
        place: Text,
        summary: Text,
        bullets: z.array(z.object({ lead: Text.optional(), text: RichText })).min(1).max(6),
        chips: z.array(Text),
      }),
    )
    .min(1),
  education: Text,
});

/** A compact row at the foot of Experience. */
export const Credentials = z.object({
  label: Text,
  items: z.array(z.object({ issuer: Text, year: z.string().regex(/^\d{4}$/), title: Text })).min(1),
  all: Link,
});

export const Skills = z.object({
  header: SectionHeader,
  buckets: z.array(z.object({ title: Text, lead: Text, items: z.array(Text).min(1) })).min(1),
  /** How many items each bucket shows before its "+N more" disclosure. */
  shown: z.number().int().min(1),
  /** Disclosure label; {count} is replaced with the number of hidden items. */
  more: Text.refine((t) => t.includes("{count}"), "needs {count}"),
});

const Field = z.object({ label: Text, placeholder: Text });

export const Contact = z.object({
  header: SectionHeader,
  body: Text,
  person: z.object({ name: Text, location: Text, portrait: Media }),
  links: z.array(z.object({ label: Text, hint: Text, href: Href })).min(1),
  form: z.object({
    label: Text,
    legend: Text,
    intents: z.array(z.object({ value: z.enum(["hiring", "project"]), label: Text, placeholder: Text })).length(2),
    name: Field,
    email: Field,
    message: Field,
    defaultPlaceholder: Text,
    optional: Text,
    requiredNote: Text,
    submit: Text,
    sending: Text,
    success: Text.refine((v) => v.includes("{name}"), "success message must contain {name}"),
    error: Text,
    /** Shown under a field when it's missing or malformed. */
    fieldErrors: z.object({ name: Text, email: Text, message: Text }),
    /** Label of the hidden honeypot field; only bots and screen-reader-less parsers see it. */
    honeypot: Text,
    privacy: Link,
  }),
});

export type SiteContent = z.output<typeof Site>;

// ---------- Privacy page ----------

export const Privacy = z.object({
  meta: z.object({ title: Text.max(60), description: Text.max(155) }),
  kicker: Text,
  title: Text,
  paragraphs: z.array(Text).min(1),
  /** The closing line: how to have a message deleted, with the address as a link. */
  deletion: z.object({ text: Text, email: Link, end: z.string() }),
  updated: Text,
  back: Link,
});

// ---------- Case-study pages (/work/<slug>) ----------

/**
 * A box-and-arrow architecture diagram, drawn as SVG at build time. Nodes sit in columns (left to
 * right is the direction of flow) and optional rows. `note` says how far to trust it.
 */
export const Diagram = z
  .object({
    title: Text,
    note: z.enum(["From the code", "Planned", "Simplified"]),
    caption: Text,
    nodes: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          label: Text.max(18, "keep node labels to 18 characters so they fit the box"),
          detail: Text.max(22, "keep details to 22 characters so they fit the box").optional(),
          col: z.number().int().min(0).max(5),
          row: z.number().int().min(0).max(4),
          kind: z.enum(["client", "service", "data", "external", "ai"]).default("service"),
        }),
      )
      .min(2),
    edges: z.array(z.object({ from: Text, to: Text, label: Text.max(22).optional() })).min(1),
  })
  .superRefine((d, ctx) => {
    const ids = new Set(d.nodes.map((n) => n.id));
    if (ids.size !== d.nodes.length) ctx.addIssue({ code: "custom", message: "node ids must be unique", path: ["nodes"] });
    const cells = new Set(d.nodes.map((n) => `${n.col}:${n.row}`));
    if (cells.size !== d.nodes.length) ctx.addIssue({ code: "custom", message: "two nodes share a cell", path: ["nodes"] });
    d.edges.forEach((e, i) => {
      for (const end of ["from", "to"] as const)
        if (!ids.has(e[end])) ctx.addIssue({ code: "custom", message: `unknown node "${e[end]}"`, path: ["edges", i, end] });
    });
  });

const CaseBlock = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("gallery"), heading: Text, images: z.array(Image).min(1).max(6), caption: Text.optional() }),
  z.object({ kind: z.literal("metrics"), heading: Text, items: z.array(Metric).min(1).max(6) }),
  z.object({ kind: z.literal("prose"), heading: Text, paragraphs: z.array(RichText).min(1) }),
  z.object({ kind: z.literal("bullets"), heading: Text, lede: Text.optional(), items: z.array(RichText).min(1).max(8) }),
  z.object({ kind: z.literal("diagram"), heading: Text, diagram: Diagram }),
  z.object({ kind: z.literal("stack"), heading: Text, items: z.array(z.object({ name: Text, why: Text })).min(1) }),
  z.object({ kind: z.literal("flow"), heading: Text, steps: z.array(z.object({ title: Text, text: Text })).min(2).max(8) }),
]);

export const CaseStudy = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** Position in Previous / Next. */
  order: z.number().int().min(0),
  /** Drafts render in development and are left out of the production build. */
  draft: z.boolean().default(false),
  meta: z.object({ title: Text.max(60), description: Text.max(155) }),
  eyebrow: Text,
  title: Text,
  summary: Text,
  facts: z.array(z.object({ label: Text, value: Text })).min(1).max(5),
  hero: Image.extend({ caption: Text.optional() }).optional(),
  /** The live app, for projects that are hosted. */
  play: Link.optional(),
  chips: z.array(Text).max(10),
  blocks: z.array(CaseBlock).min(1),
  note: Text.optional(),
});

export const CaseChrome = z.object({
  kicker: Text,
  play: Text,
  prev: Text,
  next: Text,
  all: Link,
  cta: z.object({ title: Text, text: Text, action: Link }),
  diagramList: Text,
  diagramScroll: Text,
  enlarge: Text,
  close: Text,
  facts: Text,
  notes: z.object({ "From the code": Text, Planned: Text, Simplified: Text }),
});
