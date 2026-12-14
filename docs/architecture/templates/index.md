---
architecture: ../current-state.calm.json
---
<!-- Generated from CALM by Docify. Do not edit. Run npm run architecture:generate. -->
# Architecture index

Start with the [constitution](../../../.specify/memory/constitution.md). Pick the relevant topic, then read its spec and decision before inspecting code.

- [C4 views and runtime flows](arc42.md)
- [CALM model](../current-state.calm.json)
- [Decision index](../../adr/README.md)
- [Owner interview decision index](../open-questions.md)

| Topic | CALM IDs | Read next |
| --- | --- | --- |
{{#each metadata.architecture-index}}
| `{{id}}` — {{name}}: {{{description}}} | {{#each model-ids}}`{{this}}`{{#unless @last}}, {{/unless}}{{/each}} | [Spec](../../../{{spec}}) · [ADR](../../../{{adr}}) |
{{/each}}

The model describes the shipped reference. Only explicitly accepted constraints are normative.
