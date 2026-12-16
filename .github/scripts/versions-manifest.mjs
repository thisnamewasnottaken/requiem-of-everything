import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultRoot = fileURLToPath(new URL("../..", import.meta.url));
const versionIdPattern = /^v([1-9]\d*)$/;
const adrPathPattern = /^docs\/adr\/\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const requiredCategories = ["desktop", "tablet", "phone"];
const validBuildTypes = new Set(["public-static", "vite-entry", "static-dir"]);

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function versionNumber(id) {
  const match = versionIdPattern.exec(id);
  return match ? Number(match[1]) : NaN;
}

function gitTagExists(tag, rootDir) {
  try {
    execFileSync("git", ["rev-parse", "--verify", "--quiet", `refs/tags/${tag}`], {
      cwd: rootDir,
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

export function resolveVersionRouteUrl(version, routePath = "") {
  const base = version.route.replace(/^\/+/, "");
  const suffix = routePath.replace(/^\/+/, "");
  if (!base && !suffix) return "./";
  return `${base}${suffix}`;
}

export function resolveDistHtmlPath(version, routePath = "", distDir = "dist") {
  const base = version.route.replace(/^\/+/, "");
  const suffix = routePath.replace(/^\/+/, "");
  const target = !suffix || suffix.endsWith("/") ? `${base}${suffix}index.html` : `${base}${suffix}`;
  return join(distDir, target);
}

export function expectsRotatePrompt(version, formFactor) {
  const behavior = version.portraitBehavior;
  if (!behavior || behavior.mode !== "rotate-prompt") return false;
  const isPortrait = formFactor.viewport.height > formFactor.viewport.width;
  if (!isPortrait) return false;
  if (behavior.maxWidth == null) return true;
  return formFactor.viewport.width <= behavior.maxWidth;
}

export function validateManifest(manifest, options = {}) {
  const { rootDir = defaultRoot, checkFiles = false, checkDist = false, checkTags = false, distDir = "dist" } = options;
  const errors = [];

  if (!manifest || typeof manifest !== "object") {
    throw new Error("versions.json must contain a JSON object.");
  }

  if (typeof manifest.current !== "string" || !versionIdPattern.test(manifest.current)) {
    errors.push(`Invalid "current" version ID: ${JSON.stringify(manifest.current)}.`);
  }

  if (!Array.isArray(manifest.formFactors) || manifest.formFactors.length === 0) {
    errors.push('"formFactors" must be a non-empty array.');
  } else {
    const seenFormFactorIds = new Set();
    const seenCategories = new Set();
    let hasPortrait = false;
    let hasLandscape = false;

    for (const ff of manifest.formFactors) {
      if (!ff || typeof ff !== "object" || typeof ff.id !== "string" || !ff.id.trim()) {
        errors.push("Every form factor must have a non-empty string id.");
        continue;
      }
      if (seenFormFactorIds.has(ff.id)) {
        errors.push(`Duplicate form factor id: "${ff.id}".`);
      }
      seenFormFactorIds.add(ff.id);

      if (!requiredCategories.includes(ff.category)) {
        errors.push(`Form factor "${ff.id}" has invalid category "${ff.category}".`);
      } else {
        seenCategories.add(ff.category);
      }

      if (!ff.viewport || !isPositiveInteger(ff.viewport.width) || !isPositiveInteger(ff.viewport.height)) {
        errors.push(`Form factor "${ff.id}" must declare positive integer viewport width and height.`);
      } else {
        if (ff.viewport.height > ff.viewport.width) hasPortrait = true;
        if (ff.viewport.width >= ff.viewport.height) hasLandscape = true;
      }

      if (typeof ff.hasTouch !== "boolean") {
        errors.push(`Form factor "${ff.id}" must declare a boolean hasTouch.`);
      }
    }

    for (const category of requiredCategories) {
      if (!seenCategories.has(category)) {
        errors.push(`Form factors must cover "${category}".`);
      }
    }
    if (!hasPortrait || !hasLandscape) {
      errors.push("Form factors must cover both portrait and landscape orientations.");
    }
  }

  const seenIds = new Set();
  const registeredLegacyIds = new Set();

  if (!Array.isArray(manifest.versions) || manifest.versions.length === 0) {
    errors.push('"versions" must be a non-empty array.');
  } else {
    const seenRoutes = new Set();
    const currentEntries = [];

    for (const version of manifest.versions) {
      if (!version || typeof version !== "object") {
        errors.push("Every version entry must be an object.");
        continue;
      }
      if (typeof version.id !== "string" || !versionIdPattern.test(version.id)) {
        errors.push(`Invalid version id: ${JSON.stringify(version.id)} (expected vN, e.g. v1, v2).`);
        continue;
      }
      if (seenIds.has(version.id)) {
        errors.push(`Duplicate version id: "${version.id}".`);
      }
      seenIds.add(version.id);

      if (version.status === "current") {
        currentEntries.push(version);
        if (version.route !== "/") {
          errors.push(`Current version "${version.id}" must use route "/" (got "${version.route}").`);
        }
      } else if (version.status === "legacy") {
        registeredLegacyIds.add(version.id);
        const expectedRoute = `/legacy/${version.id}/`;
        if (version.route !== expectedRoute) {
          errors.push(`Legacy version "${version.id}" must use route "${expectedRoute}" (got "${version.route}").`);
        }
      } else {
        errors.push(`Version "${version.id}" has invalid status "${version.status}" (expected "current" or "legacy").`);
      }

      if (typeof version.route === "string") {
        if (seenRoutes.has(version.route)) {
          errors.push(`Duplicate version route: "${version.route}".`);
        }
        seenRoutes.add(version.route);
      }

      if (typeof version.entryHtml !== "string" || !version.entryHtml.trim()) {
        errors.push(`Version "${version.id}" must declare entryHtml.`);
      } else if (checkFiles && !existsSync(resolve(rootDir, version.entryHtml))) {
        errors.push(`Version "${version.id}" entryHtml does not exist: ${version.entryHtml}.`);
      }

      if (!version.build || !validBuildTypes.has(version.build.type)) {
        errors.push(`Version "${version.id}" must declare build.type as "public-static", "vite-entry", or "static-dir".`);
      } else if (version.build.type === "static-dir") {
        if (typeof version.build.sourceDir !== "string" || !version.build.sourceDir.trim()) {
          errors.push(`Version "${version.id}" with build.type "static-dir" must declare build.sourceDir.`);
        } else if (checkFiles && !existsSync(resolve(rootDir, version.build.sourceDir))) {
          errors.push(`Version "${version.id}" build.sourceDir does not exist: ${version.build.sourceDir}.`);
        }
      }

      const pb = version.portraitBehavior;
      if (!pb || !["interactive", "rotate-prompt"].includes(pb.mode)) {
        errors.push(`Version "${version.id}" must declare portraitBehavior.mode as "interactive" or "rotate-prompt".`);
      } else if (pb.mode === "rotate-prompt") {
        if (pb.maxWidth != null && !isPositiveInteger(pb.maxWidth)) {
          errors.push(`Version "${version.id}" portraitBehavior.maxWidth must be a positive integer.`);
        }
        if (typeof pb.text !== "string" || !pb.text.trim()) {
          errors.push(`Version "${version.id}" portraitBehavior.text must be a non-empty string.`);
        }
      }

      if (!Array.isArray(version.routes) || version.routes.length === 0) {
        errors.push(`Version "${version.id}" must declare at least one route to verify.`);
      } else {
        const seenSubPaths = new Set();
        for (const route of version.routes) {
          if (!route || typeof route.path !== "string") {
            errors.push(`Version "${version.id}" has a route without a string path.`);
            continue;
          }
          if (route.path.startsWith("/")) {
            errors.push(`Version "${version.id}" route path "${route.path}" must be relative (no leading "/").`);
          }
          if (seenSubPaths.has(route.path)) {
            errors.push(`Version "${version.id}" has duplicate route path "${route.path}".`);
          }
          seenSubPaths.add(route.path);
          if (typeof route.readySelector !== "string" || !route.readySelector.trim()) {
            errors.push(`Version "${version.id}" route "${route.path}" must declare readySelector.`);
          }
          if (checkDist && typeof version.route === "string") {
            const distFile = resolve(rootDir, resolveDistHtmlPath(version, route.path, distDir));
            if (!existsSync(distFile)) {
              errors.push(`Missing built output for ${version.id} route "${route.path}": ${resolveDistHtmlPath(version, route.path, distDir)}.`);
            }
          }
        }
        if (!seenSubPaths.has("")) {
          errors.push(`Version "${version.id}" must include its landing route (path: "").`);
        }
      }
    }

    if (currentEntries.length !== 1) {
      errors.push(`Expected exactly 1 current version, found ${currentEntries.length}.`);
    } else if (currentEntries[0].id !== manifest.current) {
      errors.push(`"current" is "${manifest.current}" but current version entry is "${currentEntries[0].id}".`);
    }

    if (checkFiles) {
      const legacyRoot = resolve(rootDir, "legacy");
      if (existsSync(legacyRoot)) {
        const diskLegacyDirs = readdirSync(legacyRoot, { withFileTypes: true })
          .filter((entry) => entry.isDirectory() && versionIdPattern.test(entry.name))
          .map((entry) => entry.name)
          .sort();
        for (const dirName of diskLegacyDirs) {
          if (!registeredLegacyIds.has(dirName)) {
            errors.push(`Unregistered legacy directory on disk: legacy/${dirName}/ (add it to versions.json or remove it on retirement).`);
          }
        }
      }
    }
  }

  if (!Array.isArray(manifest.retired)) {
    errors.push('"retired" must be an array.');
  } else {
    const seenRetiredIds = new Set();
    for (const entry of manifest.retired) {
      if (!entry || typeof entry !== "object") {
        errors.push("Every retired entry must be an object.");
        continue;
      }
      if (typeof entry.id !== "string" || !versionIdPattern.test(entry.id)) {
        errors.push(`Invalid retired version id: ${JSON.stringify(entry.id)}.`);
        continue;
      }
      if (seenRetiredIds.has(entry.id)) {
        errors.push(`Duplicate retired version id: "${entry.id}".`);
      }
      seenRetiredIds.add(entry.id);
      if (seenIds.has(entry.id)) {
        errors.push(`Version "${entry.id}" cannot be listed in both "versions" and "retired".`);
      }
      const expectedRoute = `/legacy/${entry.id}/`;
      if (entry.route !== expectedRoute) {
        errors.push(`Retired version "${entry.id}" must record route "${expectedRoute}" (got "${entry.route}").`);
      }
      if (typeof entry.retiredTag !== "string" || !entry.retiredTag.trim() || /\s/.test(entry.retiredTag)) {
        errors.push(`Retired version "${entry.id}" must declare a non-empty retiredTag without whitespace.`);
      } else if (checkTags && !gitTagExists(entry.retiredTag, rootDir)) {
        errors.push(`Retired version "${entry.id}" retiredTag "${entry.retiredTag}" does not exist as a git tag.`);
      }
      if (typeof entry.retirementAdr !== "string" || !adrPathPattern.test(entry.retirementAdr)) {
        errors.push(`Retired version "${entry.id}" must link a numbered ADR path in retirementAdr (got ${JSON.stringify(entry.retirementAdr)}).`);
      } else if (checkFiles && !existsSync(resolve(rootDir, entry.retirementAdr))) {
        errors.push(`Retired version "${entry.id}" retirementAdr does not exist: ${entry.retirementAdr}.`);
      }
      if (typeof entry.reason !== "string" || !entry.reason.trim()) {
        errors.push(`Retired version "${entry.id}" must record a non-empty reason.`);
      }
      if (checkFiles && existsSync(resolve(rootDir, "legacy", entry.id))) {
        errors.push(`Retired version "${entry.id}" still exists on disk at legacy/${entry.id}/.`);
      }
      if (checkDist && existsSync(resolve(rootDir, distDir, "legacy", entry.id))) {
        errors.push(`Retired version "${entry.id}" must not be packaged in ${distDir}/legacy/${entry.id}/.`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid versions manifest:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  }
  return manifest;
}

export function loadVersionsManifest(options = {}) {
  const { rootDir = defaultRoot, checkFiles = false, checkDist = false, checkTags = false, distDir = "dist" } = options;
  const manifestPath = resolve(rootDir, "versions.json");
  const raw = readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(raw);
  return validateManifest(manifest, { rootDir, checkFiles, checkDist, checkTags, distDir });
}

export function getViteBuildInputs(manifest, rootDir = defaultRoot) {
  const inputs = {};
  for (const version of manifest.versions) {
    if (version.build?.type === "vite-entry") {
      inputs[version.id] = resolve(rootDir, version.entryHtml);
    }
  }
  return inputs;
}

export function getStaticDirCopies(manifest, rootDir = defaultRoot) {
  const copies = [];
  for (const version of manifest.versions) {
    if (version.build?.type === "static-dir") {
      const outSubdir = version.route.replace(/^\/+|\/+$/g, "");
      copies.push({
        id: version.id,
        route: version.route,
        sourceDir: resolve(rootDir, version.build.sourceDir),
        outSubdir,
      });
    }
  }
  return copies;
}

export function buildCheckMatrix(manifest) {
  const entries = [];
  for (const version of manifest.versions) {
    for (const formFactor of manifest.formFactors) {
      for (const route of version.routes) {
        entries.push({
          version,
          formFactor,
          route,
          url: resolveVersionRouteUrl(version, route.path),
          expectRotatePrompt: expectsRotatePrompt(version, formFactor),
        });
      }
    }
  }
  return entries;
}

export function promoteVersion(manifest, { incoming, outgoingEntryHtml, outgoingBuild }) {
  const next = structuredClone(manifest);
  const outgoing = next.versions.find((v) => v.status === "current");
  if (!outgoing) throw new Error("No current version found to demote.");
  outgoing.status = "legacy";
  outgoing.route = `/legacy/${outgoing.id}/`;
  if (outgoingEntryHtml) outgoing.entryHtml = outgoingEntryHtml;
  if (outgoingBuild) outgoing.build = outgoingBuild;

  next.current = incoming.id;
  next.versions.unshift({
    ...incoming,
    status: "current",
    route: "/",
  });
  return validateManifest(next);
}

export function retireVersion(manifest, { id, retiredTag, retirementAdr, reason }, options = {}) {
  const next = structuredClone(manifest);
  const index = next.versions.findIndex((v) => v.id === id);
  if (index === -1) throw new Error(`Version "${id}" is not registered in "versions".`);
  const target = next.versions[index];
  if (target.status === "current") {
    throw new Error(`Cannot retire current version "${id}". Promote a replacement first.`);
  }
  const legacyVersions = next.versions
    .filter((v) => v.status === "legacy")
    .sort((a, b) => versionNumber(a.id) - versionNumber(b.id));
  if (legacyVersions[0]?.id !== id) {
    throw new Error(
      `ADR-0010 retires the oldest deployed legacy version first: "${legacyVersions[0].id}" is older than "${id}".`,
    );
  }

  next.versions.splice(index, 1);
  next.retired.push({
    id: target.id,
    label: target.label,
    route: target.route,
    retiredTag,
    retirementAdr,
    reason,
  });
  return validateManifest(next, options);
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith("--")) {
      flags[args[i].slice(2)] = args[i + 1];
      i += 1;
    }
  }
  return flags;
}

function main(args) {
  const mode = args[0] ?? "--check";
  if (mode === "--retire") {
    const id = args[1];
    const flags = parseFlags(args.slice(2));
    if (!id || !flags.tag || !flags.adr || !flags.reason) {
      throw new Error(
        'Usage: node .github/scripts/versions-manifest.mjs --retire <vN> --tag <git-tag> --adr <docs/adr/NNNN-....md> --reason "<reason>"',
      );
    }
    const manifest = loadVersionsManifest({ checkFiles: false });
    const updated = retireVersion(
      manifest,
      {
        id,
        retiredTag: flags.tag,
        retirementAdr: flags.adr,
        reason: flags.reason,
      },
      { rootDir: defaultRoot, checkTags: true },
    );
    writeFileSync(resolve(defaultRoot, "versions.json"), `${JSON.stringify(updated, null, 2)}\n`);
    console.log(`Retired ${id} in versions.json (tag=${flags.tag}, adr=${flags.adr}). Remove legacy/${id}/ and run npm run versions:check.`);
    return;
  }

  if (mode !== "--check" && mode !== "--check-dist") {
    throw new Error("Usage: node .github/scripts/versions-manifest.mjs [--check|--check-dist|--retire ...]");
  }
  const manifest = loadVersionsManifest({
    checkFiles: true,
    checkDist: mode === "--check-dist",
    checkTags: true,
  });
  const legacyList = manifest.versions.filter((v) => v.status === "legacy").map((v) => `${v.id} (${v.route})`);
  const retiredList = manifest.retired.map((v) => v.id);
  console.log(
    `Versions manifest valid: current=${manifest.current} (/), legacy=[${legacyList.join(", ")}], retired=[${retiredList.join(", ")}], formFactors=${manifest.formFactors.length}.`,
  );
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
