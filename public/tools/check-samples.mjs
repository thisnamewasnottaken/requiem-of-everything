import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('../..', import.meta.url));
const publicDir = join(rootDir, 'public');
const samplesDir = join(publicDir, 'samples');
const auditionDir = join(samplesDir, 'audition');
const manifestPath = join(samplesDir, 'manifest.json');
const soundPath = join(publicDir, 'common', 'sound.js');
const docPath = join(rootDir, 'docs', 'sample-licences.md');

const VALID_STATUSES = new Set(['verified', 'partial', 'unresolved']);
const SHA_RE = /^[0-9a-f]{40}$/;
const EXPECTED_FALLBACK_PATCHES = ['bells', 'englishhorn', 'lute', 'recorder', 'strings'];

function walkMp3(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (full === auditionDir) continue;
    if (entry.isDirectory()) walkMp3(full, out);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.mp3')) out.push(full);
  }
  return out;
}

function encodePath(path) {
  return path.split('/').map(segment => encodeURIComponent(segment)).join('/');
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const docText = readFileSync(docPath, 'utf8');
const soundText = readFileSync(soundPath, 'utf8');

const diskFiles = new Set(
  walkMp3(samplesDir).map(full => relative(publicDir, full).split(sep).join('/'))
);

const referencedFiles = new Set();
const statusCounts = { verified: new Set(), partial: new Set(), unresolved: new Set() };
const issues = [];

const patchNames = Object.keys(manifest);
assert.ok(patchNames.length > 0, 'manifest.json must define at least one patch');

for (const [patch, entry] of Object.entries(manifest)) {
  if (!Array.isArray(entry.layers) || entry.layers.length === 0) {
    issues.push(`${patch}: missing or empty layers`);
    continue;
  }
  const patchUrls = new Set();
  for (const layer of entry.layers) {
    if (!Array.isArray(layer.vel) || layer.vel.length !== 2) {
      issues.push(`${patch}: invalid vel range`);
    }
    if (!layer.notes || typeof layer.notes !== 'object') {
      issues.push(`${patch}: missing notes map`);
      continue;
    }
    for (const [note, url] of Object.entries(layer.notes)) {
      if (typeof url !== 'string' || !url.startsWith('samples/')) {
        issues.push(`${patch}: invalid sample URL for note ${note}: ${url}`);
        continue;
      }
      if (url.includes('#') || url.includes('?')) {
        issues.push(`${patch}: sample URL must percent-encode '#' and '?' for browser fetch: ${url}`);
        continue;
      }
      patchUrls.add(url);
      const decoded = decodeURIComponent(url);
      referencedFiles.add(decoded);
      if (!existsSync(join(publicDir, decoded))) {
        issues.push(`${patch}: missing file on disk for ${url} (${decoded})`);
      }
    }
  }

  const prov = entry.provenance;
  if (!prov || typeof prov !== 'object') {
    issues.push(`${patch}: missing provenance block`);
    continue;
  }
  for (const field of ['source', 'repository', 'branch', 'commit', 'upstreamVersion', 'license', 'licenseStatus', 'attribution', 'verifiedAt']) {
    if (typeof prov[field] !== 'string' || !prov[field].trim()) {
      issues.push(`${patch}: provenance.${field} must be a non-empty string`);
    }
  }
  if (!SHA_RE.test(prov.commit ?? '')) {
    issues.push(`${patch}: provenance.commit must be a 40-char hex SHA (got ${prov.commit})`);
  }
  if (!VALID_STATUSES.has(prov.licenseStatus)) {
    issues.push(`${patch}: invalid provenance.licenseStatus ${prov.licenseStatus}`);
  }
  if (prov.licenseStatus === 'verified') {
    if (prov.unresolved !== null) {
      issues.push(`${patch}: verified patch must have provenance.unresolved === null`);
    }
  } else if (typeof prov.unresolved !== 'string' || !prov.unresolved.trim()) {
    issues.push(`${patch}: ${prov.licenseStatus} patch must record non-empty provenance.unresolved`);
  }

  if (!Array.isArray(prov.evidence) || prov.evidence.length === 0) {
    issues.push(`${patch}: provenance.evidence must be a non-empty array`);
  } else {
    for (const ev of prov.evidence) {
      if (typeof ev?.label !== 'string' || !ev.label.trim()) {
        issues.push(`${patch}: evidence item missing label`);
      }
      if (typeof ev?.url !== 'string' || !ev.url.startsWith('https://')) {
        issues.push(`${patch}: evidence item has invalid url ${ev?.url}`);
      }
    }
  }

  if (!prov.files || typeof prov.files !== 'object') {
    issues.push(`${patch}: provenance.files must be an object`);
    continue;
  }
  const provFileKeys = new Set(Object.keys(prov.files));
  for (const url of patchUrls) {
    if (!provFileKeys.has(url)) issues.push(`${patch}: provenance.files missing entry for ${url}`);
  }
  for (const url of provFileKeys) {
    if (!patchUrls.has(url)) issues.push(`${patch}: provenance.files has unreferenced entry ${url}`);
  }
  for (const [url, fileInfo] of Object.entries(prov.files)) {
    if (typeof fileInfo?.upstreamPath !== 'string' || !fileInfo.upstreamPath.trim()) {
      issues.push(`${patch}: ${url} missing upstreamPath`);
      continue;
    }
    const expectedUrl = `${prov.repository}/blob/${prov.commit}/${encodePath(fileInfo.upstreamPath)}`;
    if (fileInfo.upstreamUrl !== expectedUrl) {
      issues.push(`${patch}: ${url} upstreamUrl mismatch (expected ${expectedUrl}, got ${fileInfo.upstreamUrl})`);
    }
    if (VALID_STATUSES.has(prov.licenseStatus)) {
      statusCounts[prov.licenseStatus].add(decodeURIComponent(url));
    }
  }

  if (!docText.includes(`\`${patch}\``)) {
    issues.push(`docs/sample-licences.md missing patch entry for \`${patch}\``);
  }
}

for (const diskFile of diskFiles) {
  if (!referencedFiles.has(diskFile)) {
    issues.push(`Orphaned sample file on disk not in manifest.json: ${diskFile}`);
  }
}

if (manifest.oohs && manifest.choir) {
  assert.deepEqual(
    manifest.oohs.provenance.files,
    manifest.choir.provenance.files,
    'oohs provenance.files must match choir provenance.files'
  );
}

const patchesMatch = soundText.match(/export const PATCHES = \{([\s\S]*?)\n\};/);
assert.ok(patchesMatch, 'Could not locate PATCHES in public/common/sound.js');
const soundPatches = [...patchesMatch[1].matchAll(/^\s*([a-z0-9_]+)\s*:/gm)].map(m => m[1]);
const fallbackPatches = soundPatches.filter(id => !manifest[id]).sort();
assert.deepEqual(
  fallbackPatches,
  EXPECTED_FALLBACK_PATCHES,
  `Unexpected hosted fallback patches in sound.js: ${fallbackPatches.join(', ')}`
);
for (const fallback of fallbackPatches) {
  if (!docText.includes(`\`${fallback}\``)) {
    issues.push(`docs/sample-licences.md missing fallback patch \`${fallback}\``);
  }
}

assert.deepEqual(issues, [], `Sample licence validation failed:\n${issues.join('\n')}`);
console.log(
  `Sample licence mapping valid: ${patchNames.length} patches, ${diskFiles.size} distinct files ` +
  `(${statusCounts.verified.size} verified, ${statusCounts.partial.size} partial, ${statusCounts.unresolved.size} unresolved), ` +
  `${fallbackPatches.length} hosted fallback patches documented.`
);
