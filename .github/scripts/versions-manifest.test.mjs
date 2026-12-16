import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  buildCheckMatrix,
  expectsRotatePrompt,
  getStaticDirCopies,
  getViteBuildInputs,
  loadVersionsManifest,
  promoteVersion,
  resolveDistHtmlPath,
  resolveVersionRouteUrl,
  retireVersion,
  validateManifest,
} from "./versions-manifest.mjs";

function createFixtureManifest() {
  return {
    schemaVersion: 1,
    current: "v2",
    formFactors: [
      { id: "desktop", category: "desktop", viewport: { width: 1440, height: 900 }, hasTouch: false },
      { id: "tablet-landscape", category: "tablet", viewport: { width: 1024, height: 768 }, hasTouch: true },
      { id: "tablet-portrait", category: "tablet", viewport: { width: 834, height: 1112 }, hasTouch: true },
      { id: "phone-landscape", category: "phone", viewport: { width: 844, height: 390 }, hasTouch: true },
      { id: "phone-portrait", category: "phone", viewport: { width: 390, height: 844 }, hasTouch: true },
    ],
    versions: [
      {
        id: "v2",
        label: "Requiem V2",
        status: "current",
        route: "/",
        entryHtml: "public/index.html",
        build: { type: "public-static" },
        portraitBehavior: { mode: "rotate-prompt", maxWidth: 640, text: "Rotate to landscape" },
        routes: [
          { path: "", name: "Home", readySelector: "#stage" },
          { path: "river.html", name: "River", readySelector: "#river" },
          { path: "hall.html", name: "Hall", readySelector: "#hall" },
          { path: "terms.html", name: "Terms", readySelector: "#terms" },
        ],
      },
      {
        id: "v1",
        label: "Requiem V1",
        status: "legacy",
        route: "/legacy/v1/",
        entryHtml: "legacy/v1/index.html",
        build: { type: "vite-entry" },
        portraitBehavior: { mode: "interactive" },
        routes: [{ path: "", name: "Timeline", readySelector: "#root" }],
      },
    ],
    retired: [],
  };
}

test("repository versions.json is valid and matches files on disk", () => {
  const manifest = loadVersionsManifest({ checkFiles: true });
  const currentEntries = manifest.versions.filter((v) => v.status === "current");
  assert.equal(currentEntries.length, 1);
  assert.equal(currentEntries[0].id, manifest.current);
  assert.equal(currentEntries[0].route, "/");

  for (const version of manifest.versions.filter((v) => v.status === "legacy")) {
    assert.equal(version.route, `/legacy/${version.id}/`);
  }

  const expectedViteIds = manifest.versions.filter((v) => v.build.type === "vite-entry").map((v) => v.id).sort();
  assert.deepEqual(Object.keys(getViteBuildInputs(manifest)).sort(), expectedViteIds);

  const expectedStaticIds = manifest.versions.filter((v) => v.build.type === "static-dir").map((v) => v.id).sort();
  assert.deepEqual(getStaticDirCopies(manifest).map((c) => c.id).sort(), expectedStaticIds);

  const totalRoutes = manifest.versions.reduce((sum, v) => sum + v.routes.length, 0);
  assert.equal(buildCheckMatrix(manifest).length, totalRoutes * manifest.formFactors.length);
});

test("promoting a new current version scales packaging inputs, static copies, and browser matrix", () => {
  const promoted = promoteVersion(createFixtureManifest(), {
    outgoingEntryHtml: "legacy/v2/index.html",
    outgoingBuild: { type: "static-dir", sourceDir: "legacy/v2" },
    incoming: {
      id: "v3",
      label: "Requiem V3",
      entryHtml: "index.html",
      build: { type: "vite-entry" },
      portraitBehavior: { mode: "rotate-prompt", maxWidth: 640, text: "Rotate to landscape" },
      routes: [{ path: "", name: "Home", readySelector: "#app" }],
    },
  });

  assert.equal(promoted.current, "v3");
  assert.deepEqual(
    promoted.versions.map((v) => [v.id, v.status, v.route]),
    [
      ["v3", "current", "/"],
      ["v2", "legacy", "/legacy/v2/"],
      ["v1", "legacy", "/legacy/v1/"],
    ],
  );

  const inputs = getViteBuildInputs(promoted, "/repo");
  assert.deepEqual(Object.keys(inputs).sort(), ["v1", "v3"]);
  assert.equal(inputs.v3, "/repo/index.html");
  assert.equal(inputs.v1, "/repo/legacy/v1/index.html");

  const staticCopies = getStaticDirCopies(promoted, "/repo");
  assert.deepEqual(staticCopies, [
    { id: "v2", route: "/legacy/v2/", sourceDir: "/repo/legacy/v2", outSubdir: "legacy/v2" },
  ]);

  const matrix = buildCheckMatrix(promoted);
  const urls = new Set(matrix.map((entry) => entry.url));
  assert.ok(urls.has("./"));
  assert.ok(urls.has("legacy/v2/"));
  assert.ok(urls.has("legacy/v2/river.html"));
  assert.ok(urls.has("legacy/v1/"));

  const totalRoutes = promoted.versions.reduce((sum, v) => sum + v.routes.length, 0);
  assert.equal(matrix.length, totalRoutes * promoted.formFactors.length);
});

