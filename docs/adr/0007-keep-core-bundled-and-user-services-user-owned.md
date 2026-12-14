# Keep core data bundled and user services user-owned

## Status

Accepted

## Context and problem statement

[ADR-0006](0006-require-static-delivery-on-github-pages.md) rules out an operated application server. The owner also wants the core journey to remain independent of external data, accounts and inference, and to keep any future user-specific services out of Requiem hosting.

## Considered options

A remotely supplied core corpus would make exploration depend on a separate service. Requiem-managed accounts, storage or inference would create operational responsibilities and a place where user data or inference is handled by the project. A bundled corpus and user-owned enhancements keep these responsibilities separate.

## Decision outcome

Follow [H2](../../.specify/memory/constitution.md#architecture-constraints): serve the full core journey with repository-bundled data, store no user data in Requiem hosting and provide no Requiem-hosted inference. If login or saved state is added, its data must live in a user-owned system, such as the visitor's own Google account. If AI tooling is added, inference must use a user-supplied provider or key.

## Consequences

Verify the core journey with no account, no inference credentials and no third-party data access. Any future enhancement must document and verify its storage or inference boundary; this decision does not mandate an implementation or provider. [ADR-0015](0015-complete-the-owner-interview.md) resolves corpus growth with optional same-origin packs while keeping a complete bundled core.
