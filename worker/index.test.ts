// Runs under node --test. Not type-checked: it mixes Node and Workers globals.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.ts";

const assets = { fetch: async () => new Response("static", { status: 200 }) };
const env = { ASSETS: assets, SITE_ORIGIN: "http://localhost:8787" };
const call = (path, init) => worker.fetch(new Request(`http://localhost:8787${path}`, init), env, {});

test("unknown /api routes return a JSON 404", async () => {
  const res = await call("/api/nope", { method: "POST" });
  assert.equal(res.status, 404);
  assert.match(res.headers.get("content-type"), /application\/json/);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.deepEqual(await res.json(), { error: "Not found" });
});

test("everything else is handed to the static assets", async () => {
  const res = await call("/privacy");
  assert.equal(await res.text(), "static");
});
