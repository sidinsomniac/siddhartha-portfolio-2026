// POST /api/contact: checks a contact-form message and emails it to Siddhartha through Resend.
//
// Spam protection without a third-party widget: a same-origin check, a hidden honeypot field, a
// minimum time on the page, and a per-IP rate limit. Bots that trip the honeypot or the timer get a
// normal-looking success, so they learn nothing.

export type ContactEnv = {
  /** Resend API key, set as a Worker secret. Without it the endpoint answers 503. */
  RESEND_API_KEY?: string;
  /** Where messages go. A plain var: the address is already public on the site. */
  CONTACT_TO?: string;
  /** Workers rate-limit binding; optional so local dev and tests work without it. */
  CONTACT_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

export type ContactInput = { name: string; email: string; message: string; intent: "hiring" | "project" | null };
export type Field = "name" | "email" | "message";

const MAX_BODY = 16 * 1024;
const MIN_ELAPSED_MS = 3000;
const LIMITS = { name: 100, email: 254, message: 5000 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INTENT_LABEL = { hiring: "Hiring", project: "Project" } as const;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/** Field-level checks, shared in spirit with the form's own: returns the fields that fail. */
export function invalidFields(v: Record<string, unknown>): Field[] {
  const bad: Field[] = [];
  const str = (k: Field) => (typeof v[k] === "string" ? (v[k] as string).trim() : "");
  if (!str("name") || str("name").length > LIMITS.name) bad.push("name");
  if (!EMAIL.test(str("email")) || str("email").length > LIMITS.email) bad.push("email");
  if (!str("message") || str("message").length > LIMITS.message) bad.push("message");
  return bad;
}

/** Strip characters that could break an email header (the name goes into the subject). */
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").trim();

export function composeEmail(input: ContactInput, to: string) {
  const kind = input.intent ? INTENT_LABEL[input.intent] : "Message";
  return {
    from: "Portfolio contact form <onboarding@resend.dev>",
    to: [to],
    reply_to: input.email,
    subject: oneLine(`[Portfolio] ${kind} from ${input.name}`).slice(0, 200),
    text: [`From: ${input.name} <${input.email}>`, `About: ${kind}`, "", input.message].join("\n"),
  };
}

export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { allow: "POST", "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }

  // Same origin only: the form is the only intended caller.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) return json({ error: "Forbidden" }, 403);

  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Expected JSON" }, 415);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "Too large" }, 413);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  // Honeypot filled, or sent faster than a person can type: pretend it worked.
  const elapsed = typeof body.elapsed === "number" ? body.elapsed : 0;
  if ((typeof body.website === "string" && body.website !== "") || elapsed < MIN_ELAPSED_MS) {
    return json({ ok: true }, 200);
  }

  const fields = invalidFields(body);
  if (fields.length) return json({ error: "Invalid", fields }, 400);

  if (env.CONTACT_LIMITER) {
    const key = request.headers.get("cf-connecting-ip") ?? "unknown";
    const { success } = await env.CONTACT_LIMITER.limit({ key });
    if (!success) return json({ error: "Too many messages" }, 429);
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json({ error: "Sending isn't set up" }, 503);

  const intent = body.intent === "hiring" || body.intent === "project" ? body.intent : null;
  const input: ContactInput = {
    name: oneLine(String(body.name)),
    email: String(body.email).trim(),
    message: String(body.message).trim(),
    intent,
  };

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify(composeEmail(input, env.CONTACT_TO)),
  }).catch(() => null);

  if (!sent?.ok) {
    // Logged for Workers observability; never echoed to the visitor.
    console.error("contact: Resend failed", sent?.status ?? "network", sent ? await sent.text().catch(() => "") : "");
    return json({ error: "Couldn't send" }, 502);
  }
  return json({ ok: true }, 200);
}
