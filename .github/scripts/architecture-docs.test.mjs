import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkIndex, findDrift } from "./architecture-docs.mjs";
import { renderDiagrams } from "./architecture-docs-diagrams.mjs";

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

test("renders every CALM diagram level and flow and checks component references", () => {
  const root = new URL("../../", import.meta.url);
  const model = JSON.parse(readFileSync(new URL("docs/architecture/current-state.calm.json", root), "utf8"));
  const targetExists = (path) => existsSync(new URL(path, root));
  const result = renderDiagrams(model, targetExists);
  for (const view of model.metadata["diagram-views"]) assert.ok(result.includes(`### ${view.title}`));
  for (const flow of model.flows) assert.ok(result.includes(`### ${flow.name}`));
  for (const level of ["C1", "C2", "C3", "C4"]) assert.match(result, new RegExp(`### ${level} ·`));
  assert.match(result, /n_river_choose --> n_river_life/);
  assert.match(result, /1\. Site visitor → React V1/);
  assert.equal(result.match(/^flowchart TD$/gm).length, model.metadata["diagram-views"].length + model.flows.length);
  assert.throws(() => renderDiagrams(model, () => false), /Broken diagram source/);
  model.metadata["diagram-views"][0].links.push(["visitor", "missing"]);
  assert.throws(() => renderDiagrams(model, targetExists), /Unknown diagram ID: missing/);
});
