// Cuts the silent hero loop out of the intro composite with ffmpeg (installed separately).
// The original never enters the repo; only the small encodes land in public/media.
//
//   node scripts/hero-reel.ts <source.mov> [--start 8] [--end 20]
//       → public/media/hero-reel.webm (VP9), hero-reel.mp4 (H.264), hero-reel-poster.webp
//   node scripts/hero-reel.ts <source.mov> --sheet <out.png> [--start 8] [--end 20]
//       → one frame per second tiled into a contact sheet, for review before encoding
import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const MEDIA = fileURLToPath(new URL("../public/media/", import.meta.url));
const MAX_BYTES = 1.5 * 1024 * 1024;
// The hero card renders at about 480 px wide; 2x for sharp screens, 16:9 like the card.
const SIZE = { w: 960, h: 540 };
const FIT = `scale=${SIZE.w}:${SIZE.h}:force_original_aspect_ratio=increase,crop=${SIZE.w}:${SIZE.h},fps=24`;

function arg(argv: string[], name: string, fallback?: string): string | undefined {
  const i = argv.indexOf(name);
  return i === -1 ? fallback : argv[i + 1];
}

function ffmpeg(args: string[]) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
  if (r.error) throw new Error(`ffmpeg not found on PATH (${r.error.message}). Install: winget install Gyan.FFmpeg`);
  if (r.status !== 0) throw new Error(`ffmpeg exited with ${r.status}`);
}

function main() {
  const argv = process.argv.slice(2);
  const source = argv[0];
  if (!source || source.startsWith("--")) {
    console.error("usage: node scripts/hero-reel.ts <source> [--start s] [--end s] [--sheet out.png]");
    process.exit(1);
  }
  const start = Number(arg(argv, "--start", "8"));
  const end = Number(arg(argv, "--end", "20"));
  const cut = ["-ss", String(start), "-to", String(end), "-i", source, "-an"];

  const sheet = arg(argv, "--sheet");
  if (sheet) {
    const n = Math.ceil(end - start);
    ffmpeg([...cut, "-vf", `fps=1,scale=480:-2,tile=4x${Math.ceil(n / 4)}`, "-frames:v", "1", sheet]);
    console.log(`hero-reel: contact sheet of ${n} frames → ${sheet}`);
    return;
  }

  const out = (f: string) => join(MEDIA, f);
  ffmpeg([...cut, "-vf", FIT, "-c:v", "libvpx-vp9", "-crf", "40", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", out("hero-reel.webm")]);
  ffmpeg([...cut, "-vf", FIT, "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out("hero-reel.mp4")]);
  ffmpeg(["-ss", String(start), "-i", source, "-vf", FIT, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", out("hero-reel-poster.webp")]);

  let over = false;
  for (const f of ["hero-reel.webm", "hero-reel.mp4", "hero-reel-poster.webp"]) {
    const size = statSync(out(f)).size;
    const tooBig = f.endsWith("webp") ? false : size > MAX_BYTES;
    over ||= tooBig;
    console.log(`hero-reel: ${f} ${(size / 1024).toFixed(0)} KB${tooBig ? "  ← over 1.5 MB, raise -crf" : ""}`);
  }
  if (over) process.exit(1);
}

if (import.meta.main) main();
