import { test } from "node:test";
import assert from "node:assert/strict";
import { placeholdersInHtml } from "./launch-check.ts";

test("placeholders in page text and attributes are found", () => {
  const html = `<main><h2>Stack: [confirm stack]</h2><img alt="[IMG 1:1]" src="/x.jpg"><a href="[CAL link]">Book</a></main>`;
  assert.deepEqual(placeholdersInHtml(html), ["[confirm stack]", "[IMG 1:1]", "[CAL link]"]);
});

test("brackets inside scripts, styles and comments are ignored", () => {
  const html = `<script>self.__next_f.push([1,"[\\"$\\",\\"main\\"]"])</script><style>a[href]{color:red}</style><!-- [note] --><p>Clean</p>`;
  assert.deepEqual(placeholdersInHtml(html), []);
});
