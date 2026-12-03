import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MEDIA = fileURLToPath(new URL("../public/media/", import.meta.url));
const MAX_VIDEO_BYTES = 1.5 * 1024 * 1024;

test("every video in public/media is 1.5 MB or less", () => {
  const videos = readdirSync(MEDIA).filter((f) => /\.(mp4|webm)$/.test(f));
  for (const file of videos) {
    const size = statSync(MEDIA + file).size;
    assert.ok(size <= MAX_VIDEO_BYTES, `${file} is ${(size / 1024 / 1024).toFixed(2)} MB`);
  }
});
