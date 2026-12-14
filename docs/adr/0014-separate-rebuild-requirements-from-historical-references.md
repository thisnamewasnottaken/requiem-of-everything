# Separate rebuild requirements from historical references

## Status

Accepted

## Context and problem statement

The original V1 project spec, React design and old AI and retirement proposals were visible alongside the current architecture. A reader could mistake the V1 timeline bounds, stack, backend proposal or component-first workflow for obligations that override the constitution and accepted ADRs.

## Decision outcome

Retire the V1 project spec to the [historical archive](../history/README.md), together with the original architecture decisions and superseded proposals. Keep shipped-behavior specs available for maintenance, with their edition and scope explicit. Use the constitution, accepted ADRs and rebuild spec to identify requirements for the next major rebuild.

The alternatives were to leave historical records in the active path with caveats, or to delete them. Archiving keeps their rationale accessible without making them part of the current instructions.

## Consequences

No deployment, runtime, product scope or Spec Kit workflow changes. The CALM model describes the same shipped system; its V1 Wikipedia edge now identifies an article link, not an enrichment request. Current docs point to the accepted constraints rather than reasserting old design choices.
