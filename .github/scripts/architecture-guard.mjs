import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const decisionRecord = /^docs\/adr\/\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const outcomePlaceholder = "Record the choice and rationale, or explain the explicit disposition when a guarded change leaves boundaries intact.";
const guardedDirectories = [
  ".github/scripts/architecture-guard",
  ".github/scripts/architecture-docs",
  ".github/scripts/versions-manifest",
  ".github/scripts/spec-evidence",
  ".specify/",
  "docs/architecture/",
  "docs/principles/",
  "specs/001-clean-room-rebuild/",
  "legacy/",
  "public/tools/",
  "public/v2/",
  "src/i18n/",
  "src/services/",
  "src/stores/",
];
const guardedFiles = new Set([
  ".github/workflows/architecture.yml",
  ".github/workflows/browser-check.yml",
  ".github/workflows/deploy.yml",
  "AGENTS.md",
  "CLAUDE.md",
  ".github/copilot-instructions.md",
  "ARCHITECTURE.md",
  "package.json",
  "package-lock.json",
  "public/samples/manifest.json",
  "src/App.tsx",
  "src/hooks/useData.ts",
  "src/main.tsx",
  "versions.json",
  "vite.config.ts",
]);

export function isGuarded({ status, path }) {
  return guardedFiles.has(path)
    || guardedDirectories.some((prefix) => path.startsWith(prefix))
    || (path.startsWith("public/common/") && !path.startsWith("public/common/locales/"))
    || (status !== "M" && /^public\/[^/]+\.html$/.test(path))
    || (status === "D" && decisionRecord.test(path));
}

function normalize(text) {
  return text.trim().replace(/\s+/g, " ");
}

function hasDecision(text) {
  const section = /^## Decision outcome[ \t]*\r?\n([\s\S]*)/m.exec(text)?.[1];
  const outcome = normalize(section?.split(/^## /m, 1)[0] ?? "");
  return /^# [^<\r\n]+\r?$/m.test(text)
    && /^## Status\s*\n\s*(Proposed|Accepted|Rejected|Superseded)\s*$/m.test(text)
    && Boolean(outcome)
    && !outcome.includes(outcomePlaceholder);
}

export function findDecision(changes, readBefore, readAfter) {
  const removed = changes
    .filter(({ status, path }) => status === "D" && decisionRecord.test(path))
    .map(({ path }) => normalize(readBefore(path)));

  return changes.find(({ status, path }) => {
    if (!decisionRecord.test(path) || !["A", "M"].includes(status)) return false;
    const text = readAfter(path);
    const normalized = normalize(text);
    if (status === "M" && normalized === normalize(readBefore(path))) return false;
    return hasDecision(text) && !removed.includes(normalized);
  })?.path;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

function commit(ref) {
  return git("rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`).trim();
}

function main([base, head, ...extra]) {
  if (!base || !head || extra.length) throw new Error("Usage: npm run architecture:guard -- <base> <head>");
  const tip = commit(head);
  const start = git("merge-base", commit(base), tip).trim();
  const fields = git("diff", "--no-ext-diff", "--no-renames", "--name-status", "-z", start, tip, "--").split("\0");
  fields.pop();
  const changes = [];
  for (let i = 0; i < fields.length; i += 2) changes.push({ status: fields[i], path: fields[i + 1] });

  const guarded = changes.filter(isGuarded);
  if (!guarded.length) {
    console.log("No guarded architecture changes.");
    return;
  }

  const record = findDecision(changes, (path) => git("show", `${start}:${path}`), (path) => git("show", `${tip}:${path}`));
  if (!record) {
    throw new Error([
      "Architecture-sensitive changes need a numbered ADR addition or update. See docs/adr/README.md.",
      ...guarded.map(({ path }) => `  ${path}`),
    ].join("\n"));
  }
  console.log(`Architecture decision record: ${record}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
