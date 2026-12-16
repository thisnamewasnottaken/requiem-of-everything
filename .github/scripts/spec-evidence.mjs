import { existsSync, readFileSync, readdirSync } from "node:fs";
import { posix, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const requirementIdPattern = /^(?:FR|SC|REQ)-\d{2,3}$/;
const manualArtifactPattern = /^manual:([a-z0-9]+(?:-[a-z0-9]+)*)(?:#[a-z0-9][a-z0-9._-]*)?$/;
const allowedKinds = new Set(["automated", "manual", "mixed"]);

const normalizeLineEndings = (text) => text.replaceAll("\r\n", "\n");
const stripBackticks = (value) => value.trim().replace(/^`([^`]+)`$/, "$1").trim();
const toPosix = (value) => value.replaceAll("\\", "/");

function stripFencedBlocks(markdown) {
  const output = [];
  let fence = null;
  for (const line of normalizeLineEndings(markdown).split("\n")) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker?.[1].startsWith(fence) && /^[ \t]*$/.test(marker[2])) {
        fence = null;
      }
      continue;
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) {
      fence = marker[1];
      continue;
    }
    output.push(line);
  }
  return output.join("\n");
}

function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let current = "";
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === "\\" && trimmed[i + 1] === "|") {
      current += "|";
      i += 1;
    } else if (trimmed[i] === "|") {
      cells.push(current.trim());
      current = "";
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableRow(line) {
  const trimmed = line.trim();
  if (!trimmed || /^(?:#{1,6}\s|>|(?:[-*+]|\d+\.)\s)/.test(trimmed)) return false;
  return /(?:^|[^\\])\|/.test(trimmed);
}

function looksLikeSeparatorRow(cells) {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function isSeparatorRow(cells, expectedColumns) {
  return cells.length === expectedColumns && looksLikeSeparatorRow(cells);
}

export function extractSection(markdown, heading) {
  const lines = stripFencedBlocks(markdown).split("\n");
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`);
  if (start === -1) return null;
  const body = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^##\s+/.test(lines[i])) break;
    body.push(lines[i]);
  }
  return body.join("\n");
}

export function parseMarkdownTable(sectionText) {
  const lines = sectionText.split("\n");
  for (let i = 0; i < lines.length - 1; i += 1) {
    if (!isTableRow(lines[i])) continue;
    const headers = splitTableRow(lines[i]);
    if (!isTableRow(lines[i + 1])) continue;
    const separator = splitTableRow(lines[i + 1]);
    if (!isSeparatorRow(separator, headers.length)) continue;
    const rows = [];
    for (let j = i + 2; j < lines.length; j += 1) {
      if (!isTableRow(lines[j])) break;
      rows.push(splitTableRow(lines[j]));
    }
    return { headers, rows };
  }
  return null;
}

