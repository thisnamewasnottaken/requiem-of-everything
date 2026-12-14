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

## 3. Context and scope — C4 system context

```mermaid
C4Context
  Person(visitor, "Site visitor", "Explores classical music in a browser")
  System(requiem, "Requiem of Everything", "Static site and browser experiences")
  Rel(visitor, requiem, "Explores the current or an earlier edition")
{{#each nodes}}
{{#if metadata.external}}
  System_Ext({{unique-id}}, "{{{name}}}", "{{{description}}}")
{{/if}}
{{/each}}
{{#each relationships}}
{{#if metadata.context-label}}
  Rel(requiem, {{relationship-type.connects.destination.node}}, "{{{metadata.context-label}}}")
{{/if}}
{{/each}}
```

## 5. Building blocks — C4 container view

The boundary contains Requiem's delivered apps, resources and browser preferences. The browser runs the apps; GitHub Pages only serves files.

```mermaid
C4Container
  Person(visitor, "Site visitor", "Uses a browser")
  System_Boundary(requiem, "Requiem of Everything") {
{{#each nodes}}
{{#unless (eq unique-id "visitor")}}
{{#unless metadata.external}}
    Container({{unique-id}}, "{{{name}}}", "{{node-type}}", "{{{description}}}")
{{/unless}}
{{/unless}}
{{/each}}
  }
{{#each nodes}}
{{#if metadata.external}}
  System_Ext({{unique-id}}, "{{{name}}}", "{{{description}}}")
{{/if}}
{{/each}}
{{#each relationships}}
{{#with relationship-type.connects}}
  Rel({{source.node}}, {{destination.node}}, "{{{../description}}}"{{#if ../protocol}}, "{{../protocol}}"{{/if}})
{{/with}}
{{#with relationship-type.interacts}}
{{#each nodes}}
  Rel({{../actor}}, {{this}}, "{{{../../description}}}")
{{/each}}
{{/with}}
{{/each}}
```

## 6. Runtime view — C4 dynamic diagrams

The dynamic views use sequence notation. Participants are CALM node IDs from the container view; numbered messages come from CALM flow transitions.

{{#each flows}}
### {{name}}

{{{description}}} [Spec](../../../{{requirement-url}})

```mermaid
sequenceDiagram
  autonumber
{{#each transitions}}
{{#each @root.relationships}}
{{#if (eq unique-id ../relationship-unique-id)}}
{{#with relationship-type.connects}}
{{#if (eq ../../direction "destination-to-source")}}
  {{destination.node}} -->> {{source.node}}: {{{../../description}}}
{{else}}
  {{source.node}} ->> {{destination.node}}: {{{../../description}}}
{{/if}}
{{/with}}
{{#with relationship-type.interacts}}
  {{actor}} ->> {{lookup nodes 0}}: {{{../../description}}}
{{/with}}
{{/if}}
{{/each}}
{{/each}}
```

{{/each}}
## 7. Deployment view

See the [deployment and build notes](../README.md#build-deployment-and-runtime-boundaries) for artifact assembly and deployment-base handling.

## 9. Architecture decisions

See the [ADR index](../../adr/README.md) and [owner interview decision index](../open-questions.md). The views do not prescribe the reference framework or page structure for future builds.
