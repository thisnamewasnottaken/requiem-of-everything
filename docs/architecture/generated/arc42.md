---
architecture: ../current-state.calm.json
---
<!-- Generated from CALM by Docify. Do not edit. Run npm run architecture:generate. -->
# Requiem of Everything — architecture

## 1. Introduction and goals

See the [constitution](../../../.specify/memory/constitution.md) for product outcomes and the [architecture index](index.md) to find the relevant specifications and decisions.

## 2. Architecture constraints

Snapshot of the shipped reference. Only the explicitly accepted constraints below are normative.

| Constraint | Requirement | Decision |
| --- | --- | --- |
| `H1` (`pages`) | Deliver a static client-side site through GitHub Pages without an operated application server. | [ADR](../../adr/0006-require-static-delivery-on-github-pages.md) |
| `H2` (`pages`) | Use repository-bundled data for the core journey. Requiem must not store user data or host inference. Future login or saved-state data belongs in user-owned systems, and future AI inference must use a user-supplied provider or key. | [ADR](../../adr/0007-keep-core-bundled-and-user-services-user-owned.md) |
| `H3` (`pages`) | Preserve the outgoing experience at /legacy/vN/ on each rebuild. Keep versions live until repository or GitHub Pages limits become material; retire the oldest deployed version through an ADR and preserve its source in a tagged release. | [ADR](../../adr/0010-retain-rebuilds-at-versioned-legacy-routes.md) |

## 3. Context and scope — C4 system context

```mermaid
C4Context
  Person(visitor, "Site visitor", "Explores classical music in a browser")
  System(requiem, "Requiem of Everything", "Static site and browser experiences")
  Rel(visitor, requiem, "Explores the current or an earlier edition")
  System_Ext(google-fonts, "Google Fonts", "Optional fonts requested by shared V2 CSS.")
  System_Ext(soundfonts, "MusyngKite soundfonts", "Hosted fallback patches for V2 Web Audio.")
  System_Ext(spotify, "Spotify", "On-demand public embeds; search links are available as a fallback.")
  System_Ext(wikipedia, "Wikipedia", "External destination for V1 article links.")
  Rel(requiem, google-fonts, "Loads optional fonts")
  Rel(requiem, soundfonts, "Loads fallback audio patches")
  Rel(requiem, spotify, "Loads public embeds on demand")
  Rel(requiem, wikipedia, "Links to Wikipedia articles")
```

## 5. Building blocks — C4 container view

The boundary contains Requiem's delivered apps, resources and browser preferences. The browser runs the apps; GitHub Pages only serves files.

```mermaid
C4Container
  Person(visitor, "Site visitor", "Uses a browser")
  System_Boundary(requiem, "Requiem of Everything") {
    Container(pages, "GitHub Pages static origin", "system", "Serves one dist artifact, at root or a configured subpath.")
    Container(v2, "Static V2", "webclient", "Home, Variations Through Time, Concert Hall and Lexicon; HTML, CSS, JavaScript and browser graphics/audio.")
    Container(v1, "Original React app", "webclient", "Original timeline, comparison, composition, terminology and orchestra features.")
    Container(aliases, "V2 compatibility pages", "webclient", "Redirect old /v2/ URLs to V2, preserving query and fragment.")
    Container(v2-content, "V2 content and media", "data-asset", "V2 datasets, script locale bundles and first-party audio samples.")
    Container(v1-content, "V1 content and locales", "data-asset", "JSON data built into V1 and locale namespaces served as files.")
    Container(browser-storage, "Same-origin browser storage", "data-asset", "V1 and V2 share i18nextLng. V2 has separate sound and graphics notice preferences.")
  }
  System_Ext(google-fonts, "Google Fonts", "Optional fonts requested by shared V2 CSS.")
  System_Ext(soundfonts, "MusyngKite soundfonts", "Hosted fallback patches for V2 Web Audio.")
  System_Ext(spotify, "Spotify", "On-demand public embeds; search links are available as a fallback.")
  System_Ext(wikipedia, "Wikipedia", "External destination for V1 article links.")
  Rel(visitor, v2, "Opens and explores the current edition.")
  Rel(visitor, v1, "Opens the original edition directly.")
  Rel(visitor, aliases, "Follows an older V2 link.")
  Rel(v2, pages, "Loads static HTML, JS, CSS and local assets.", "HTTPS")
  Rel(v1, pages, "Loads the legacy entry, bundled JS/CSS and locale files.", "HTTPS")
  Rel(aliases, v2, "Redirects with the original query string and fragment.")
  Rel(v2, v2-content, "Consumes V2-only data, locale scripts and audio.")
  Rel(v1, v1-content, "Consumes V1-only data and locale namespaces.")
  Rel(v2, browser-storage, "Reads and writes locale and V2 preferences.")
  Rel(v1, browser-storage, "Reads and writes locale and V1 preferences.")
  Rel(v2, google-fonts, "Fetches optional typography.", "HTTPS")
  Rel(v2, soundfonts, "Fetches fallback audio patches.", "HTTPS")
  Rel(v2, spotify, "Loads public embeds when requested.", "HTTPS")
  Rel(v1, wikipedia, "Links to articles; the visitor opens them outside the site.", "HTTPS")
```

## 6. Runtime view — C4 dynamic diagrams

The dynamic views use sequence notation. Participants are CALM node IDs from the container view; numbered messages come from CALM flow transitions.

### Explore the current edition

The visitor can enter from Home or open a view directly; the sequence illustrates one possible path, not a required tour. [Spec](../../../docs/specs/features/rebuild-v2.md)

```mermaid
sequenceDiagram
  autonumber
  visitor ->> v2: Open Home
  visitor ->> v2: Choose Variations Through Time and inspect a composer
  visitor ->> v2: Follow navigation to the Concert Hall or Lexicon
```

### Load bundled content

Current pages use bundled data first; optional services are not on the core data path. [Spec](../../../docs/specs/features/rebuild-v2.md#data-and-translations)

```mermaid
sequenceDiagram
  autonumber
  visitor ->> v2: Open a current page
  v2 ->> pages: Load the page and its static assets
  v2 ->> v2-content: Use bundled data, locale resources and local audio where available
```

### Open the numbered legacy edition

The original edition at /legacy/v1/ has its own entry point, bundle and content. [Spec](../../../specs/001-clean-room-rebuild/spec.md#requirements)

```mermaid
sequenceDiagram
  autonumber
  visitor ->> v1: Open /legacy/v1/ under the deployment base
  v1 ->> pages: Load the legacy entry and bundled assets
  v1 ->> v1-content: Use the original edition's own data and locale files
```

### Resolve an older V2 link

A /v2/ alias points to the corresponding current page, not the numbered legacy directory. [Spec](../../../docs/specs/features/rebuild-v2.md)

```mermaid
sequenceDiagram
  autonumber
  visitor ->> aliases: Follow an older /v2/ link
  aliases ->> v2: Redirect to the current page with its original query and fragment
```

## 7. Deployment view

See the [deployment and build notes](../README.md#build-deployment-and-runtime-boundaries) for artifact assembly and deployment-base handling.

## 9. Architecture decisions

See the [ADR index](../../adr/README.md) and [owner interview decision index](../open-questions.md). The views do not prescribe the reference framework or page structure for future builds.