test("retiring the oldest legacy version removes it from packaging and browser checks while recording ADR and tag", () => {
  const withThree = promoteVersion(createFixtureManifest(), {
    outgoingEntryHtml: "legacy/v2/index.html",
    outgoingBuild: { type: "static-dir", sourceDir: "legacy/v2" },
    incoming: {
      id: "v3",
      label: "Requiem V3",
      entryHtml: "index.html",
      build: { type: "vite-entry" },
      portraitBehavior: { mode: "interactive" },
      routes: [{ path: "", name: "Home", readySelector: "#app" }],
    },
  });

  // Cannot retire current version or skip an older legacy version.
  assert.throws(
    () =>
      retireVersion(withThree, {
        id: "v3",
        retiredTag: "v3-final",
        retirementAdr: "docs/adr/0017-retire-v3.md",
        reason: "Not allowed",
      }),
    /Cannot retire current version/,
  );
  assert.throws(
    () =>
      retireVersion(withThree, {
        id: "v2",
        retiredTag: "legacy-v2-final",
        retirementAdr: "docs/adr/0017-retire-v2.md",
        reason: "Out of order",
      }),
    /oldest deployed legacy version first/,
  );

  const afterRetire = retireVersion(withThree, {
    id: "v1",
    retiredTag: "legacy-v1-final",
    retirementAdr: "docs/adr/0017-retire-v1.md",
    reason: "Pages artifact size limit reached",
  });

  assert.deepEqual(
    afterRetire.versions.map((v) => v.id),
    ["v3", "v2"],
  );
  assert.deepEqual(afterRetire.retired, [
    {
      id: "v1",
      label: "Requiem V1",
      route: "/legacy/v1/",
      retiredTag: "legacy-v1-final",
      retirementAdr: "docs/adr/0017-retire-v1.md",
      reason: "Pages artifact size limit reached",
    },
  ]);
  assert.deepEqual(Object.keys(getViteBuildInputs(afterRetire, "/repo")), ["v3"]);
  assert.equal(
    buildCheckMatrix(afterRetire).some((entry) => entry.version.id === "v1"),
    false,
  );
});

test("route URL and dist path resolution work for root and legacy versions", () => {
  const v2 = { id: "v2", route: "/" };
  const v1 = { id: "v1", route: "/legacy/v1/" };
  assert.equal(resolveVersionRouteUrl(v2, ""), "./");
  assert.equal(resolveVersionRouteUrl(v2, "river.html"), "river.html");
  assert.equal(resolveVersionRouteUrl(v1, ""), "legacy/v1/");
  assert.equal(resolveDistHtmlPath(v2, ""), join("dist", "index.html"));
  assert.equal(resolveDistHtmlPath(v2, "hall.html"), join("dist", "hall.html"));
  assert.equal(resolveDistHtmlPath(v1, ""), join("dist", "legacy", "v1", "index.html"));
});

test("portrait rotate-prompt expectation respects version mode and maxWidth", () => {
  const manifest = createFixtureManifest();
  const v2 = manifest.versions.find((v) => v.id === "v2");
  const v1 = manifest.versions.find((v) => v.id === "v1");
  const byId = Object.fromEntries(manifest.formFactors.map((ff) => [ff.id, ff]));

  assert.equal(expectsRotatePrompt(v2, byId["phone-portrait"]), true);
  assert.equal(expectsRotatePrompt(v2, byId["phone-landscape"]), false);
  assert.equal(expectsRotatePrompt(v2, byId["tablet-portrait"]), false);
  assert.equal(expectsRotatePrompt(v2, byId["desktop"]), false);
  assert.equal(expectsRotatePrompt(v1, byId["phone-portrait"]), false);
});

test("rejects mismatched current version, invalid legacy route, and missing form factor categories", () => {
  const badCurrent = createFixtureManifest();
  badCurrent.current = "v9";
  assert.throws(() => validateManifest(badCurrent), /current.*v9/);

  const badLegacyRoute = createFixtureManifest();
  badLegacyRoute.versions.find((v) => v.id === "v1").route = "/v1/";
  assert.throws(() => validateManifest(badLegacyRoute), /must use route "\/legacy\/v1\/"/);

  const missingPhone = createFixtureManifest();
  missingPhone.formFactors = missingPhone.formFactors.filter((ff) => ff.category !== "phone");
  assert.throws(() => validateManifest(missingPhone), /must cover "phone"/);

  const missingLandingRoute = createFixtureManifest();
  missingLandingRoute.versions.find((v) => v.id === "v2").routes = [
    { path: "river.html", name: "River", readySelector: "#river" },
  ];
  assert.throws(() => validateManifest(missingLandingRoute), /must include its landing route/);
});

