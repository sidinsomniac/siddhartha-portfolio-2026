import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTokens, renderCss, TOKENS_CSS } from "./tokens.ts";
import { contrast } from "./contrast.ts";

const tokens = loadTokens();
const color = Object.fromEntries(tokens.color.tokens.map((c) => [c.name, c.value]));
const hex = (name: string) => {
  const v = color[name];
  assert.ok(v, `missing colour token ${name}`);
  return v;
};

test("generated tokens.css is up to date", () => {
  assert.equal(readFileSync(TOKENS_CSS, "utf8"), renderCss(tokens));
});

test("every token becomes a custom property", () => {
  const css = renderCss(tokens);
  const names = [
    ...tokens.color.tokens,
    ...tokens.spacing.tokens,
    ...tokens.radius.tokens,
    ...tokens.shadow.tokens,
    ...tokens.glitch.tokens,
  ].map((t) => t.name);
  for (const name of names) assert.match(css, new RegExp(`--${name}: `), name);
  for (const group of tokens.type.groups)
    for (const s of group.styles) assert.match(css, new RegExp(`--type-${s.name}-size: ${s.fontSize};`));
});

// Text colours the site may use for body-size text, on every surface it may sit on.
const TEXT = ["ink", "ink-soft", "ink-muted", "cyan", "cyan-light", "red-soft", "green", "star"];
const SURFACES = ["bg", "bg-deep", "surface", "surface-raised", "surface-sunken", "panel"];

for (const fg of TEXT)
  for (const bg of SURFACES)
    test(`${fg} on ${bg} meets 4.5:1`, () => {
      const ratio = contrast(hex(fg), hex(bg));
      assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
    });

test("text on filled surfaces meets 4.5:1", () => {
  assert.ok(contrast(hex("on-cyan"), hex("cyan")) >= 4.5, "on-cyan on cyan");
  assert.ok(contrast(hex("ink"), hex("cyan-deep")) >= 4.5, "ink on cyan-deep");
});

test("ink-faint fails 4.5:1, so it stays decorative", () => {
  assert.ok(contrast(hex("ink-faint"), hex("bg")) < 4.5);
});