export function extractRequirementIds(specMarkdown) {
  const lines = stripFencedBlocks(specMarkdown).split("\n");
  const ids = [];
  const seen = new Set();
  const duplicates = [];
  const errors = [];

  const record = (id) => {
    if (seen.has(id)) {
      duplicates.push(id);
    } else {
      seen.add(id);
      ids.push(id);
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const bullet = lines[i].match(/^\s*(?:[-*]|\d+\.)\s+\*\*((?:FR|SC|REQ)-\d{2,3})\*\*\s*:/);
    if (bullet) {
      record(bullet[1]);
      continue;
    }

    if (isTableRow(lines[i]) && i + 1 < lines.length && isTableRow(lines[i + 1])) {
      const headers = splitTableRow(lines[i]);
      const separator = splitTableRow(lines[i + 1]);
      if (headers[0]?.toLowerCase() === "id" && looksLikeSeparatorRow(separator)) {
        if (separator.length !== headers.length) {
          errors.push(`ID table separator has ${separator.length} columns but header has ${headers.length}.`);
          continue;
        }
        for (let j = i + 2; j < lines.length; j += 1) {
          if (!isTableRow(lines[j])) {
            i = j - 1;
            break;
          }
          const id = stripBackticks(splitTableRow(lines[j])[0] ?? "");
          if (requirementIdPattern.test(id)) record(id);
          if (j === lines.length - 1) i = j;
        }
      }
    }
  }

  return { ids, duplicates, errors };
}

export function isAutomatedEvidencePath(repoRelativePath) {
  const normalized = posix.normalize(toPosix(repoRelativePath));
  return (
    /(?:^|\/)[^/]+\.(?:test|spec)\.[cm]?[jt]sx?$/.test(normalized)
    || /^public\/tools\/check-[^/]+\.mjs$/.test(normalized)
    || /^\.github\/skills\/[^/]+\/scripts\/check-[^/]+\.mjs$/.test(normalized)
  );
}

function resolveRepoPath(featureDir, repoRoot, linkTarget) {
  const withoutFragment = linkTarget.split("#", 1)[0];
  if (!withoutFragment || /^[a-z]+:/i.test(withoutFragment)) return null;
  const resolved = resolve(featureDir, withoutFragment);
  const rel = toPosix(relative(repoRoot, resolved));
  if (rel.startsWith("..") || rel.startsWith("/")) return null;
  return { resolved, repoRelative: rel };
}

export function validateFeatureEvidence({
  featureDir,
  specMarkdown,
  evidenceMarkdown,
  repoRoot = root,
  fileExists = existsSync,
}) {
  const errors = [];
  const featureName = toPosix(relative(repoRoot, featureDir)) || featureDir;

  const { ids: specIds, duplicates: specDuplicates, errors: specErrors } = extractRequirementIds(specMarkdown);
  for (const err of specErrors) {
    errors.push(`${featureName}/spec.md: ${err}`);
  }
  if (specIds.length === 0) {
    errors.push(`${featureName}/spec.md: no requirement or scenario IDs (FR-###, SC-###, or REQ-##) found.`);
  }
  for (const dup of specDuplicates) {
    errors.push(`${featureName}/spec.md: duplicate requirement ID ${dup}.`);
  }

  const artifactsSection = extractSection(evidenceMarkdown, "Manual acceptance artifacts");
  const artifactsTable = artifactsSection ? parseMarkdownTable(artifactsSection) : null;
  const registeredArtifacts = new Set();

  if (!artifactsTable) {
    errors.push(`${featureName}/evidence.md: missing "## Manual acceptance artifacts" table.`);
  } else {
    const expected = ["Artifact", "Where it lives", "What it proves"];
    if (artifactsTable.headers.slice(0, 3).join("|") !== expected.join("|")) {
      errors.push(`${featureName}/evidence.md: Manual acceptance artifacts table must have columns: ${expected.join(" | ")}.`);
    }
    for (const row of artifactsTable.rows) {
      const [rawArtifact = "", where = "", proves = ""] = row;
      const artifactMatch = rawArtifact.match(/^`(manual:[a-z0-9]+(?:-[a-z0-9]+)*)`$/);
      if (!artifactMatch) {
        errors.push(`${featureName}/evidence.md: invalid manual artifact key "${rawArtifact}" (expected backticked \`manual:<kebab-id>\`).`);
        continue;
      }
      const key = artifactMatch[1];
      if (registeredArtifacts.has(key)) {
        errors.push(`${featureName}/evidence.md: duplicate manual artifact definition ${key}.`);
      }
      registeredArtifacts.add(key);
      if (!where.trim()) {
        errors.push(`${featureName}/evidence.md: manual artifact ${key} must specify "Where it lives".`);
      }
      if (!proves.trim()) {
        errors.push(`${featureName}/evidence.md: manual artifact ${key} must specify "What it proves".`);
      }
      for (const link of where.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
        const target = link[1].trim();
        if (/^https?:\/\//i.test(target)) continue;
        const resolved = resolveRepoPath(featureDir, repoRoot, target);
        if (!resolved || !fileExists(resolved.resolved)) {
          errors.push(`${featureName}/evidence.md: broken link "${target}" in manual artifact ${key}.`);
        }
      }
    }
  }

  const mappingSection = extractSection(evidenceMarkdown, "Scenario-to-evidence mapping");
  const mappingTable = mappingSection ? parseMarkdownTable(mappingSection) : null;
  const mappedIds = new Set();
  const usedArtifacts = new Set();
  let automatedLinkCount = 0;

  if (!mappingTable) {
    errors.push(`${featureName}/evidence.md: missing "## Scenario-to-evidence mapping" table.`);
    return { errors, requirements: specIds.length, automatedLinks: 0, manualArtifacts: registeredArtifacts.size };
  }

  const expectedMappingHeaders = ["ID", "Requirement", "Kind", "Evidence", "Notes"];
  if (mappingTable.headers.slice(0, 5).join("|") !== expectedMappingHeaders.join("|")) {
    errors.push(`${featureName}/evidence.md: Scenario-to-evidence mapping table must have columns: ${expectedMappingHeaders.join(" | ")}.`);
  }

  const specIdSet = new Set(specIds);

  for (const row of mappingTable.rows) {
    const [rawId = "", requirement = "", rawKind = "", rawEvidence = "", notes = ""] = row;
    const id = stripBackticks(rawId);
    if (!requirementIdPattern.test(id)) {
      errors.push(`${featureName}/evidence.md: invalid requirement ID "${rawId}".`);
      continue;
    }
    if (mappedIds.has(id)) {
      errors.push(`${featureName}/evidence.md: duplicate mapping row for ${id}.`);
      continue;
    }
    mappedIds.add(id);

    if (!specIdSet.has(id)) {
      errors.push(`${featureName}/evidence.md: ${id} is not defined in spec.md.`);
    }
    if (!requirement.trim()) {
      errors.push(`${featureName}/evidence.md: ${id} has an empty Requirement label.`);
    }
    const kind = stripBackticks(rawKind);
    if (!allowedKinds.has(kind)) {
      errors.push(`${featureName}/evidence.md: ${id} has invalid Kind "${rawKind}" (expected automated, manual, or mixed).`);
    }
    if (!notes.trim()) {
      errors.push(`${featureName}/evidence.md: ${id} must include Notes.`);
    }

    const automatedLinks = [];
    const manualTokens = [];
    const seenAutomated = new Set();
    const seenManual = new Set();

    let remainder = rawEvidence;

    for (const match of rawEvidence.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = match[1].trim();
      remainder = remainder.replace(match[0], "");
      if (/^https?:\/\//i.test(target)) {
        errors.push(`${featureName}/evidence.md: ${id} automated link "${target}" must be a repository-relative path.`);
        continue;
      }
      const resolved = resolveRepoPath(featureDir, repoRoot, target);
      if (!resolved) {
        errors.push(`${featureName}/evidence.md: ${id} evidence path "${target}" escapes repository root.`);
        continue;
      }
      if (!fileExists(resolved.resolved)) {
        errors.push(`${featureName}/evidence.md: ${id} references missing test or validator "${target}" (${resolved.repoRelative}).`);
        continue;
      }
      if (!isAutomatedEvidencePath(resolved.repoRelative)) {
        errors.push(`${featureName}/evidence.md: ${id} links "${resolved.repoRelative}" which is not an automated test or validator; register a manual artifact instead.`);
        continue;
      }
      if (seenAutomated.has(resolved.repoRelative)) {
        errors.push(`${featureName}/evidence.md: ${id} lists duplicate automated link "${resolved.repoRelative}".`);
        continue;
      }
      seenAutomated.add(resolved.repoRelative);
      automatedLinks.push(resolved.repoRelative);
      automatedLinkCount += 1;
    }

    for (const match of remainder.matchAll(/`([^`]+)`/g)) {
      const token = match[1].trim();
      remainder = remainder.replace(match[0], "");
      const parsed = token.match(manualArtifactPattern);
      if (!parsed) {
        errors.push(`${featureName}/evidence.md: ${id} has invalid manual artifact reference "${token}".`);
        continue;
      }
      const artifactKey = `manual:${parsed[1]}`;
      if (!registeredArtifacts.has(artifactKey)) {
        errors.push(`${featureName}/evidence.md: ${id} references unregistered manual artifact "${artifactKey}".`);
      }
      if (seenManual.has(token)) {
        errors.push(`${featureName}/evidence.md: ${id} lists duplicate manual artifact "${token}".`);
        continue;
      }
      seenManual.add(token);
      manualTokens.push(token);
      usedArtifacts.add(artifactKey);
    }

    if (remainder.replace(/[,;\s]/g, "").length > 0) {
      errors.push(`${featureName}/evidence.md: ${id} has unrecognized evidence entry "${remainder.trim()}".`);
    }

    if (kind === "automated" && (automatedLinks.length === 0 || manualTokens.length > 0)) {
      errors.push(`${featureName}/evidence.md: ${id} has Kind "automated" so it must list only automated test links.`);
    } else if (kind === "manual" && (manualTokens.length === 0 || automatedLinks.length > 0)) {
      errors.push(`${featureName}/evidence.md: ${id} has Kind "manual" so it must list only registered manual artifacts.`);
    } else if (kind === "mixed" && (automatedLinks.length === 0 || manualTokens.length === 0)) {
      errors.push(`${featureName}/evidence.md: ${id} has Kind "mixed" so it must list both an automated test link and a registered manual artifact.`);
    }
  }

  for (const id of specIds) {
    if (!mappedIds.has(id)) {
      errors.push(`${featureName}/evidence.md: missing mapping for requirement ${id} from spec.md.`);
    }
  }

  for (const artifact of registeredArtifacts) {
    if (!usedArtifacts.has(artifact)) {
      errors.push(`${featureName}/evidence.md: registered manual artifact ${artifact} is not referenced by any requirement.`);
    }
  }

  return {
    errors,
    requirements: specIds.length,
    automatedLinks: automatedLinkCount,
    manualArtifacts: registeredArtifacts.size,
  };
}

export function validateAllSpecs(repoRoot = root) {
  const specsDir = resolve(repoRoot, "specs");
  if (!existsSync(specsDir)) {
    return { checked: [], errors: ["Missing specs/ directory."] };
  }

  const entries = readdirSync(specsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const checked = [];
  const errors = [];

  for (const name of entries) {
    const featureDir = resolve(specsDir, name);
    const specPath = resolve(featureDir, "spec.md");
    if (!existsSync(specPath)) continue;

    const evidencePath = resolve(featureDir, "evidence.md");
    if (!existsSync(evidencePath)) {
      errors.push(`specs/${name}: missing evidence.md for spec.md.`);
      continue;
    }

    const result = validateFeatureEvidence({
      featureDir,
      specMarkdown: readFileSync(specPath, "utf8"),
      evidenceMarkdown: readFileSync(evidencePath, "utf8"),
      repoRoot,
    });
    errors.push(...result.errors);
    checked.push({
      feature: `specs/${name}`,
      requirements: result.requirements,
      automatedLinks: result.automatedLinks,
      manualArtifacts: result.manualArtifacts,
    });
  }

  if (checked.length === 0 && errors.length === 0) {
    errors.push("No feature specs found under specs/.");
  }

  return { checked, errors };
}

function main() {
  const { checked, errors } = validateAllSpecs(root);
  if (errors.length > 0) {
    for (const error of errors) console.error(`ERROR: ${error}`);
    process.exitCode = 1;
    return;
  }
  for (const item of checked) {
    console.log(
      `${item.feature}: validated ${item.requirements} requirements (${item.automatedLinks} automated links, ${item.manualArtifacts} manual artifacts).`,
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