test("detects unregistered legacy dirs, missing dist outputs, and leftover retired dirs or missing retirement ADRs", () => {
  const root = mkdtempSync(join(tmpdir(), "requiem-versions-test-"));
  try {
    mkdirSync(join(root, "public"), { recursive: true });
    mkdirSync(join(root, "legacy", "v1"), { recursive: true });
    mkdirSync(join(root, "legacy", "v2"), { recursive: true });
    writeFileSync(join(root, "public", "index.html"), "<!doctype html>");
    writeFileSync(join(root, "legacy", "v1", "index.html"), "<!doctype html>");
    writeFileSync(join(root, "legacy", "v2", "index.html"), "<!doctype html>");

    const manifest = createFixtureManifest();
    assert.throws(
      () => validateManifest(manifest, { rootDir: root, checkFiles: true }),
      /Unregistered legacy directory on disk: legacy\/v2\//,
    );

    rmSync(join(root, "legacy", "v2"), { recursive: true, force: true });
    assert.throws(
      () => validateManifest(manifest, { rootDir: root, checkFiles: true, checkDist: true }),
      /Missing built output/,
    );

    mkdirSync(join(root, "dist", "legacy", "v1"), { recursive: true });
    for (const file of ["index.html", "river.html", "hall.html", "terms.html"]) {
      writeFileSync(join(root, "dist", file), "<!doctype html>");
    }
    writeFileSync(join(root, "dist", "legacy", "v1", "index.html"), "<!doctype html>");

    assert.doesNotThrow(() => validateManifest(manifest, { rootDir: root, checkFiles: true, checkDist: true }));

    // Retired version checks: ADR must exist and legacy/v1 & dist/legacy/v1 must be removed.
    const retired = retireVersion(manifest, {
      id: "v1",
      retiredTag: "legacy-v1-final",
      retirementAdr: "docs/adr/0017-retire-v1.md",
      reason: "Artifact limit",
    });
    assert.throws(
      () => validateManifest(retired, { rootDir: root, checkFiles: true, checkDist: true }),
      /retirementAdr does not exist/,
    );
    mkdirSync(join(root, "docs", "adr"), { recursive: true });
    writeFileSync(join(root, "docs", "adr", "0017-retire-v1.md"), "# Retire V1\n");
    assert.throws(
      () => validateManifest(retired, { rootDir: root, checkFiles: true, checkDist: true }),
      /still exists on disk at legacy\/v1\//,
    );
    rmSync(join(root, "legacy", "v1"), { recursive: true, force: true });
    assert.throws(
      () => validateManifest(retired, { rootDir: root, checkFiles: true, checkDist: true }),
      /must not be packaged in dist\/legacy\/v1\//,
    );
    rmSync(join(root, "dist", "legacy", "v1"), { recursive: true, force: true });
    assert.doesNotThrow(() => validateManifest(retired, { rootDir: root, checkFiles: true, checkDist: true }));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("retirement tag validation rejects nonexistent git tags and accepts existing tags", () => {
  const root = mkdtempSync(join(tmpdir(), "requiem-versions-tag-test-"));
  try {
    execFileSync("git", ["init"], { cwd: root, stdio: "ignore" });
    execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: root, stdio: "ignore" });
    execFileSync("git", ["config", "user.name", "Test"], { cwd: root, stdio: "ignore" });
    writeFileSync(join(root, "README.md"), "test\n");
    execFileSync("git", ["add", "README.md"], { cwd: root, stdio: "ignore" });
    execFileSync("git", ["commit", "-m", "init"], { cwd: root, stdio: "ignore" });
    execFileSync("git", ["tag", "-a", "legacy-v1-final", "-m", "Retire V1"], { cwd: root, stdio: "ignore" });

    assert.throws(
      () =>
        retireVersion(
          createFixtureManifest(),
          {
            id: "v1",
            retiredTag: "legacy-v1-typo",
            retirementAdr: "docs/adr/0017-retire-v1.md",
            reason: "Artifact limit",
          },
          { rootDir: root, checkTags: true },
        ),
      /does not exist as a git tag/,
    );

    const retired = retireVersion(
      createFixtureManifest(),
      {
        id: "v1",
        retiredTag: "legacy-v1-final",
        retirementAdr: "docs/adr/0017-retire-v1.md",
        reason: "Artifact limit",
      },
      { rootDir: root, checkTags: true },
    );
    assert.equal(retired.retired[0].retiredTag, "legacy-v1-final");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
