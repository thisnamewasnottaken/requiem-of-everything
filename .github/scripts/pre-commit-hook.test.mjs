import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { test } from "node:test";

const repoRoot = resolve(import.meta.dirname, "../..");
const hookPath = join(repoRoot, ".githooks", "pre-commit");

function git(cwd, args, env = process.env) {
  return execFileSync("git", args, {
    cwd,
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

test("pre-commit hook is tracked as executable with LF line endings", () => {
  const indexEntry = git(repoRoot, ["ls-files", "--stage", "--", ".githooks/pre-commit"]);
  assert.match(indexEntry, /^100755 /, `Expected 100755 mode in Git index, got: ${indexEntry}`);

  if (process.platform !== "win32") {
    const mode = statSync(hookPath).mode;
    assert.notEqual(mode & 0o111, 0, "Expected .githooks/pre-commit to be executable on disk");
  }

  const raw = readFileSync(hookPath, "utf8");
  assert.ok(raw.startsWith("#!/usr/bin/env bash\n"), "Expected bash shebang with LF ending");
  assert.equal(raw.includes("\r"), false, "Expected LF-only line endings in .githooks/pre-commit");

  const eolAttr = git(repoRoot, ["check-attr", "eol", "--", ".githooks/pre-commit"]);
  assert.match(eolAttr, /: eol: lf$/);
});

test("hooks:install configures Git to execute .githooks/pre-commit on commit", () => {
  const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));
  assert.equal(pkg.scripts["hooks:install"], "git config core.hooksPath .githooks");

  const tempDir = mkdtempSync(join(tmpdir(), "requiem-precommit-"));
  try {
    const binDir = join(tempDir, "bin");
    const logPath = join(tempDir, "invocations.log");
    mkdirSync(binDir, { recursive: true });
    mkdirSync(join(tempDir, ".githooks"), { recursive: true });
    mkdirSync(join(tempDir, "src"), { recursive: true });

    const tempHook = join(tempDir, ".githooks", "pre-commit");
    copyFileSync(hookPath, tempHook);
    if (process.platform !== "win32") {
      chmodSync(tempHook, 0o755);
    }

    const npmShim = join(binDir, "npm");
    writeFileSync(
      npmShim,
      [
        "#!/usr/bin/env bash",
        'printf "npm %s\\n" "$*" >> "$HOOK_TEST_LOG"',
        'if [[ "${FAIL_I18N:-0}" == "1" && "$*" == "run i18n:strict" ]]; then',
        "  exit 1",
        "fi",
        "",
      ].join("\n"),
      "utf8",
    );
    const npxShim = join(binDir, "npx");
    writeFileSync(
      npxShim,
      [
        "#!/usr/bin/env bash",
        'printf "npx %s\\n" "$*" >> "$HOOK_TEST_LOG"',
        "",
      ].join("\n"),
      "utf8",
    );
    if (process.platform !== "win32") {
      chmodSync(npmShim, 0o755);
      chmodSync(npxShim, 0o755);
    }

    git(tempDir, ["init", "-b", "main"]);
    git(tempDir, ["config", "user.name", "Test User"]);
    git(tempDir, ["config", "user.email", "test@example.com"]);
    git(tempDir, ["config", "core.hooksPath", ".githooks"]);
    assert.equal(git(tempDir, ["config", "--get", "core.hooksPath"]), ".githooks");

    const hookEnv = (extra = {}) => ({
      ...process.env,
      PATH: `${binDir}${delimiter}${process.env.PATH ?? ""}`,
      HOOK_TEST_LOG: logPath,
      CI: "",
      PRECOMMIT_TEST_SCOPE: "",
      ...extra,
    });

    const readLog = () => {
      const lines = readFileSync(logPath, "utf8").trim().split("\n").filter(Boolean);
      writeFileSync(logPath, "", "utf8");
      return lines;
    };

    writeFileSync(logPath, "", "utf8");

    // 1. Non-source file in fast mode: runs i18n:strict only.
    writeFileSync(join(tempDir, "README.md"), "hello\n", "utf8");
    git(tempDir, ["add", "README.md"]);
    git(tempDir, ["commit", "-m", "docs: add readme"], hookEnv());
    assert.deepEqual(readLog(), ["npm run i18n:strict"]);

    // 2. Staged src/ file in fast mode: runs i18n:strict and related Vitest tests.
    writeFileSync(join(tempDir, "src", "example.ts"), "export const x = 1;\n", "utf8");
    git(tempDir, ["add", "src/example.ts"]);
    git(tempDir, ["commit", "-m", "feat: add example"], hookEnv());
    assert.deepEqual(readLog(), [
      "npm run i18n:strict",
      "npx vitest related --run --passWithNoTests src/example.ts",
    ]);

    // 3. Full scope runs full unit test suite even for non-source files.
    writeFileSync(join(tempDir, "NOTES.md"), "notes\n", "utf8");
    git(tempDir, ["add", "NOTES.md"]);
    git(
      tempDir,
      ["commit", "-m", "docs: add notes"],
      hookEnv({ PRECOMMIT_TEST_SCOPE: "full" }),
    );
    assert.deepEqual(readLog(), ["npm run i18n:strict", "npm run test:run"]);

    // 4. Failing i18n:strict blocks the commit.
    writeFileSync(join(tempDir, "BLOCKED.md"), "blocked\n", "utf8");
    git(tempDir, ["add", "BLOCKED.md"]);
    assert.throws(() => {
      git(tempDir, ["commit", "-m", "docs: blocked"], hookEnv({ FAIL_I18N: "1" }));
    });
    assert.deepEqual(readLog(), ["npm run i18n:strict"]);

    // 5. Direct invocation from a subdirectory still resolves repo root.
    if (process.platform === "win32") {
      execFileSync("bash", [tempHook], {
        cwd: join(tempDir, "src"),
        env: hookEnv(),
        encoding: "utf8",
      });
    } else {
      execFileSync(tempHook, [], {
        cwd: join(tempDir, "src"),
        env: hookEnv(),
        encoding: "utf8",
      });
    }
    assert.deepEqual(readLog(), ["npm run i18n:strict"]);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});
