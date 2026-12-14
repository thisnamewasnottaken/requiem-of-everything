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

## 3. Context and scope

### C1 · System context

Requiem serves the visitor through a browser. The services below the system are external, and none owns the core journey.

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  n_visitor["<b>Site visitor</b><br/>[Person]<br/>Explores Western classical<br/>music using a browser."]:::actor
  n_requiem["<b>Requiem of Everything</b><br/>[Software system]<br/>Static exploration of<br/>classical music"]:::core
  n_google_fonts["<b>Google Fonts</b><br/>[External system]<br/>Optional fonts requested by<br/>shared V2 CSS."]:::external
  n_soundfonts["<b>MusyngKite soundfonts</b><br/>[External system]<br/>Hosted fallback patches for<br/>V2 Web Audio."]:::external
  n_spotify["<b>Spotify</b><br/>[External system]<br/>On-demand public embeds;<br/>search links are available as<br/>a fallback."]:::external
  n_wikipedia["<b>Wikipedia</b><br/>[External system]<br/>External destination for V1<br/>article links."]:::external
  n_visitor --> n_requiem
  n_requiem --> n_google_fonts
  n_requiem --> n_soundfonts
  n_requiem --> n_spotify
  n_requiem --> n_wikipedia
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

## 5. Building blocks

These diagrams show selected dependencies. Refer to CALM for the complete model.

### C2 · Containers — delivery and routing

The boundary groups the delivered system, not co-located processes. GitHub Pages serves files; the browser runs the two editions and compatibility redirects.

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  subgraph scope["Requiem of Everything"]
  n_pages["<b>GitHub Pages static origin</b><br/>[Static origin]<br/>Serves one dist artifact, at<br/>root or a configured subpath."]:::core
  n_v2["<b>Static V2</b><br/>[Web client]<br/>Home, Variations Through<br/>Time, Concert Hall and<br/>Lexicon; HTML, CSS,<br/>JavaScript and browser<br/>graphics/audio."]:::core
  n_v1["<b>Original React app</b><br/>[Web client]<br/>Original timeline,<br/>comparison, composition,<br/>terminology and orchestra<br/>features."]:::core
  n_aliases["<b>V2 compatibility pages</b><br/>[Web client]<br/>Redirect old /v2/ URLs to V2,<br/>preserving query and<br/>fragment."]:::core
  end
  style scope fill:#fbf3e4,stroke:#8f7150,color:#14100d,stroke-width:1.5px;
  n_aliases --> n_v2
  n_v2 --> n_pages
  n_v1 --> n_pages
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

### C2 · Containers — content and preferences

Each edition has its own content. The editions share the locale preference in same-origin browser storage, not a user-data backend.

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  n_v2["<b>Static V2</b><br/>[Web client]<br/>Home, Variations Through<br/>Time, Concert Hall and<br/>Lexicon; HTML, CSS,<br/>JavaScript and browser<br/>graphics/audio."]:::core
  n_v1["<b>Original React app</b><br/>[Web client]<br/>Original timeline,<br/>comparison, composition,<br/>terminology and orchestra<br/>features."]:::core
  n_v2_content["<b>V2 content and media</b><br/>[Data asset]<br/>V2 datasets, script locale<br/>bundles and first-party audio<br/>samples."]:::core
  n_browser_storage["<b>Same-origin browser storage</b><br/>[Data asset]<br/>V1 and V2 share i18nextLng.<br/>V2 has separate sound and<br/>graphics notice preferences."]:::core
  n_v1_content["<b>V1 content and locales</b><br/>[Data asset]<br/>JSON data built into V1 and<br/>locale namespaces served as<br/>files."]:::core
  n_v2 --> n_v2_content
  n_v2 --> n_browser_storage
  n_v1 --> n_browser_storage
  n_v1 --> n_v1_content
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

### C3 · Components — Static V2

The four pages are independent documents, not React routes. Only selected dependencies are shown; the Hall and Lexicon also share the audio engine.

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  subgraph scope["Static V2"]
  n_v2_home["<b>Home</b><br/>[Page]<br/>Entry scene and navigation"]:::core
  n_v2_river["<b>Variations Through Time</b><br/>[Page]<br/>Timeline and composer life<br/>cards"]:::core
  n_v2_hall["<b>Concert Hall</b><br/>[Page]<br/>Orchestra layout and audio"]:::core
  n_v2_lexicon["<b>Lexicon</b><br/>[Page]<br/>Terms and listening examples"]:::core
  n_v2_shared["<b>Shared browser modules</b><br/>[JavaScript]<br/>Content, locale, graphics and<br/>sound"]:::core
  end
  style scope fill:#fbf3e4,stroke:#8f7150,color:#14100d,stroke-width:1.5px;
  n_v2_home --> n_v2_river
  n_v2_home --> n_v2_hall
  n_v2_home --> n_v2_lexicon
  n_v2_river --> n_v2_shared
  n_v2_hall --> n_v2_shared
  n_v2_lexicon --> n_v2_shared
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

Source: [Home](../../../public/index.html) · [Variations Through Time](../../../public/river.html) · [Concert Hall](../../../public/hall.html) · [Lexicon](../../../public/terms.html) · [Shared browser modules](../../../public/common/).

### C3 · Components — Original React app

