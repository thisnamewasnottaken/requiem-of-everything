import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { findDecision, isGuarded } from "./architecture-guard.mjs";

const record = "docs/adr/0002-record-a-decision.md";
const adr = "# Preserve route mapping\n\n## Status\n\nProposed\n\n## Decision outcome\n\nKeep the old alias.\n";
const change = (path, status = "M") => ({ status, path });

test("models, principles, deps, entrypoints and runtime boundaries are guarded", () => {
  for (const path of [
    "docs/architecture/current-state.calm.json",
    "docs/principles/README.md",
    "docs/architecture/generated/arc42.md",
    "docs/architecture/templates/index.md",
    ".github/scripts/architecture-docs.mjs",
    ".github/scripts/spec-evidence.mjs",
    ".specify/memory/constitution.md",
    ".specify/templates/spec-template.md",
    "specs/001-clean-room-rebuild/spec.md",
    "AGENTS.md",
    "package-lock.json",
    ".github/workflows/deploy.yml",
    ".github/workflows/browser-check.yml",
    ".github/scripts/versions-manifest.mjs",
    "versions.json",
    "legacy/v1/index.html",
    "src/stores/useTimelineStore.ts",
    "public/common/sound.js",
  ]) assert.equal(isGuarded(change(path)), true, path);
  assert.equal(isGuarded(change("public/new-route.html", "A")), true);
  assert.equal(isGuarded(change("public/hall.html", "D")), true);
  assert.equal(isGuarded(change(record, "D")), true);
});

test("routine component and content changes are not automatically guarded", () => {
  for (const path of [
    "src/components/ComposerCard/ComposerCard.tsx",
    "src/data/composers.json",
    "public/hall.html",
    "public/common/locales/fr-FR.js",
    "docs/specs/features/rebuild-v2.md",
    "specs/042-feature/spec.md",
  ]) assert.equal(isGuarded(change(path)), false, path);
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
