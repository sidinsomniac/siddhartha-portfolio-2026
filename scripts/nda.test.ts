import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DENYLIST_FILE, findLeaks, formatLeak, loadTerms, parseDenylist, termPattern } from "./nda.ts";

// Fake names only: the real list never lives in the repo.
const TERMS = ["Acme Widgets", "Globex"];

test("the denylist accepts lines, commas and comments", () => {
  assert.deepEqual(parseDenylist("# clients, one per line\nAcme Widgets\n\n  Globex , Initech # old, gone\n"), [
    "Acme Widgets",
    "Globex",
    "Initech",
  ]);
});

test("terms match regardless of case and separators", () => {
  const p = termPattern("Acme Widgets");
  for (const hit of ["acme widgets", "ACME-WIDGETS", "acme_widgets", "AcmeWidgets", "acme.widgets"])
    assert.ok(p.test(hit), hit);
  assert.ok(!p.test("acme gadgets"));
  assert.ok(termPattern("a.b (c)").test("A.B (C)"), "regex characters are escaped");
});

test("leaks are found in contents and in names, with line numbers", () => {
  const leaks = findLeaks(
    [
      { where: "src/content/site.ts", text: "line one\nBuilt for globex\n" },
      { where: "public/media/acme-widgets-shot.jpg", text: "ÿØbinary" },
      { where: "src/clean.ts", text: "nothing here" },
    ],
    TERMS,
  );
  assert.deepEqual(leaks, [
    { where: "src/content/site.ts", line: 2, term: 2 },
    { where: "public/media/acme-widgets-shot.jpg", line: 0, term: 1 },
  ]);
});

test("reports never print the term itself", () => {
  const line = formatLeak({ where: "src/a.ts", line: 3, term: 1 });
  assert.equal(line, "src/a.ts:3 matches denylist term #1");
  assert.ok(!TERMS.some((t) => line.toLowerCase().includes(t.toLowerCase())));
});

test("NDA_DENYLIST (the CI secret) wins over the local file", () => {
  assert.deepEqual(loadTerms({ NDA_DENYLIST: "Acme Widgets\nGlobex" }), TERMS);
});

test("the local denylist file is git-ignored", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const out = execFileSync("git", ["check-ignore", DENYLIST_FILE], { cwd: root, encoding: "utf8" });
  assert.equal(out.trim(), DENYLIST_FILE);
});
