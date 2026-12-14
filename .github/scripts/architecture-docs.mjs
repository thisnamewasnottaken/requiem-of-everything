import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderDiagrams } from "./architecture-docs-diagrams.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const architecture = join(root, "docs/architecture");
const modelFile = join(architecture, "current-state.calm.json");
const committed = join(architecture, "generated");

export function findDrift(expected, generated) {
  const names = (dir) => existsSync(dir) ? readdirSync(dir) : [];
  return [...new Set([...names(expected), ...names(generated)])].sort().filter((name) => {
    const before = join(expected, name);
    const after = join(generated, name);
    return !existsSync(before) || !existsSync(after) ||
      !readFileSync(before).equals(readFileSync(after));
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

function main(mode) {
  if (mode !== "--write" && mode !== "--check") throw new Error("Use --write or --check.");
  const model = JSON.parse(readFileSync(modelFile, "utf8"));
  checkIndex(model, (path) => existsSync(join(root, path)));
  const output = mkdtempSync(join(tmpdir(), "requiem-architecture-"));
  try {
    const require = createRequire(import.meta.url);
    const calm = require.resolve("@finos/calm-cli");
    execFileSync(process.execPath, [calm, "docify", "-a", modelFile, "-d", join(architecture, "templates"), "-o", output], { stdio: "pipe" });
    const arc42 = join(output, "arc42.md");
    const marker = "<!-- CALM diagram views -->";
    const template = readFileSync(arc42, "utf8");
    if (template.split(marker).length !== 2) throw new Error("Expected one CALM diagram marker in arc42.");
    writeFileSync(arc42, template.replace(marker, () => renderDiagrams(model, (path) => existsSync(join(root, path)))));
    const drift = findDrift(committed, output);
    if (mode === "--write") {
      mkdirSync(committed, { recursive: true });
      for (const name of drift) {
        const nextFile = join(output, name);
        const currentFile = join(committed, name);
        if (existsSync(nextFile)) cpSync(nextFile, currentFile);
        else rmSync(currentFile);
      }
    } else if (drift.length) {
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
