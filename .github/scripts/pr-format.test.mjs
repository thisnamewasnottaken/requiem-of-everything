import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { isProseOnly, validatePr } from "./pr-format.mjs";

const summary = "## Summary\n\nClarify the contributor instructions.";
const pr = { title: "docs(contributing): clarify setup", body: summary };

test("prose-only PRs need only a populated Summary and a conventional title", () => {
  const paths = ["README.md", "docs/history/README.md"];
  assert.deepEqual(validatePr(pr, paths), []);
  assert.deepEqual(validatePr({ ...pr, title: "Clarify setup" }, paths), [
    "Use a Conventional Commits title, for example: docs: explain the data model.",
  ]);
  for (const body of [
    null,
    "## Summary\n<!-- Add summary here -->",
    summary.replace("##", "#<!-- comment -->#"),
    "```md\n" + summary + "\n```",
  ]) {
    assert.deepEqual(validatePr({ ...pr, body }, paths), ["Missing or empty template sections: Summary."]);
  }
});

test("product, architecture, decision and other non-prose paths use the full format", () => {
  assert.equal(isProseOnly([]), false);
  for (const path of [
    "src/App.tsx",
    "public/hall.html",
    "public/data/README.md",
    "legacy/v1/README.md",
    "docs/history/example.js",
    ".github/workflows/pr-format.yml",
    "docs/architecture/current-state.calm.json",
    "docs/architecture/generated/arc42.md",
    "docs/adr/0019-record-a-decision.md",
    "docs/specs/features/rebuild-v2.md",
    "docs/design-input-pack/v2/README.md",
    "docs/principles/README.md",
    "docs/rebuild/README.md",
    "specs/001-clean-room-rebuild/spec.md",
    "AGENTS.md",
    "ARCHITECTURE.md",
    "CLAUDE.md",
    "DATA_SCHEMA.md",
  ]) {
    const paths = ["README.md", path];
    assert.equal(isProseOnly(paths), false, path);
    assert.deepEqual(validatePr(pr, paths), [
      "Missing or empty template sections: Change type, Specs and ADRs, Architecture impact, Verification and evidence, UI acceptance, Credits.",
    ], path);
  }
});

test("the full format still requires actual evidence in addition to template placeholders", () => {
  const body = [
    summary,
    "## Change type\nFix",
    "## Specs and ADRs\nLinked the affected spec.",
    "## Architecture impact\nNo runtime changes.",
    "## Verification and evidence\nWorkflow tests passed.",
    "## UI acceptance\n<!-- No UI change? Write N/A and why. -->\n- [ ] Verify layout.\nSee the [UI acceptance checklist](example) for details.",
    "## Credits\nNo new sources.",
  ].join("\n\n");
  const paths = ["src/App.tsx"];
  assert.deepEqual(validatePr({ ...pr, body }, paths), ["Missing or empty template sections: UI acceptance."]);
  assert.deepEqual(validatePr({ ...pr, body: body.replace("- [ ] Verify layout.", "N/A — internal fix.") }, paths), []);
});

test("the workflow compares the PR commits from their merge base and checks both rename paths", t => {
  const cwd = mkdtempSync(join(tmpdir(), "pr-format-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", [
    "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args,
  ], { cwd, encoding: "utf8" }).trim();
  git("init", "-q", "-b", "main");
  writeFileSync(join(cwd, "AGENTS.md"), "Repository instructions\n");
  git("add", "AGENTS.md");
  git("commit", "-qm", "Initial commit");
  git("switch", "-qc", "prose");
  writeFileSync(join(cwd, "README.md"), "Prose\n");
  git("add", "README.md");
  git("commit", "-qm", "Add prose");
  git("switch", "-q", "main");
  writeFileSync(join(cwd, "product.js"), "export {};\n");
  git("add", "product.js");
  git("commit", "-qm", "Change product only on the base branch");
  const base = git("rev-parse", "HEAD");
  git("switch", "-q", "prose");

  const eventPath = join(cwd, "event.json");
  const script = fileURLToPath(new URL("./pr-format.mjs", import.meta.url));
  function runCheck() {
    writeFileSync(eventPath, JSON.stringify({
      pull_request: { ...pr, base: { sha: base }, head: { sha: git("rev-parse", "HEAD") } },
    }));
    return spawnSync(process.execPath, [script], {
      cwd, env: { ...process.env, GITHUB_EVENT_PATH: eventPath }, encoding: "utf8",
    });
  }

  const prose = runCheck();
  assert.equal(prose.status, 0, prose.stderr);
  git("mv", "AGENTS.md", "instructions.md");
  git("commit", "-qm", "Move protected instructions into a prose path");
  const renamed = runCheck();
  assert.equal(renamed.status, 1);
  assert.match(renamed.stderr, /Missing or empty template sections: Change type, Specs and ADRs/);
});
