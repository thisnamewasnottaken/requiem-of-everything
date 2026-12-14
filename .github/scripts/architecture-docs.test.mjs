import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkIndex, findDrift } from "./architecture-docs.mjs";

test("detects modified, stale and missing generated docs", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "requiem-docs-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const expected = join(dir, "expected");
  const generated = join(dir, "generated");
  mkdirSync(expected);
  mkdirSync(generated);
  for (const folder of [expected, generated]) writeFileSync(join(folder, "index.md"), "# Architecture\n");
  assert.deepEqual(findDrift(expected, generated), []);
  writeFileSync(join(expected, "index.md"), "# Hand-edited\n");
  writeFileSync(join(expected, "obsolete.md"), "");
  writeFileSync(join(generated, "arc42.md"), "");
  assert.deepEqual(findDrift(expected, generated), ["arc42.md", "index.md", "obsolete.md"]);
});

test("requires architecture index topics to reference known CALM IDs and existing files", () => {
  const topic = { id: "example", "model-ids": ["visitor"], spec: "spec.md#requirements", adr: "adr.md" };
  const model = { nodes: [{ "unique-id": "visitor" }], relationships: [], flows: [], metadata: { "architecture-index": [topic] } };
  assert.doesNotThrow(() => checkIndex(model, (path) => ["spec.md", "adr.md"].includes(path)));
  assert.throws(() => checkIndex(model, () => false), /Broken link/);
  topic["model-ids"] = ["unknown"];
  assert.throws(() => checkIndex(model, () => true), /Unknown CALM ID/);
});
