// Runs under node --test. Not type-checked: it mixes Node and Workers globals.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { composeEmail, handleContact, invalidFields } from "./contact.ts";

const URL_ = "http://localhost:8787/api/contact";
const good = { name: "Ada", email: "ada@example.com", message: "I need a dashboard.", intent: "project", website: "", elapsed: 9000 };
const post = (body, headers = {}) =>
  new Request(URL_, {
    method: "POST",
    headers: { origin: "http://localhost:8787", "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const env = { RESEND_API_KEY: "test-key", CONTACT_TO: "me@example.com" };

let sent;
const realFetch = globalThis.fetch;
beforeEach(() => {
  sent = [];
  globalThis.fetch = async (url, init) => {
    sent.push({ url, init, body: JSON.parse(init.body) });
    return new Response("{}", { status: 200 });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("a good message is emailed through Resend, with the visitor as reply-to", async () => {
  const res = await handleContact(post(good), env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, "https://api.resend.com/emails");
  assert.equal(sent[0].init.headers.authorization, "Bearer test-key");
  assert.equal(sent[0].body.reply_to, "ada@example.com");
  assert.deepEqual(sent[0].body.to, ["me@example.com"]);
  assert.equal(sent[0].body.subject, "[Portfolio] Project from Ada");
});

test("other origins, methods and content types are refused", async () => {
  assert.equal((await handleContact(post(good, { origin: "https://evil.example" }), env)).status, 403);
  assert.equal((await handleContact(new Request(URL_), env)).status, 405);
  assert.equal((await handleContact(post(good, { "content-type": "text/plain" }), env)).status, 415);
  assert.equal((await handleContact(post("{nope"), env)).status, 400);
  assert.equal((await handleContact(post("x".repeat(20000)), env)).status, 413);
  assert.equal(sent.length, 0);
});

test("bad fields come back by name, and nothing is sent", async () => {
  const res = await handleContact(post({ ...good, name: " ", email: "nope" }), env);
  assert.equal(res.status, 400);
  assert.deepEqual((await res.json()).fields, ["name", "email"]);
  assert.equal(sent.length, 0);
});

test("the honeypot and the speed check fake success without sending", async () => {
  for (const body of [{ ...good, website: "spam.example" }, { ...good, elapsed: 500 }]) {
    const res = await handleContact(post(body), env);
    assert.equal(res.status, 200);
  }
  assert.equal(sent.length, 0);
});

test("the rate limit answers 429", async () => {
  const limited = { ...env, CONTACT_LIMITER: { limit: async () => ({ success: false }) } };
  assert.equal((await handleContact(post(good), limited)).status, 429);
  assert.equal(sent.length, 0);
});

test("without a key it says sending isn't set up; a Resend failure is a 502", async () => {
  assert.equal((await handleContact(post(good), { CONTACT_TO: "me@example.com" })).status, 503);
  globalThis.fetch = async () => new Response("down", { status: 500 });
  const orig = console.error;
  console.error = () => {};
  try {
    assert.equal((await handleContact(post(good), env)).status, 502);
  } finally {
    console.error = orig;
  }
});

test("line breaks in the name can't reach the subject header", () => {
  const mail = composeEmail({ name: "Ada\r\nBcc: x@y.z", email: "a@b.co", message: "hi", intent: null }, "me@example.com");
  assert.doesNotMatch(mail.subject, /[\r\n]/);
});

test("invalidFields checks each field", () => {
  assert.deepEqual(invalidFields(good), []);
  assert.deepEqual(invalidFields({}), ["name", "email", "message"]);
  assert.deepEqual(invalidFields({ ...good, message: "x".repeat(5001) }), ["message"]);
});
