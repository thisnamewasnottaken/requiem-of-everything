# Map spec scenarios to verification evidence

## Status

Proposed

## Context and problem statement

[ADR-0012](0012-adopt-spec-kit-and-generated-architecture-views.md) adopted GitHub Spec Kit (`spec.md`, `plan.md`, `tasks.md`) and [ADR-0015](0015-complete-the-owner-interview.md) froze the clean-room rebuild baseline and review evidence format. However, requirements and acceptance scenarios in [the clean-room rebuild spec](../../specs/001-clean-room-rebuild/spec.md) lacked stable IDs and had no validated link to automated tests, data validators, or named manual acceptance artifacts. Without a machine-checked mapping, requirements can drift from tests or rely on unnamed manual reviews.

## Considered options

| Option | Trade-off |
| --- | --- |
| Keep an informal reference table inside `spec.md` | Zero tooling, but broken test links, unmapped requirements, and unnamed manual checks go undetected. |
| Store a separate `evidence.json` file alongside `spec.md` | Easy to parse, but less readable on GitHub without clickable links and adds a second format alongside Markdown Spec Kit artifacts. |
| Add a structured sibling `evidence.md` per Spec Kit feature package with a Node validator | Readable and reviewable on GitHub with clickable relative links, fits the Markdown-first Spec Kit scaffold with zero new dependencies, and enforces 1-to-1 coverage and path/artifact checks in CI. |

## Decision outcome

Adopt a sibling `evidence.md` artifact (from [.specify/templates/evidence-template.md](../../.specify/templates/evidence-template.md)) in every Spec Kit feature package under `specs/NNN-feature/`. Give each requirement or acceptance scenario in `spec.md` a stable ID (`FR-###`, `SC-###`, or `REQ-##`), map every ID in `evidence.md` as `automated`, `manual`, or `mixed`, and register every named manual acceptance artifact (`manual:<kebab-id>`) in `## Manual acceptance artifacts`.

Validate all `specs/*/evidence.md` mappings with `.github/scripts/spec-evidence.mjs` (`npm run spec:evidence` / `npm run spec:check`) in the Architecture PR workflow. Changes to the validator do not trigger the [path-based ADR guard](../../CONTRIBUTING.md#architecture-review) on their own. This change updates specification tooling and governance only; it introduces no runtime, data, or deployment boundary change (H1–H3 remain unchanged).

The Spec Kit command prompts hand off planned evidence from planning to task generation, preserve mappings when requirements change, and verify the completed mapping before opening a PR. This documentation alignment does not change validator behavior or architecture boundaries.

## Consequences

- Adding a requirement to `spec.md` or renaming/deleting a referenced test or validator fails CI until `evidence.md` is updated.
- Manual acceptance gates remain explicit and named rather than silent gaps, preserving [ADR-0011](0011-require-maintainer-approval-for-major-rebuilds.md) (automated tests support but do not replace maintainer approval for major rebuilds).
- Contributors must maintain `evidence.md` alongside `spec.md` when adding or retiring requirements; the Markdown table format keeps diffs concise and reviewable.
