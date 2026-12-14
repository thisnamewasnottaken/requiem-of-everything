---
architecture: ../current-state.calm.json
---
<!-- Generated from CALM by Docify. Do not edit. Run npm run architecture:generate. -->
# Architecture index

Start with the [constitution](../../../.specify/memory/constitution.md). Pick the relevant topic, then read its spec and decision before inspecting code.

- [Human-readable architecture (arc42)](arc42.md) · [Data architecture](arc42.md#data-architecture) · [Runtime flows](arc42.md#6-runtime-view)
- [CALM model](../current-state.calm.json)
- [V2 design input pack](../../design-input-pack/v2/README.md) (shipped reference, not a rebuild mandate)
- [Decision index](../../adr/README.md)
- [Owner interview outcome (ADR-0015)](../../adr/0015-complete-the-owner-interview.md)

| Topic | CALM IDs | Read next |
| --- | --- | --- |
{{#each metadata.architecture-index}}
| `{{id}}` — {{name}}: {{{description}}} | {{#each model-ids}}`{{this}}`{{#unless @last}}, {{/unless}}{{/each}} | [Spec](../../../{{spec}}) · [ADR](../../../{{adr}}) |
{{/each}}

The model describes the shipped reference. Only explicitly accepted constraints are normative.
