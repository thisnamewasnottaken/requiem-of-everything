---
architecture: ../current-state.calm.json
---
<!-- Generated from CALM by Docify. Do not edit. Run npm run architecture:generate. -->
# Requiem of Everything — architecture

## 1. Introduction and goals

See the [constitution](../../../.specify/memory/constitution.md) for product outcomes and the [architecture index](index.md) to find the relevant specifications and decisions.

## 2. Architecture constraints

{{{metadata.scope}}}

| Constraint | Requirement | Decision |
| --- | --- | --- |
{{#each metadata.accepted-constraints}}
| `{{id}}` (`{{node}}`) | {{{requirement}}} | [ADR](../{{decision-record}}) |
{{/each}}

<!-- CALM diagram views -->

## 7. Deployment view

See the [deployment and build notes](../README.md#build-deployment-and-runtime-boundaries) for artifact assembly and deployment-base handling.

## 9. Architecture decisions

See the [ADR index](../../adr/README.md) and [owner interview decision index](../open-questions.md). The views do not prescribe the reference framework or page structure for future builds.
