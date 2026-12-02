// NDA guard: fails when a client name from the denylist appears in anything that would be
// published (file contents, file names, commit messages).
//
// The denylist is never committed. It comes from the NDA_DENYLIST env var (CI secret), or
// from the git-ignored file .nda-denylist (one term per line, # for comments).
// Output never prints a term, only its number in the list: CI logs on a public repo are public.
//
//   node scripts/nda.ts                      working tree (tracked + untracked, not ignored) and all commit messages
//   node scripts/nda.ts --staged             staged files only (pre-commit hook)
//   node scripts/nda.ts --message-file <f>   one commit message (commit-msg hook)
//   node scripts/nda.ts --install-hooks      point git at .githooks (npm prepare)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
export const DENYLIST_FILE = ".nda-denylist";

export interface Entry {
  /** Where the text came from, e.g. a path or "commit abc1234 message". */
  where: string;
  text: string;
}

export interface Leak {
  where: string;
  /** 1-based line within the text, or 0 when the match is in the name itself. */
  line: number;
  /** 1-based position of the term in the denylist. */
  term: number;
}

/** Terms from a newline- or comma-separated list; blank lines and # comments are skipped. */
export function parseDenylist(text: string): string[] {
  return text
    .split("\n")
    .flatMap((line) => line.replace(/#.*$/, "").split(","))
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

/** Case-insensitive; spaces in a term also match "-", "_", "." or nothing ("Acme Co" ~ "acme-co", "AcmeCo"). */
export function termPattern(term: string): RegExp {
  const parts = term.split(/[\s_.-]+/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(parts.join("[\\s_.-]*"), "i");
}

export function findLeaks(entries: Entry[], terms: string[]): Leak[] {
  const patterns = terms.map(termPattern);
  const leaks: Leak[] = [];
  for (const { where, text } of entries) {
    patterns.forEach((p, i) => {
      if (p.test(where)) leaks.push({ where, line: 0, term: i + 1 });
    });
    const lines = text.split("\n");
    lines.forEach((line, n) => {
      patterns.forEach((p, i) => {
        if (p.test(line)) leaks.push({ where, line: n + 1, term: i + 1 });
      });
    });
  }
  return leaks;
}

export function formatLeak({ where, line, term }: Leak): string {
  return `${line ? `${where}:${line}` : `${where} (name)`} matches denylist term #${term}`;
}

function git(...args: string[]): string {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function list(output: string): string[] {
  return output.split("\0").filter(Boolean);
}

// Files are read as latin1 so binary files are scanned too (EXIF/XMP metadata in images, PDF text).
function readWorkingFile(path: string): string {
  return readFileSync(join(ROOT, path), "latin1");
}

function readStagedFile(path: string): string {
  return execFileSync("git", ["show", `:${path}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString("latin1");
}

export function loadTerms(env: Record<string, string | undefined> = process.env): string[] {
  if (env.NDA_DENYLIST?.trim()) return parseDenylist(env.NDA_DENYLIST);
  const file = join(ROOT, DENYLIST_FILE);
  if (existsSync(file)) return parseDenylist(readFileSync(file, "utf8"));
  return [];
}

function collect(argv: string[]): Entry[] {
  const messageAt = argv.indexOf("--message-file");
  if (messageAt !== -1) {
    const file = argv[messageAt + 1];
    if (!file) throw new Error("--message-file needs a path");
    return [{ where: "commit message", text: readFileSync(file, "utf8") }];
  }
  if (argv.includes("--staged")) {
    return list(git("diff", "--cached", "--name-only", "-z", "--diff-filter=ACMR")).map((where) => ({
      where,
      text: readStagedFile(where),
    }));
  }
  const files = list(git("ls-files", "-z", "--cached", "--others", "--exclude-standard"))
    .filter((p) => existsSync(join(ROOT, p)))
    .map((where) => ({ where, text: readWorkingFile(where) }));
  const messages = git("log", "--all", "--format=%h%x00%B%x01")
    .split("\x01")
    .map((c) => c.trim())
    .filter(Boolean)
    .map((c) => {
      const [sha = "", body = ""] = c.split("\0");
      return { where: `commit ${sha} message`, text: body };
    });
  return [...files, ...messages];
}

function installHooks() {
  try {
    git("rev-parse", "--git-dir");
  } catch {
    console.log("nda: not a git checkout, hooks not installed");
    return;
  }
  git("config", "core.hooksPath", ".githooks");
  console.log("nda: git hooks installed from .githooks");
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("--install-hooks")) return installHooks();

  if (git("ls-files", DENYLIST_FILE).trim()) {
    console.error(`nda: ${DENYLIST_FILE} is tracked by git. Remove it from the index (git rm --cached) at once.`);
    process.exit(1);
  }
  const terms = loadTerms();
  if (terms.length === 0) {
    console.error(
      `nda: no denylist. Create ${DENYLIST_FILE} (one client name per line) or set NDA_DENYLIST (the CI secret).`,
    );
    process.exit(1);
  }
  const entries = collect(argv);
  const leaks = findLeaks(entries, terms);
  if (leaks.length > 0) {
    console.error(`nda: ${leaks.length} match(es) of client names under NDA:`);
    for (const leak of leaks) console.error(`  ${formatLeak(leak)}`);
    process.exit(1);
  }
  console.log(`nda: ${entries.length} item(s) checked against ${terms.length} term(s), no matches`);
}

if (import.meta.main) main();
