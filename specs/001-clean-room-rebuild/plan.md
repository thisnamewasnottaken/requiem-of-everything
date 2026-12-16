# Implementation Plan: Clean-room rebuild

**Spec**: [spec.md](spec.md) · **Evidence**: [evidence.md](evidence.md) · **Status**: Accepted rebuild approach; implementation framework and page structure remain open.

## Summary

Use the reference inventory to prepare a fixed, versioned input pack of approved specs, datasets, licensed assets, [design inputs](../../docs/design-input-pack/v2/README.md) and independent acceptance tests. Reuse the same evaluation for each model. Verify each approved requirement and its contracts are implementable without previous implementation source; raise missing inputs with the owner.

## Source access

1. **Before the first candidate:** Give the rebuild agent the frozen input pack, including approved mood-board inputs but no full screenshots of the previous interface, not a checkout or history containing previous implementation source. Keep old source out of fixtures and reference bundles; use independent acceptance tests. Raise ambiguities as spec questions rather than inspecting the old implementation.
2. **After the first candidate exists:** Keep that candidate as the comparison baseline. Agents may inspect the previous implementation only for specific compatibility fixes, such as preserving a published URL or an existing data contract. Record why each fix needed source access. Do not use this pass to reimplement prior behavior or design that was not a compatibility requirement.

## Constitution Check

Trace the plan to the [constitution](../../.specify/memory/constitution.md), the [architecture index](../../docs/architecture/generated/index.md) and relevant ADRs. GitHub Pages, bundled core data, user-owned optional services and version retention are accepted boundaries. The current framework and page layout are not mandated. Use [ADR-0015](../../docs/adr/0015-complete-the-owner-interview.md) for the settled input pack, evidence, compatibility, platform, locale, performance and corpus boundaries. Measure the outgoing edition and obtain approval for the rebuild transfer budget before implementation.

## Verification and handoff

Use the [UI acceptance checklist](../../CONTRIBUTING.md#ui-acceptance-checklist), test applicable desktop/tablet/phone orientations and input modes, and record outcome evidence and remaining gaps. Review visual identity, immediate control feedback, cinematic context shifts and reduced-motion equivalence against the constitution and approved pack. Put the before-and-after evidence in the PR; attach short recordings only for critical interactions that screenshots and tests cannot prove, and never commit or deploy them. Obtain maintainer approval before promotion. Verify the outgoing edition at its new numbered route.
