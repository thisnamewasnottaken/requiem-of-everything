# Implementation Plan: Clean-room rebuild

**Spec**: [spec.md](spec.md) · **Status**: Rebuild approach only; implementation choices remain open.

## Summary

Use the reference inventory to prepare a fixed, versioned input pack of approved specs, datasets, licensed assets and independent acceptance tests. Reuse the same evaluation for each model. Verify each approved requirement and its contracts are implementable without production implementation source; raise missing inputs with the owner.

## Constitution Check

Trace the plan to the [constitution](../../.specify/memory/constitution.md), the [architecture index](../../docs/architecture/generated/index.md) and relevant ADRs. GitHub Pages, bundled core data, user-owned optional services and version retention are accepted boundaries. The current framework and page layout are not mandated. Resolve scope, artifacts and fixtures through the [open questions](../../docs/architecture/open-questions.md).

## Verification and handoff

Use the [UI acceptance checklist](../../CONTRIBUTING.md#ui-acceptance-checklist), test applicable desktop/tablet/phone orientations and input modes, and record outcome evidence and remaining gaps. Obtain maintainer approval with the before-and-after artifact before promotion. Verify the outgoing edition at its new numbered route.
