# Scenario-to-Evidence Mapping: [FEATURE NAME]

**Feature**: `[###-feature-name]` · **Spec**: [spec.md](spec.md) · **Plan**: [plan.md](plan.md)

Every requirement or acceptance scenario ID in [spec.md](spec.md) (`FR-###`, `SC-###`, or `REQ-##`) must appear once in the mapping table below and point to at least one automated test/validator or a named manual acceptance artifact registered in [Manual acceptance artifacts](#manual-acceptance-artifacts). Validate changes with `npm run spec:evidence`.

## Scenario-to-evidence mapping

| ID | Requirement | Kind | Evidence | Notes |
| --- | --- | --- | --- | --- |
| `FR-001` | [Short requirement label] | `automated` | [example.spec.ts](../../e2e/example.spec.ts) | [What the automated test verifies] |
| `FR-002` | [Short requirement label] | `mixed` | [example.test.ts](../../src/__tests__/example.test.ts), `manual:ui-acceptance-checklist#cross-form-factor` | [What is automated and what the manual check proves] |
| `SC-001` | [Short outcome label] | `manual` | `manual:feature-review-artifact` | [Why manual evaluation is required and what it checks] |

## Manual acceptance artifacts

| Artifact | Where it lives | What it proves |
| --- | --- | --- |
| `manual:ui-acceptance-checklist` | PR `UI acceptance` section ([checklist](../../CONTRIBUTING.md#ui-acceptance-checklist)) | Desktop, tablet, and phone layouts, touch/keyboard input, focus visibility, and reduced motion. |
| `manual:feature-review-artifact` | PR `Verification and evidence` section | [Human-evaluated outcome or visual/editorial evidence that automated tests cannot establish alone.] |
