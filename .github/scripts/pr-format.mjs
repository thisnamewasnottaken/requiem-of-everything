import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const conventional = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([A-Za-z0-9][A-Za-z0-9._/-]*\))?!?: \S.*$/;
const fullSections = ["Summary", "Change type", "Specs and ADRs", "Architecture impact", "Verification and evidence", "UI acceptance", "Credits"];
const reservedRootDocs = new Set(["AGENTS.md", "ARCHITECTURE.md", "CLAUDE.md", "DATA_SCHEMA.md"]);
const reservedDocs = /^docs\/(adr|architecture|design-input-pack|principles|rebuild|specs)\//;

export function isProseOnly(paths) {
  return paths.length > 0 && paths.every(path => path.endsWith(".md") && (
    !path.includes("/") ? !reservedRootDocs.has(path) : path.startsWith("docs/") && !reservedDocs.test(path)
  ));
}

function parseSections(body) {
  const sections = new Map();
  let section;
  let fence;
  for (const line of (body ?? "").replace(/<!--[\s\S]*?-->/g, " ").split(/\r?\n/)) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker?.[1].startsWith(fence) && /^[ \t]*$/.test(marker[2])) {
        fence = undefined;
      } else if (section) {
        sections.set(section, sections.get(section) + line.trim());
      }
      continue;
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) {
      fence = marker[1];
      continue;
    }
    const heading = line.match(/^##[ \t]+(.+?)\s*$/);
    if (heading) {
      section = heading[1];
      if (!sections.has(section)) sections.set(section, "");
    } else if (section && !/^\s*(?:- \[ \]|See the \[UI acceptance checklist\])/.test(line)) {
      sections.set(section, sections.get(section) + line.trim());
    }
  }
  return sections;
}

export function validatePr({ title, body }, paths) {
  const required = isProseOnly(paths) ? ["Summary"] : fullSections;
  const sections = parseSections(body);
  const errors = [];
  if (!conventional.test(title)) errors.push("Use a Conventional Commits title, for example: docs: explain the data model.");
  const incomplete = required.filter(heading => !sections.get(heading));
  if (incomplete.length) errors.push("Missing or empty template sections: " + incomplete.join(", ") + ".");
  return errors;
}

function changedPaths(base, head) {
  if (![base, head].every(sha => typeof sha === "string" && /^[0-9a-f]{40}$/.test(sha))) {
    throw new Error("Expected base and head commit SHAs in the pull request event.");
  }
  const output = execFileSync("git", [
    "diff", "--no-ext-diff", "--no-renames", "--name-only", "-z", `${base}...${head}`, "--",
  ], { encoding: "utf8" });
  return output.split("\0").slice(0, -1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
    const errors = validatePr(pr, changedPaths(pr.base.sha, pr.head.sha));
    if (errors.length) {
      throw new Error(errors.join("\n"));
    }
    console.log("PR title and template sections are valid.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