The shell switches views. The timeline reads Zustand state and localized bundled content through React hooks. The diagram omits support panels for readability.

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  subgraph scope["Original React app"]
  n_v1_shell["<b>App shell</b><br/>[React component]<br/>View switching and shared<br/>controls"]:::core
  n_v1_timeline["<b>Timeline</b><br/>[React component]<br/>Timeline layers and viewport"]:::core
  n_v1_terms["<b>Terms</b><br/>[React component]<br/>Browse musical terms"]:::core
  n_v1_orchestra["<b>Orchestra</b><br/>[React component]<br/>Explore the orchestra"]:::core
  n_v1_state["<b>View state</b><br/>[Zustand stores]<br/>Viewport, selection, filters<br/>and comparison"]:::core
  n_v1_data["<b>Data hooks</b><br/>[React hooks]<br/>Overlay i18n on bundled JSON"]:::core
  end
  style scope fill:#fbf3e4,stroke:#8f7150,color:#14100d,stroke-width:1.5px;
  n_v1_shell --> n_v1_timeline
  n_v1_shell --> n_v1_terms
  n_v1_shell --> n_v1_orchestra
  n_v1_timeline --> n_v1_state
  n_v1_timeline --> n_v1_data
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

Source: [App shell](../../../src/App.tsx) · [Timeline](../../../src/components/Timeline/Timeline.tsx) · [Terms](../../../src/components/TermExplorer/TermExplorer.tsx) · [Orchestra](../../../src/components/OrchestraExplorer/OrchestraExplorer.tsx) · [View state](../../../src/stores/) · [Data hooks](../../../src/hooks/useData.ts).

### C4 · Code — composer selection in Variations Through Time

This code view covers the core transition from search to a life card: it crosses URL state, data validation, DOM detail and canvas rendering. These are functions within one page, not deployable components; the diagram omits incidental helpers.

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  subgraph scope["Variations Through Time"]
  n_river_choose["<b>chooseComposer(c)</b><br/>[Function]<br/>Checks the ID and sets the<br/>focus URL"]:::core
  n_river_life["<b>openLife(c)</b><br/>[Function]<br/>Sets focus and fills the life<br/>panel"]:::core
  n_river_events["<b>renderLifetimeEvents(c)</b><br/>[Function]<br/>Builds the event list"]:::core
  n_river_seis["<b>drawSeis(c)</b><br/>[Function]<br/>Draws the life arc on the<br/>next frame"]:::core
  end
  style scope fill:#fbf3e4,stroke:#8f7150,color:#14100d,stroke-width:1.5px;
  n_river_choose --> n_river_life
  n_river_life --> n_river_events
  n_river_life --> n_river_seis
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

Source: [Page source](../../../public/river.html).

## 6. Runtime view — C4 dynamic diagrams

Read the numbered interactions top to bottom. Each step identifies its sender and recipient; the connectors show the order of the CALM transitions.

### Explore the current edition

The visitor can enter from Home or open a view directly; the sequence illustrates one possible path, not a required tour. [Spec](../../../docs/specs/features/rebuild-v2.md)

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  s0["<b>1. Site visitor → Static V2</b><br/>Open Home"]:::core
  s1["<b>2. Site visitor → Static V2</b><br/>Choose Variations Through Time and<br/>inspect a composer"]:::core
  s0 --> s1
  s2["<b>3. Site visitor → Static V2</b><br/>Follow navigation to the Concert Hall<br/>or Lexicon"]:::core
  s1 --> s2
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

### Load bundled content

Current pages use bundled data first; optional services are not on the core data path. [Spec](../../../docs/specs/features/rebuild-v2.md#data-and-translations)

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  s0["<b>1. Site visitor → Static V2</b><br/>Open a current page"]:::core
  s1["<b>2. Static V2 → GitHub Pages</b><br/>Load the page and its static assets"]:::core
  s0 --> s1
  s2["<b>3. Static V2 → V2 content and media</b><br/>Use bundled data, locale resources and<br/>local audio where available"]:::core
  s1 --> s2
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

### Open the numbered legacy edition

The original edition at /legacy/v1/ has its own entry point, bundle and content. [Spec](../../../specs/001-clean-room-rebuild/spec.md#requirements)

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  s0["<b>1. Site visitor → React V1</b><br/>Open /legacy/v1/ under the deployment<br/>base"]:::core
  s1["<b>2. React V1 → GitHub Pages</b><br/>Load the legacy entry and bundled<br/>assets"]:::core
  s0 --> s1
  s2["<b>3. React V1 → V1 content and locales</b><br/>Use the original edition's own data<br/>and locale files"]:::core
  s1 --> s2
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

### Resolve an older V2 link

A /v2/ alias points to the corresponding current page, not the numbered legacy directory. [Spec](../../../docs/specs/features/rebuild-v2.md)

```mermaid
---
config: {"theme":"base","flowchart":{"curve":"linear","nodeSpacing":24,"rankSpacing":36,"padding":12,"diagramPadding":12},"themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150"}}
---
flowchart TD
  s0["<b>1. Site visitor → V2 aliases</b><br/>Follow an older /v2/ link"]:::core
  s1["<b>2. V2 aliases → Static V2</b><br/>Redirect to the current page with its<br/>original query and fragment"]:::core
  s0 --> s1
  classDef core fill:#14100d,stroke:#c9a55c,color:#e6d8bd,stroke-width:2px;
  classDef actor fill:#61452c,stroke:#8f7150,color:#fff8ea,stroke-width:2px;
  classDef external fill:#26343f,stroke:#a9c4ff,color:#e0eaff,stroke-width:2px;
  linkStyle default stroke:#8f7150,stroke-width:2px;
```

## 7. Deployment view

See the [deployment and build notes](../README.md#build-deployment-and-runtime-boundaries) for artifact assembly and deployment-base handling.

## 9. Architecture decisions

See the [ADR index](../../adr/README.md) and [owner interview decision index](../open-questions.md). The views do not prescribe the reference framework or page structure for future builds.
