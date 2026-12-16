# Feature Spec: Wikipedia Integration

> [Legacy V1 maintenance reference](../README.md#legacy-v1-maintenance), not a requirement for future rebuilds.

## Overview

V1 renders biographies and event descriptions from bundled data. Composer bars and cards use the stored `portraitUrl`, not a REST response. Wikipedia articles are available as outbound links; the app does not fetch or cache Wikipedia article content. See [ADR-0021](../../adr/0021-remove-unused-v1-service-clients.md).

Article links use the primary language subtag of the active locale and the entity's `wikipediaSlug`. Locale namespace files can override the slug when a target Wikipedia uses a different article title; otherwise V1 uses the bundled slug.

## Verification

A direct visit to the built V1 page loads bundled locales and exposes the localized article link without requiring a Wikipedia API. The article opens in a separate tab.
