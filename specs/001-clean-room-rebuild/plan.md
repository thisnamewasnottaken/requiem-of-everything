# Implementation Plan: Clean-room rebuild

**Spec**: [spec.md](spec.md) · **Status**: Rebuild approach only; implementation choices remain open.

## Summary

Use the reference inventory to prepare a fixed, versioned input pack of approved specs, datasets, licensed assets, [design inputs](../../docs/design-input-pack/v1/README.md) and independent acceptance tests. Reuse the same evaluation for each model. Verify each approved requirement and its contracts are implementable without previous implementation source; raise missing inputs with the owner.

## Source access

1. **Before the first candidate:** Give the rebuild agent the frozen input pack, not a checkout or history containing previous implementation source. Keep old source out of fixtures and reference bundles; use independent acceptance tests. Raise ambiguities as spec questions rather than inspecting the old implementation.
2. **After the first candidate exists:** Keep that candidate as the comparison baseline. Agents may inspect the previous implementation only for specific compatibility fixes, such as preserving a published URL or an existing data contract. Record why each fix needed source access. Do not use this pass to reimplement prior behavior or design that was not a compatibility requirement.

## Constitution Check

Trace the plan to the [constitution](../../.specify/memory/constitution.md), the [architecture index](../../docs/architecture/generated/index.md) and relevant ADRs. GitHub Pages, bundled core data, user-owned optional services and version retention are accepted boundaries. The current framework and page layout are not mandated. Resolve scope, artifacts and fixtures through the [open questions](../../docs/architecture/open-questions.md).

## Verification and handoff

Use the [UI acceptance checklist](../../CONTRIBUTING.md#ui-acceptance-checklist), test applicable desktop/tablet/phone orientations and input modes, and record outcome evidence and remaining gaps. Review visual identity, immediate control feedback, cinematic context shifts and reduced-motion equivalence against the constitution and approved pack. Obtain maintainer approval with the before-and-after artifact before promotion. Verify the outgoing edition at its new numbered route.
