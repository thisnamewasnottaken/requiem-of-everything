import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { findDecision, isGuarded } from "./architecture-guard.mjs";

const record = "docs/adr/0002-record-a-decision.md";
const adr = "# Preserve route mapping\n\n## Status\n\nProposed\n\n## Decision outcome\n\nKeep the old alias.\n";
const change = (path, status = "M") => ({ status, path });

test("canonical architecture, static deployment and edition boundaries are guarded", () => {
  for (const path of [
    "docs/architecture/current-state.calm.json",
    ".specify/memory/constitution.md",
    "package.json",
    "vite.config.ts",
    ".github/workflows/deploy.yml",
    ".github/scripts/pages-dist.mjs",
    ".github/scripts/versions-manifest.mjs",
    "versions.json",
  ]) assert.equal(isGuarded(change(path)), true, path);
});

test("changes to compatibility aliases and to published HTML route files are guarded", () => {
  for (const path of ["public/v2/index.html", "public/v2/archive/hall/index.html", "public/v2/redirect.js"]) {
    for (const status of ["A", "D", "M"]) {
      assert.equal(isGuarded(change(path, status)), true, `${status} ${path}`);
    }
  }
  for (const path of ["public/hall.html", "legacy/v1/index.html", "legacy/v3/explore/index.html"]) {
    for (const status of ["A", "D", "T"]) {
      assert.equal(isGuarded(change(path, status)), true, `${status} ${path}`);
    }
    assert.equal(isGuarded(change(path)), false, path);
  }
  assert.equal(isGuarded(change("public/common/example.html", "A")), false);
  assert.equal(isGuarded(change("legacy/notes/index.html", "A")), false);
});

test("numbered ADR deletion remains guarded", () => {
  assert.equal(isGuarded(change(record, "D")), true);
  assert.equal(isGuarded(change(record)), false);
  assert.equal(isGuarded(change("docs/adr/template.md", "D")), false);
});

test("routine component, content and tooling changes are not automatically guarded", () => {
  for (const path of [
    "src/components/ComposerCard/ComposerCard.tsx",
    "src/data/composers.json",
    "src/App.tsx",
    "src/main.tsx",
    "src/hooks/useData.ts",
    "src/stores/useTimelineStore.ts",
    "src/services/WikipediaService.ts",
    "src/i18n/index.ts",
    "public/common/sound.js",
    "public/common/data.js",
    "public/common/style.css",
    "public/common/locales/fr-FR.js",
    "public/samples/manifest.json",
    "public/tools/build-locales.mjs",
    "legacy/v1/style.css",
    "public/v2/icon.svg",
    "package-lock.json",
    "AGENTS.md",
    "docs/principles/README.md",
    "docs/architecture/generated/arc42.md",
    "docs/architecture/templates/index.md",
    ".github/scripts/architecture-docs.mjs",
    ".github/scripts/architecture-guard.mjs",
    ".github/scripts/pages-dist.test.mjs",
    ".github/scripts/versions-manifest.test.mjs",
    ".github/scripts/spec-evidence.mjs",
    ".github/workflows/architecture.yml",
    ".github/workflows/browser-check.yml",
    ".specify/templates/spec-template.md",
    "specs/001-clean-room-rebuild/spec.md",
    "docs/specs/features/rebuild-v2.md",
    "specs/042-feature/spec.md",
  ]) {
    for (const status of ["A", "D", "M"]) {
      assert.equal(isGuarded(change(path, status)), false, `${status} ${path}`);
    }
  }
});

test("accepts a new or substantively changed numbered ADR", () => {
  assert.equal(findDecision([change(record, "A")], () => "", () => adr), record);
  assert.equal(findDecision([change(record)], () => adr, () => adr.replace("old", "published")), record);
});

test("rejects deleted, renamed, whitespace-only, template and incomplete records", () => {
  assert.equal(findDecision([change(record, "D")], () => adr, () => ""), undefined);
  assert.equal(findDecision([
    change(record, "D"), change("docs/adr/0003-new-name.md", "A"),
  ], () => adr, () => adr), undefined);
  assert.equal(findDecision([change(record)], () => adr, () => adr + "\n"), undefined);
  assert.equal(findDecision([change("docs/adr/template.md")], () => "", () => adr), undefined);
  assert.equal(findDecision([change(record, "A")], () => "", () => adr.replace("Keep the old alias.", "")), undefined);
});

test("rejects a copied ADR template with an unfilled decision outcome", () => {
  const template = readFileSync(new URL("../../docs/adr/template.md", import.meta.url), "utf8");
  const draft = template.replace("# <Decision title>", "# Preserve route mapping");
  assert.equal(findDecision([change(record, "A")], () => "", () => draft), undefined);
  const wrappedDraft = draft.replace("choice and rationale", "choice and\nrationale");
  assert.equal(findDecision([change(record, "A")], () => "", () => wrappedDraft), undefined);
});
