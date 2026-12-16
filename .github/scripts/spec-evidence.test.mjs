import assert from "node:assert/strict";
import { resolve } from "node:path";
import { test } from "node:test";
import {
  extractRequirementIds,
  isAutomatedEvidencePath,
  validateAllSpecs,
  validateFeatureEvidence,
} from "./spec-evidence.mjs";

const repoRoot = "/repo";
const featureDir = "/repo/specs/002-sample";
const existingFiles = new Set([
  resolve(repoRoot, "e2e/sample.spec.ts"),
  resolve(repoRoot, "public/tools/check-hall.mjs"),
  resolve(repoRoot, "docs/specs/features/rebuild-v2.md"),
  resolve(repoRoot, "CONTRIBUTING.md"),
]);
const fileExists = (path) => existingFiles.has(resolve(path));

const validSpec = `# Feature Specification: Sample

## Outcomes

| ID | Outcome |
| --- | --- |
| \`REQ-01\` | First outcome |

## Requirements

- **FR-001**: System MUST work offline.
- **SC-001**: Visitor completes task quickly.
`;

const validEvidence = `# Scenario-to-Evidence Mapping: Sample

## Scenario-to-evidence mapping

| ID | Requirement | Kind | Evidence | Notes |
| --- | --- | --- | --- | --- |
| \`REQ-01\` | First outcome | \`mixed\` | [sample.spec.ts](../../e2e/sample.spec.ts), \`manual:review-artifact#section\` | Automated flow plus manual review. |
| \`FR-001\` | Offline support | \`automated\` | [check-hall.mjs](../../public/tools/check-hall.mjs) | Checked by data validator. |
| \`SC-001\` | Visitor task | \`manual\` | \`manual:review-artifact\` | Unprompted visitor check. |

## Manual acceptance artifacts

| Artifact | Where it lives | What it proves |
| --- | --- | --- |
| \`manual:review-artifact\` | PR section ([checklist](../../CONTRIBUTING.md#ui-acceptance-checklist)) | Human-verified outcome. |
`;

test("extracts requirement IDs from tables, bullets, and numbered lists while ignoring code fences", () => {
  const markdown = `${validSpec}
1. **SC-002**: Numbered acceptance scenario.

\`\`\`markdown
- **FR-999**: Ignored example
1. **SC-999**: Ignored numbered example
\`\`\`
`;
  const { ids, duplicates } = extractRequirementIds(markdown);
  assert.deepEqual(ids, ["REQ-01", "FR-001", "SC-001", "SC-002"]);
  assert.deepEqual(duplicates, []);
});

test("recognizes automated test and validator paths and rejects prose docs", () => {
  assert.equal(isAutomatedEvidencePath("e2e/routing.spec.ts"), true);
  assert.equal(isAutomatedEvidencePath("src/__tests__/useData.test.ts"), true);
  assert.equal(isAutomatedEvidencePath(".github/scripts/spec-evidence.test.mjs"), true);
  assert.equal(isAutomatedEvidencePath("public/tools/check-i18n.mjs"), true);
  assert.equal(isAutomatedEvidencePath(".github/skills/i18n-completeness/scripts/check-and-fill.mjs"), true);
  assert.equal(isAutomatedEvidencePath("docs/specs/features/rebuild-v2.md"), false);
  assert.equal(isAutomatedEvidencePath("src/App.tsx"), false);
});

test("accepts a complete, consistent scenario-to-evidence mapping", () => {
  const result = validateFeatureEvidence({
    featureDir,
    specMarkdown: validSpec,
    evidenceMarkdown: validEvidence,
    repoRoot,
    fileExists,
  });
  assert.deepEqual(result.errors, []);
  assert.equal(result.requirements, 3);
  assert.equal(result.automatedLinks, 2);
  assert.equal(result.manualArtifacts, 1);
});

