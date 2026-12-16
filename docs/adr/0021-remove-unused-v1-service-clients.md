# Remove unused V1 service clients

## Status

Proposed

## Context and problem statement

Before removal, the V1 AI and Wikipedia REST clients were imported only by their own tests. V1 uses bundled content and localized outbound article links, as described in the [Wikipedia integration spec](../specs/features/wikipedia-integration.md). Only Vite's development server offered an AI proxy; the static Pages artifact never exposed it.

## Considered options

Keep the unused clients as reference implementations, or remove them and retain the historical designs as documentation. Keeping the clients would leave unsupported setup instructions and require maintaining code and tests that do not serve either edition.

## Decision outcome

Remove both clients, their tests and service-only support code. Keep the localized Wikipedia article links and bundled data. This cleanup does not change the shipped runtime, deployment or compatibility route boundaries defined by [ADR-0006](0006-require-static-delivery-on-github-pages.md), [ADR-0007](0007-keep-core-bundled-and-user-services-user-owned.md) and [ADR-0010](0010-retain-rebuilds-at-versioned-legacy-routes.md). The [CALM model](../architecture/current-state.calm.json) already describes Wikipedia as an outbound article destination, not a data service.

## Consequences

There is no local AI proxy or Wikipedia REST client to reuse. Any future integration must meet the existing architecture constraints. Verify the published file set and exercise V1 and the V2 compatibility aliases against the built site.
