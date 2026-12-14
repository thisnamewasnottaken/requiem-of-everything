import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkIndex, findDrift, renderArc42, renderDataSchema, renderDecisions } from "./architecture-docs.mjs";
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
  writeFileSync(join(expected, "index.md"), "# Architecture\r\n");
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
  const result = Object.values(renderDiagrams(model, targetExists)).join("\n\n");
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

test("arc42 covers all twelve sections and dataset shape changes produce documentation drift", (t) => {
  const root = new URL("../../", import.meta.url);
  const source = (path) => readFileSync(new URL(path, root), "utf8");
  const model = JSON.parse(source("docs/architecture/current-state.calm.json"));
  const template = source("docs/architecture/templates/arc42.md");
  const files = readdirSync(new URL("docs/adr", root));
  const render = (readSource) => renderArc42(template, model, readSource, (path) => existsSync(new URL(path, root)), files);
  const result = render(source);
  assert.deepEqual([...result.matchAll(/^## (\d+)\./gm)].map((match) => Number(match[1])), Array.from({ length: 12 }, (_, i) => i + 1));
  assert.equal(result.match(/^erDiagram$/gm).length, 3);
  assert.match(result, /LIFE_LINK }o\.\.o\| EVENT : references/);
  assert.match(result, /\[ADR-0015: .+\]\(\.\.\/\.\.\/adr\//);
  const toCrlf = (text) => text.replace(/\r?\n/g, "\r\n");
  const windowsResult = renderArc42(
    toCrlf(template), model, (path) => toCrlf(source(path)), (path) => existsSync(new URL(path, root)), files,
  );
  assert.equal(windowsResult, result.replaceAll("\r\n", "\n"));
  const changed = render((path) => path === "src/data/events.json"
    ? JSON.stringify([...JSON.parse(source(path)), { id: "test-event", newField: "example" }])
    : source(path));
  assert.match(changed, /`newField` \(V1 only\)/);
  const dir = mkdtempSync(join(tmpdir(), "requiem-data-drift-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const [expected, generated] = ["expected", "generated"].map((name) => join(dir, name));
  mkdirSync(expected);
  mkdirSync(generated);
  writeFileSync(join(expected, "arc42.md"), result);
  writeFileSync(join(generated, "arc42.md"), changed);
  assert.deepEqual(findDrift(expected, generated), ["arc42.md"]);
  assert.throws(() => renderDecisions("", files), /Missing ADR summary: 0001/);
});

test("DATA_SCHEMA embeds the same generated ER diagrams as arc42 and preserves manual sections", () => {
  const root = new URL("../../", import.meta.url);
  const source = (path) => readFileSync(new URL(path, root), "utf8");
  const schema = source("DATA_SCHEMA.md").replaceAll("\r\n", "\n");
  const updated = renderDataSchema(schema, source);
  assert.equal(updated, schema);
  const blocks = (text) => (text.match(/```mermaid\n[\s\S]*?\n```/g) || []).filter((block) => block.includes("\nerDiagram\n"));
  assert.equal(blocks(updated).length, 3);
  assert.deepEqual(blocks(updated), blocks(source("docs/architecture/generated/arc42.md").replaceAll("\r\n", "\n")));
  assert.match(updated, /\]\(public\/common\/data\.js\)/);
  assert.equal(renderDataSchema(schema.replace("Locale overlays", "Stale section"), source), schema);
  assert.equal(renderDataSchema(schema.replace("## 1. Composer", "## 1. Manual edit"), source),
    schema.replace("## 1. Composer", "## 1. Manual edit"));
});