test("reports missing mappings, orphan IDs, broken test links, non-test links, and unregistered artifacts", () => {
  const brokenEvidence = `# Scenario-to-Evidence Mapping: Sample

## Scenario-to-evidence mapping

| ID | Requirement | Kind | Evidence | Notes |
| --- | --- | --- | --- | --- |
| \`REQ-01\` | First outcome | \`automated\` | [missing.spec.ts](../../e2e/missing.spec.ts) | Missing file. |
| \`FR-001\` | Offline support | \`automated\` | [rebuild-v2.md](../../docs/specs/features/rebuild-v2.md) | Not a test file. |
| \`FR-999\` | Orphan | \`manual\` | \`manual:ghost-artifact\` | Not in spec or registry. |

## Manual acceptance artifacts

| Artifact | Where it lives | What it proves |
| --- | --- | --- |
| \`manual:unused-artifact\` | PR section | Never referenced. |
`;

  const { errors } = validateFeatureEvidence({
    featureDir,
    specMarkdown: validSpec,
    evidenceMarkdown: brokenEvidence,
    repoRoot,
    fileExists,
  });

  assert.ok(errors.some((e) => e.includes("missing test or validator")), errors.join("\n"));
  assert.ok(errors.some((e) => e.includes("not an automated test or validator")), errors.join("\n"));
  assert.ok(errors.some((e) => e.includes("FR-999 is not defined in spec.md")), errors.join("\n"));
  assert.ok(errors.some((e) => e.includes("unregistered manual artifact")), errors.join("\n"));
  assert.ok(errors.some((e) => e.includes("missing mapping for requirement SC-001")), errors.join("\n"));
  assert.ok(errors.some((e) => e.includes("unused-artifact is not referenced")), errors.join("\n"));
});

test("enforces Kind consistency with automated links and manual artifacts", () => {
  const mismatched = validEvidence
    .replace("| `FR-001` | Offline support | `automated` | [check-hall.mjs](../../public/tools/check-hall.mjs) |",
      "| `FR-001` | Offline support | `manual` | [check-hall.mjs](../../public/tools/check-hall.mjs) |")
    .replace("| `REQ-01` | First outcome | `mixed` | [sample.spec.ts](../../e2e/sample.spec.ts), `manual:review-artifact#section` |",
      "| `REQ-01` | First outcome | `mixed` | [sample.spec.ts](../../e2e/sample.spec.ts) |");

  const { errors } = validateFeatureEvidence({
    featureDir,
    specMarkdown: validSpec,
    evidenceMarkdown: mismatched,
    repoRoot,
    fileExists,
  });

  assert.ok(errors.some((e) => e.includes('FR-001 has Kind "manual"')), errors.join("\n"));
  assert.ok(errors.some((e) => e.includes('REQ-01 has Kind "mixed"')), errors.join("\n"));
});

test("rejects tables whose separator column count does not match the header and parses rows without outer pipes", () => {
  const brokenSeparator = validEvidence.replace("| --- | --- | --- | --- | --- |", "| --- | --- | --- | --- |");
  const brokenResult = validateFeatureEvidence({
    featureDir,
    specMarkdown: validSpec,
    evidenceMarkdown: brokenSeparator,
    repoRoot,
    fileExists,
  });
  assert.ok(
    brokenResult.errors.some((e) => e.includes('missing "## Scenario-to-evidence mapping" table')),
    brokenResult.errors.join("\n"),
  );

  const withoutOuterPipes = validEvidence.replace(
    "| `FR-001` | Offline support | `automated` | [check-hall.mjs](../../public/tools/check-hall.mjs) | Checked by data validator. |",
    "`FR-001` | Offline support | `automated` | [check-hall.mjs](../../public/tools/check-hall.mjs) | Checked by data validator.",
  );
  const pipeResult = validateFeatureEvidence({
    featureDir,
    specMarkdown: validSpec,
    evidenceMarkdown: withoutOuterPipes,
    repoRoot,
    fileExists,
  });
  assert.deepEqual(pipeResult.errors, []);

  const specWithAdjacentBullet = `| ID | Outcome |
| --- | --- |
| \`REQ-01\` | First outcome |
- **FR-001**: Supports A | B without a blank line before the bullet.
`;
  assert.deepEqual(extractRequirementIds(specWithAdjacentBullet).ids, ["REQ-01", "FR-001"]);

  const evidenceWithSubheading = validEvidence.replace(
    "## Manual acceptance artifacts",
    "### Notes | Details\n\n## Manual acceptance artifacts",
  );
  const subheadingResult = validateFeatureEvidence({
    featureDir,
    specMarkdown: validSpec,
    evidenceMarkdown: evidenceWithSubheading,
    repoRoot,
    fileExists,
  });
  assert.deepEqual(subheadingResult.errors, []);

  const brokenSpecTable = validSpec.replace("| --- | --- |", "| --- | --- | --- |");
  const brokenSpecResult = validateFeatureEvidence({
    featureDir,
    specMarkdown: brokenSpecTable,
    evidenceMarkdown: validEvidence,
    repoRoot,
    fileExists,
  });
  assert.ok(
    brokenSpecResult.errors.some((e) => e.includes("ID table separator has 3 columns but header has 2")),
    brokenSpecResult.errors.join("\n"),
  );
});

test("validates all checked-in feature specs in this repository", () => {
  const { checked, errors } = validateAllSpecs();
  assert.deepEqual(errors, []);
  assert.ok(checked.some((item) => item.feature === "specs/001-clean-room-rebuild" && item.requirements > 0));
});
