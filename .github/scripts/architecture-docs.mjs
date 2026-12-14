import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderDiagrams, renderQualityTree } from "./architecture-docs-diagrams.mjs";
import { renderDataArchitecture } from "./architecture-docs-data.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const architecture = join(root, "docs/architecture");
const modelFile = join(architecture, "current-state.calm.json");
const committed = join(architecture, "generated");

const normalizeLineEndings = (text) => text.replaceAll("\r\n", "\n");

export function findDrift(expected, generated) {
  const names = (dir) => existsSync(dir) ? readdirSync(dir) : [];
  return [...new Set([...names(expected), ...names(generated)])].sort().filter((name) => {
    const before = join(expected, name);
    const after = join(generated, name);
    return !existsSync(before) || !existsSync(after) ||
      normalizeLineEndings(readFileSync(before, "utf8")) !== normalizeLineEndings(readFileSync(after, "utf8"));
  });
}

export function checkIndex(model, targetExists) {
  const ids = new Set([...model.nodes, ...model.relationships, ...model.flows].map((entry) => entry["unique-id"]));
  const topics = new Set();
  for (const topic of model.metadata["architecture-index"]) {
    if (topics.has(topic.id)) throw new Error(`Duplicate architecture topic: ${topic.id}`);
    topics.add(topic.id);
    for (const id of topic["model-ids"]) {
      if (!ids.has(id)) throw new Error(`Unknown CALM ID ${id} in topic ${topic.id}`);
    }
    for (const link of [topic.spec, topic.adr]) {
      if (!targetExists(link.split("#", 1)[0])) throw new Error(`Broken link ${link} in topic ${topic.id}`);
    }
  }
}

export function renderDecisions(index, files) {
  const summaries = new Map([...index.matchAll(/^- \[ADR-(\d{4}): .+?\]\((\d{4}-[^/()]+\.md)\) — (.+)$/gm)].map((match) => [match[2], match]));
  return files.filter((name) => /^\d{4}-.+\.md$/.test(name)).sort().map((file) => {
    const summary = summaries.get(file);
    if (!summary || !file.startsWith(`${summary[1]}-`)) throw new Error(`Missing ADR summary: ${file}`);
    return summary[0].replace(`(${file})`, `(../../adr/${file})`);
  }).join("\n");
}

export function renderArc42(template, model, readSource, targetExists, adrFiles) {
  const { context, buildingBlocks, runtime } = renderDiagrams(model, targetExists);
  const sections = new Map([
    ["CALM context", context],
    ["CALM building blocks", buildingBlocks],
    ["CALM runtime", runtime],
    ["Data diagrams and inventory", renderDataArchitecture(readSource)],
    ["ADR summaries", renderDecisions(readSource("docs/adr/README.md"), adrFiles)],
    ["Quality tree", renderQualityTree()],
  ]);
  for (const [section, content] of sections) {
    const marker = `<!-- ${section} -->`;
    if (template.split(marker).length !== 2) throw new Error(`Expected one ${section} marker in arc42.`);
    template = template.replace(marker, () => content);
  }
  return normalizeLineEndings(template);
}

export function renderDataSchema(document, readSource) {
  const start = "<!-- BEGIN GENERATED DATA ARCHITECTURE -->";
  const end = "<!-- END GENERATED DATA ARCHITECTURE -->";
  const lines = normalizeLineEndings(document).split("\n");
  const first = lines.indexOf(start);
  const last = lines.indexOf(end);
  if (first === -1 || last <= first || first !== lines.lastIndexOf(start) || last !== lines.lastIndexOf(end)) {
    throw new Error("Expected one generated data architecture block in DATA_SCHEMA.md.");
  }
  lines.splice(first + 1, last - first - 1, "", renderDataArchitecture(readSource, ""), "");
  return lines.join("\n");
}

function main(mode) {
  if (mode !== "--write" && mode !== "--check") throw new Error("Use --write or --check.");
  const model = JSON.parse(readFileSync(modelFile, "utf8"));
  checkIndex(model, (path) => existsSync(join(root, path)));
  const output = mkdtempSync(join(tmpdir(), "requiem-architecture-"));
  const readSource = (path) => readFileSync(join(root, path), "utf8");
  try {
    const require = createRequire(import.meta.url);
    const calm = require.resolve("@finos/calm-cli");
    execFileSync(process.execPath, [calm, "docify", "-a", modelFile, "-d", join(architecture, "templates"), "-o", output], { stdio: "pipe" });
    const arc42 = join(output, "arc42.md");
    writeFileSync(arc42, renderArc42(
      readFileSync(arc42, "utf8"),
      model,
      readSource,
      (path) => existsSync(join(root, path)),
      readdirSync(join(root, "docs/adr")),
    ));
    const drift = findDrift(committed, output);
    const schema = readSource("DATA_SCHEMA.md");
    const updatedSchema = renderDataSchema(schema, readSource);
    if (mode === "--write") {
      mkdirSync(committed, { recursive: true });
      for (const name of drift) {
        const nextFile = join(output, name);
        const currentFile = join(committed, name);
        if (existsSync(nextFile)) cpSync(nextFile, currentFile);
        else rmSync(currentFile);
      }
      if (normalizeLineEndings(schema) !== updatedSchema) writeFileSync(join(root, "DATA_SCHEMA.md"), updatedSchema);
    } else if (drift.length || normalizeLineEndings(schema) !== updatedSchema) {
      if (normalizeLineEndings(schema) !== updatedSchema) drift.push("DATA_SCHEMA.md");
      console.error(`Generated architecture drift: ${drift.join(", ")}. Run npm run architecture:generate.`);
      process.exitCode = 1;
      return;
    }
    console.log(mode === "--write" ? "Generated architecture updated." : "Generated architecture is current.");
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main(process.argv[2]);
