# Architecture decision records

Use [Markdown Architectural Decision Records (MADR)](https://adr.github.io/madr/). Architecture decisions need stable, reviewable records alongside the specs and model; implementation notes alone do not record the alternatives and trade-offs.

- [ADR-0001: Adopt CALM and spec-driven change control](0001-adopt-calm-and-spec-driven-change-control.md) — Superseded by ADR-0012.
- [ADR-0002: Organize progressive exploration around time](0002-organize-progressive-exploration-around-time.md) — Accepted (product principle, no implementation commitment).
- [ADR-0003: Separate editorial scope from the data model](0003-separate-editorial-scope-from-data-model.md) — Accepted (editorial scope and data contract invariant, no storage choice).
- [ADR-0004: Separate influenced works and record evidence](0004-separate-influenced-works-and-record-evidence.md) — Accepted (editorial boundary and evidence).
- [ADR-0005: Gate modern descendant media on reuse rights](0005-gate-modern-descendant-media-on-reuse-rights.md) — Accepted (publication rights and visible blocking).
- [ADR-0006: Require static delivery on GitHub Pages](0006-require-static-delivery-on-github-pages.md) — Accepted (deployment and runtime boundary).
- [ADR-0007: Keep core data bundled and user services user-owned](0007-keep-core-bundled-and-user-services-user-owned.md) — Accepted (data, persistence and inference boundaries).
- [ADR-0008: Use showmanship to reveal relationships](0008-use-showmanship-to-reveal-relationships.md) — Accepted (emotional and interaction principle).
- [ADR-0009: Provide contextual guidance without a required tour](0009-provide-contextual-guidance-without-a-required-tour.md) — Accepted (exploration and guidance principle).
- [ADR-0010: Retain rebuilds at versioned legacy routes](0010-retain-rebuilds-at-versioned-legacy-routes.md) — Accepted (deployment and retirement policy).
- [ADR-0011: Require maintainer approval for major rebuilds](0011-require-maintainer-approval-for-major-rebuilds.md) — Accepted (rebuild acceptance policy).
- [ADR-0012: Adopt Spec Kit and generated architecture views](0012-adopt-spec-kit-and-generated-architecture-views.md) — Accepted (Spec Kit, CALM Docify and agent reading order).
- [ADR-0013: Enforce source isolation and set design principles for rebuilds](0013-enforce-source-isolation-and-set-design-principles.md) — Accepted (source access, visual identity and motion).
- [ADR-0014: Separate rebuild requirements from historical references](0014-separate-rebuild-requirements-from-historical-references.md) — Accepted (documentation disposition; no runtime or scope change).
- [ADR-0015: Complete the owner interview and freeze the rebuild baseline](0015-complete-the-owner-interview.md) — Accepted (audience, input pack, compatibility, platform, localization, performance, review evidence, editorial ambiguity, evidence display, corpus scaling and non-goals).
- [ADR-0016: Drive packaging, retirement, and PR browser checks from a version manifest](0016-drive-build-and-browser-checks-from-version-manifest.md) — Proposed (single edition manifest for Vite packaging, Pages checks, ADR-backed retirement, and cross-form-factor PR browser checks).
- [ADR-0017: Limit GitHub Pages published files to runtime site assets](0017-limit-pages-published-files.md) — Proposed (allowlist runtime `public/` assets copied into `dist/` and verify before Pages upload).
- [ADR-0018: Map spec scenarios to verification evidence](0018-map-spec-scenarios-to-evidence.md) — Proposed (Spec Kit `evidence.md` mapping and CI validator; no runtime or deployment boundary change).
- [ADR-0019: Record audio sample provenance and licence evidence in the sample manifest](0019-record-audio-sample-provenance-and-licence-evidence.md) — Proposed (manifest provenance metadata, pinned sample builder commits, and offline validation; no runtime or deployment boundary change).
- [ADR-0020: Refresh build and test tooling](0020-refresh-build-and-test-tooling.md) — Proposed (dependency and GitHub Actions updates with Node.js 22 for CI; no application runtime or hosting boundary change).
- [ADR-0021: Expand the bundled Requiem and Irish corpus](0021-expand-the-bundled-requiem-and-irish-corpus.md) — Proposed (guarded content disposition; no architecture boundary change).
- [ADR-0022: Remove unused V1 service clients](0022-remove-unused-v1-service-clients.md) — Proposed (remove unused clients and dev proxy; no shipped runtime or deployment boundary change).
- [ADR-001 through ADR-007](../history/v1-architecture.md#2-key-architecture-decisions) — Historical V1 decisions; their original IDs are unchanged. None constitutes a mandate for future rebuilds.

## Make a decision

1. Start from [the template](template.md) in a new `NNNN-short-title.md` file. Choose the next unused four-digit ID; keep that ID after merge and cross-link related specs, model nodes and principles.
2. Record a **Proposed** decision and give reviewers the context, viable options, choice and downsides. Use **Accepted** only for a decision with explicit approval; a proposed implementation choice is not a rebuild constraint. Use **Rejected** for a declined proposal and **Superseded** when a later accepted decision replaces it; link both records. Do not rewrite an accepted trade-off in place.
3. Architecture-sensitive changes need a real ADR addition or update in the PR. The [path-based guard](../../CONTRIBUTING.md#architecture-review) checks specific boundary files, not routine implementation changes. Reviewers still require a record for architecture decisions outside those paths. A label, PR checkbox, deletion, template edit or filename-only change is not a substitute.
4. Fill in `## Decision outcome` and remove the template instruction entirely. The guard rejects an empty outcome or one that still contains the placeholder, even if other text was added.
