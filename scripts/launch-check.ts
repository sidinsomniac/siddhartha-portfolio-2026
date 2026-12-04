// Gate for production deploys (main → workers.dev). Previews may show [placeholders]; production may not.
//   1. NDA scan (scripts/nda.ts)
//   2. next build with CONTENT_STRICT=1: any [placeholder] left in src/content fails the build
//   3. the built HTML in out/ holds no [placeholder] in its text or attributes
// Link check and the claims scan over out/ join in M4 (task 4.8).
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { PLACEHOLDER_PATTERN } from "../src/content/schema.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const OUT = join(ROOT, "out");
const GLOBAL = new RegExp(PLACEHOLDER_PATTERN.source, "g");

/** Placeholders a visitor could see: page text and attribute values, not scripts or styles. */
export function placeholdersInHtml(html: string): string[] {
  const visible = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const attributes = [...visible.matchAll(/=\s*"([^"]*)"/g)].map((m) => m[1] ?? "");
  const text = visible.replace(/<[^>]*>/g, " ");
  return [text, ...attributes].flatMap((s) => s.match(GLOBAL) ?? []);
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return htmlFiles(path);
    return e.name.endsWith(".html") ? [path] : [];
  });
}

function run(step: string, command: string, args: string[], env: NodeJS.ProcessEnv = process.env) {
  console.log(`\nlaunch-check: ${step}`);
  // npm is a .cmd shim on Windows, so it needs a shell there (node itself must not: its path has spaces).
  const shell = command === "npm" && process.platform === "win32";
  const r = spawnSync(command, args, { cwd: ROOT, env, stdio: "inherit", shell });
  if (r.status !== 0) {
    console.error(`launch-check: ${step} failed`);
    process.exit(r.status ?? 1);
  }
}

function main() {
  run("NDA scan", process.execPath, ["scripts/nda.ts"]);
  run("strict build (no placeholders in content)", "npm", ["run", "build"], { ...process.env, CONTENT_STRICT: "1" });

  console.log("\nlaunch-check: placeholders in out/");
  const found = htmlFiles(OUT).flatMap((file) =>
    placeholdersInHtml(readFileSync(file, "utf8")).map((p) => `${relative(ROOT, file)}: ${p}`),
  );
  if (found.length > 0) {
    console.error(`launch-check: ${found.length} placeholder(s) in the built site:`);
    for (const f of found) console.error(`  ${f}`);
    process.exit(1);
  }
  console.log("launch-check: passed, safe to deploy to production");
}

if (import.meta.main) main();
