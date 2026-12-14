# Gate modern descendant media on reuse rights

## Status

Accepted

## Context and problem statement

[ADR-0004](0004-separate-influenced-works-and-record-evidence.md) separates evidence for factual claims from permission to reproduce media. The rebuild needs a publication rule and a clear explanation when the rule blocks an asset.

## Considered options

Always omitting media would also exclude assets that can be reused. Treating a public citation as permission would conflate factual verification with reuse rights. An explicit rights gate distinguishes eligible media from eligible factual content.

## Decision outcome

Follow [E2](../../.specify/memory/constitution.md#evidence-and-reuse-rights). Modern descendant entries may show factual metadata, relationships and source links. Their audio, score excerpts, lyrics and artwork may be published only with evidence of public-domain status or an explicit licence covering the intended reuse.

Tooling must block media that does not meet this requirement. Tooling and the affected user experience must identify an omission as an intentional rights guardrail, explain the reason, and name the public-domain evidence or licence that would unblock the media.

## Consequences

The [rebuild acceptance criteria](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants) must cover both eligible and blocked assets without suppressing the eligible factual entry. This decision specifies behavior, not the validator or UI implementation.
