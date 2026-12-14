# Adopt Spec Kit and generated architecture views

## Status

Accepted

## Context and problem statement

[ADR-0001](0001-adopt-calm-and-spec-driven-change-control.md) adopted CALM and lightweight Markdown change control. Future full rebuilds need a repeatable specification, planning, and task workflow, while engineers need readable design views and agents need to find the smallest relevant slice without walking the whole repository.

## Considered options

| Option | Trade-off |
| --- | --- |
| Bespoke Markdown specs and architecture diagrams | Low tooling overhead, but each team has to reconstruct the workflow and maintain parallel copies of diagrams and relationships. |
| [Structurizr DSL](https://docs.structurizr.com/dsl) or [LikeC4](https://likec4.dev/) as a second architecture model | Both are strong diagram-first choices, but a second source would compete with CALM IDs and validation. |
| [arc42](https://arc42.org/) and [MADR](https://adr.github.io/madr/) without a model | Good structure for readers and decisions, but does not validate topology or generate its views. |
| [OpenAPI](https://www.openapis.org/) | Useful for owned HTTP contracts; it does not specify this browser-based product or its rebuild workflow. |
| [GitHub Spec Kit](https://github.com/github/spec-kit) with CALM and Docify | Adds pinned scaffolding and a generation check. In return, specifications, plans and tasks follow a shared workflow, and Markdown readers get navigable architecture without a second model. |

## Decision outcome

Supersede ADR-0001's tooling decision. Retain FINOS CALM 1.2 and MADR; adopt the official Spec Kit v0.16.5 generic integration for specs, plans, and tasks. Move accepted principles to its [canonical constitution](../../.specify/memory/constitution.md), keeping existing behavior specs as reference.

CALM is the machine-readable architecture source. Use stable model IDs and topic metadata to link targeted specs and decisions. The lockfile-pinned CALM CLI's Docify and repository generator produce the [architecture index](../architecture/generated/index.md) and [arc42 reference](../architecture/generated/arc42.md). The original scope was a trimmed arc42 with context, container and runtime views; the accepted updates below expand the diagrams and cover all twelve arc42 sections. All harnesses start at [AGENTS.md](../../AGENTS.md): constitution, index, relevant spec, decisions, then code.

The post-merge documentation pass aligns the rebuild spec with accepted ADRs and corrects references to shipped behavior and generated docs. It introduces no architecture or scope decision: the model, runtime and deployment boundaries, and accepted rebuild baseline are unchanged.

## Consequences

- Change the model or templates, regenerate, and commit the output; CI validates CALM, rejects stale output, and requires an ADR for guarded changes.
- Keep the Spec Kit CLI and generation entirely out of production. A particular AI agent, additional diagram workspace, or hosted documentation service is not required.
- Generated views describe the shipped implementation unless they explicitly link accepted constraints. A green check does not establish product parity or approve a rebuild.

## Accepted diagram presentation update

GitHub's Mermaid C4 renderer produced overlapping lines and labels in the container view. Keep the C4 abstraction levels, but render with Mermaid flowcharts using explicit node types, compact dependency views and numbered flow steps instead of crowded edge labels. CALM metadata defines the component and selected code views, and generation checks them with the rest of arc42. Use a Requiem-derived palette with opaque node fills and colors that remain legible on both GitHub backgrounds. CALM and Docify remain the generation inputs; there is no new diagram runtime dependency in the repository.

## Accepted arc42 coverage update

Generate all twelve arc42 sections so the document explains the system beyond topology, including data architecture, cross-cutting concepts, quality requirements and risks. CALM remains the machine-readable topology; the template describes the shipped design separately from rebuild requirements. Generate the core data inventory from the bundled records and sample manifest, and the decision summaries from the ADR index. The same drift check covers these inputs without introducing a second model or a production dependency.

The drift check compares generated Markdown content without treating a checkout's LF or CRLF line endings as a content change. Arc42 renders with LF so inserted sections and the surrounding template use the same line endings.

The root code map points engineers to entry points while the generated index remains the architecture reading map. The shipped-data section in `DATA_SCHEMA.md` uses the same generator and drift check as arc42; the React type reference remains maintained by hand. These documentation placements do not change the runtime or rebuild baseline.
