# Data Schema — Requiem of Everything

> Current V2 diagrams and record inventory, followed by the React V1 maintenance schema. Neither is a future rebuild contract. Rebuild data invariants are in the [constitution](.specify/memory/constitution.md) and [rebuild spec](specs/001-clean-room-rebuild/spec.md).

The React app loads its core entities from `src/data/*.json`; the actual type definitions are in [`src/types/index.ts`](src/types/index.ts). Its data hooks overlay translations from `public/locales/`. V2 has a separate JavaScript data snapshot in [`public/common/data.js`](public/common/data.js), plus dedicated life-arc, instrument, Hall and Lexicon modules and its own locales. Changes to React data do not automatically propagate to v2; see the [v2 feature spec](docs/specs/features/rebuild-v2.md).

---

## Shipped data model

These diagrams describe logical references in bundled files, not database tables. This block shares its generator with the [arc42 data architecture](docs/architecture/generated/arc42.md#data-architecture). Regenerate it with `npm run architecture:generate`; do not edit the block by hand.

<!-- BEGIN GENERATED DATA ARCHITECTURE -->

#### Timeline, people and relationships

The V2 timeline model is shown below; each life link refers to either an event or a composer according to its kind. Locale overlays translate records by ID rather than adding another identity. Places, traditions, confidence and rights are not shipped entities.

```mermaid
---
config: {"theme":"base","themeCSS":".edgeLabel .labelBkg { background-color: #14100d !important; } .relationshipLabelBox { fill: #14100d; opacity: 1; }","themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150","primaryColor":"#14100d","primaryTextColor":"#e6d8bd","primaryBorderColor":"#8f7150","mainBkg":"#14100d","nodeBorder":"#8f7150","nodeTextColor":"#e6d8bd","rowOdd":"#61452c","rowEven":"#14100d","tertiaryColor":"#14100d","edgeLabelBackground":"#14100d"}}
---
erDiagram
  direction LR
  ERA o|..o{ COMPOSER : classifies
  COMPOSER ||..o{ WORK : writes
  COMPOSER ||..o| LIFE_ARC : has
  LIFE_ARC ||--o{ LIFE_LINK : contains
  LIFE_LINK }o..o| EVENT : references
  LIFE_LINK }o..o| COMPOSER : references
  COMPOSER {
    string id PK
    int birthYear
    int deathYear
    string nationality
    string era FK
  }
  ERA {
    string id PK
    int startYear
    int endYear
  }
  WORK {
    string id PK
    string composerId FK
    int yearComposed
  }
  EVENT {
    string id PK
    int year
    string region
  }
  LIFE_ARC {
    string composerId PK, FK
    array pts
    array sources
  }
  LIFE_LINK {
    int year
    string kind
    string ref
  }
```

#### Lexicon, orchestration and audio

The two clusters are separate: a Lexicon term can cite works, while Hall uses its own signature-piece and section definitions. Keys for Hall objects and audio patches are shown as logical names; the manifest does not contain the hosted fallback patches.

```mermaid
---
config: {"theme":"base","themeCSS":".edgeLabel .labelBkg { background-color: #14100d !important; } .relationshipLabelBox { fill: #14100d; opacity: 1; }","themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150","primaryColor":"#14100d","primaryTextColor":"#e6d8bd","primaryBorderColor":"#8f7150","mainBkg":"#14100d","nodeBorder":"#8f7150","nodeTextColor":"#e6d8bd","rowOdd":"#61452c","rowEven":"#14100d","tertiaryColor":"#14100d","edgeLabelBackground":"#14100d"}}
---
erDiagram
  direction LR
  TERM }o..o{ WORK : illustrates
  HALL_PIECE }o..|| HALL_LAYOUT : adapts
  HALL_LAYOUT }o..o{ SECTION : places
  SECTION }o..o| INSTRUMENT : describes
  SECTION }o..o| AUDIO_PATCH : plays
  AUDIO_PATCH ||--|{ SAMPLE_LAYER : contains
  TERM {
    string id PK
    array exampleCompositionIds FK
  }
  WORK {
    string id PK
    string instrumentation
  }
  HALL_PIECE {
    string id PK
    string era FK
  }
  HALL_LAYOUT {
    string era PK
  }
  SECTION {
    string key PK
    string patch
  }
  INSTRUMENT {
    string id PK
    string family
  }
  AUDIO_PATCH {
    string name PK
  }
  SAMPLE_LAYER {
    array vel
    map notes
  }
```

#### Locale overlays

Non-English V2 bundles have a language tag and named dictionaries; a key identifies UI text or the ID of the base record being translated. The Spanish bundle ([`public/common/locales/es-ES.js`](public/common/locales/es-ES.js)) contains these namespaces: `composers`, `compositions`, `eras`, `events`, `hall`, `instrumentEras`, `instrumentExtra`, `instruments`, `lives`, `terms`, `ui`. The locale is not the identity of a composer or work.

```mermaid
---
config: {"theme":"base","themeCSS":".edgeLabel .labelBkg { background-color: #14100d !important; } .relationshipLabelBox { fill: #14100d; opacity: 1; }","themeVariables":{"fontFamily":"Georgia, serif","fontSize":"15px","lineColor":"#8f7150","primaryColor":"#14100d","primaryTextColor":"#e6d8bd","primaryBorderColor":"#8f7150","mainBkg":"#14100d","nodeBorder":"#8f7150","nodeTextColor":"#e6d8bd","rowOdd":"#61452c","rowEven":"#14100d","tertiaryColor":"#14100d","edgeLabelBackground":"#14100d"}}
---
erDiagram
  direction LR
  LOCALE ||--|{ NAMESPACE : bundles
  NAMESPACE ||--o{ TRANSLATED_ENTRY : contains
  LOCALE {
    string lang PK
    map ui
    map composers
    map lives
  }
  NAMESPACE {
    string name
  }
  TRANSLATED_ENTRY {
    string key
    value translation
  }
```

#### Bundled record inventory

Counts and field names are derived from the published datasets; a field can be optional. V2 term counts here cover the base records, not the separate Lexicon additions.

| Entity | React V1 | Static V2 | Observed fields across all records |
| --- | --- | --- | --- |
| Composers | 59 · [`src/data/composers.json`](src/data/composers.json) | 59 · [`public/common/data.js`](public/common/data.js) | `biography`, `birthPlace`, `birthYear`, `compositionIds`, `deathYear`, `era`, `id`, `name`, `nationality`, `secondaryEras`, `shortName`, `tags`, `wikipediaSlug`; `portraitUrl` (V1 only) |
| Works | 214 · [`src/data/compositions.json`](src/data/compositions.json) | 214 · [`public/common/data.js`](public/common/data.js) | `catalogueNumber`, `composerId`, `description`, `genre`, `id`, `instrumentation`, `key`, `significance`, `spotifyUrl`, `tags`, `title`, `wikipediaSlug`, `yearCompleted`, `yearComposed`, `yearPremiere` |
| Eras | 6 · [`src/data/eras.json`](src/data/eras.json) | 6 · [`public/common/data.js`](public/common/data.js) | `characteristics`, `color`, `description`, `endYear`, `id`, `name`, `startYear` |
| Events | 47 · [`src/data/events.json`](src/data/events.json) | 47 · [`public/common/data.js`](public/common/data.js) | `category`, `description`, `endYear`, `id`, `musicalSignificance`, `region`, `title`, `wikipediaSlug`, `year` |
| Instruments | 26 · [`src/data/instruments.json`](src/data/instruments.json) | 26 · [`public/common/data.js`](public/common/data.js) | `description`, `eraProminence`, `family`, `id`, `name`, `range`, `role`, `wikipediaSlug` |
| Lexicon terms | 28 · [`src/data/terms.json`](src/data/terms.json) | 27 · [`public/common/terms-base.js`](public/common/terms-base.js) | `categories`, `eraOrigin`, `exampleCompositionIds`, `id`, `longDefinition`, `shortDefinition`, `term`, `wikipediaSlug` |

The [`public/samples/manifest.json`](public/samples/manifest.json) supplies 23 bundled patches, 28 velocity layers and 377 distinct sample URLs. Sample data and locale overlays are separate from the core record inventory.

<!-- END GENERATED DATA ARCHITECTURE -->

The numbered sections below describe the React V1 types and file conventions.

## 1. Composer

```typescript
interface Composer {
  /** Unique identifier (kebab-case: "johann-sebastian-bach") */
  id: string;

  /** Full display name */
  name: string;

  /** Short name for compact displays */
  shortName: string;

  /** Birth year (integer, e.g., 1685) */
  birthYear: number;

  /** Death year (integer, null if still living) */
  deathYear: number | null;

  /** Birth location */
  birthPlace: string;

  /** Country/region of primary activity */
  nationality: string;

  /** Primary musical era */
  era: MusicalEra;

  /** Secondary eras if they span transitions */
  secondaryEras?: MusicalEra[];

  /** One-paragraph biography */
  biography: string;

  /** URL to portrait image */
  portraitUrl?: string;

  /** Wikipedia article slug for deep linking */
  wikipediaSlug: string;

  /** Notable compositions (references by ID) */
  compositionIds: string[];

  /** Tags for filtering (e.g., ["pianist", "german", "fugue"]) */
  tags: string[];
}
```

## 2. Composition

```typescript
interface Composition {
  /** Unique identifier (kebab-case: "bach-well-tempered-clavier-book-1") */
  id: string;

  /** Full title */
  title: string;

  /** Catalogue number if applicable (e.g., "BWV 846–869", "Op. 27 No. 2") */
  catalogueNumber?: string;

  /** Composer ID (foreign key) */
  composerId: string;

  /** Year of composition (or start year if composed over time) */
  yearComposed: number;

  /** End year if composed over a span */
  yearCompleted?: number;

  /** Year of first public performance, if known */
  yearPremiere?: number;

  /** Musical form/genre */
  genre: CompositionGenre;

  /** Instrumentation or performing forces */
  instrumentation: string;

  /** Key signature if applicable */
  key?: string;

  /** One-paragraph description */
  description: string;

  /** Why this piece matters — historical/musical significance */
  significance?: string;

  /** Wikipedia article slug */
  wikipediaSlug?: string;

  /** Tags for filtering */
  tags: string[];

  /** Spotify URL for listening (search or direct link) */
  spotifyUrl?: string;
}
```

## 3. Historical Event

```typescript
interface HistoricalEvent {
  /** Unique identifier */
  id: string;

  /** Event title */
  title: string;

  /** Year the event started */
  year: number;

  /** End year for spanning events (wars, etc.) */
  endYear?: number;

  /** Event category */
  category: EventCategory;

  /** One-paragraph description */
  description: string;

  /** Why this matters for music history */
  musicalSignificance?: string;

  /** Wikipedia article slug */
  wikipediaSlug: string;

  /** Geographic region */
  region?: string;
}
```

## 4. Musical Era

```typescript
interface MusicalEraDefinition {
  /** Era identifier */
  id: MusicalEra;

  /** Display name */
  name: string;

  /** Approximate start year */
  startYear: number;

  /** Approximate end year */
  endYear: number;

  /** One-paragraph description */
  description: string;

  /** Primary CSS color (used for era bands) */
  color: string;

  /** Key characteristics */
  characteristics: string[];
}

type MusicalEra =
  | "renaissance"
  | "baroque"
  | "classical"
  | "early-romantic"
  | "late-romantic"
  | "modern";
```

## 5. Enums

```typescript
type CompositionGenre =
  | "symphony"
  | "concerto"
  | "sonata"
  | "opera"
  | "oratorio"
  | "mass"
  | "requiem"
  | "chamber-music"
  | "string-quartet"
  | "piano-solo"
  | "choral"
  | "art-song"
  | "ballet"
  | "overture"
  | "suite"
  | "prelude"
  | "fugue"
  | "etude"
  | "nocturne"
  | "waltz"
  | "mazurka"
  | "polonaise"
  | "rhapsody"
  | "tone-poem"
  | "variation"
  | "cantata"
  | "motet"
  | "other";

type EventCategory =
  | "war"
  | "revolution"
  | "political"
  | "scientific"
  | "cultural"
  | "literary"
  | "artistic"
  | "technological"
  | "religious"
  | "natural-disaster";
```

## 6. Timeline View State

`TimelineState` describes a combined type. The React implementation splits live state across the timeline, selection, filter and comparison Zustand stores:

```typescript
interface TimelineState {
  /** Current viewport: start year */
  viewStartYear: number;

  /** Current viewport: end year */
  viewEndYear: number;

  /** Zoom level (1 = show all, higher = more zoomed) */
  zoomLevel: number;

  /** Currently selected composer IDs (for highlighting) */
  selectedComposerIds: string[];

  /** Currently selected composition ID (for detail panel) */
  selectedCompositionId: string | null;

  /** Active era filters (empty = show all) */
  eraFilters: MusicalEra[];

  /** Active nationality filters */
  nationalityFilters: string[];

  /** Active genre filters */
  genreFilters: CompositionGenre[];

  /** Whether historical events layer is visible */
  showHistoricalEvents: boolean;

  /** Active event category filters */
  eventCategoryFilters: EventCategory[];

  /** Search query */
  searchQuery: string;

  /** Comparison mode: which composers to compare */
  comparisonComposerIds: string[];
}
```

## 7. Historical V1 AI Integration Types

These types are retained here as a historical reference for the removed V1 AI wrapper; they are no longer exported by the app and do not define a shipped API or a rebuild requirement. See [ADR-0022](docs/adr/0022-remove-unused-v1-service-clients.md) for the removal, the [historical API draft](docs/history/ai-contract.md) for the original proposal, and [ADR-0007](docs/adr/0007-keep-core-bundled-and-user-services-user-owned.md) for the accepted service boundary.

```typescript
/** Request to the AI service */
interface AIQueryRequest {
  /** Natural language query from the user */
  query: string;

  /** Current timeline context (what the user is looking at) */
  context: {
    viewStartYear: number;
    viewEndYear: number;
    selectedComposerIds: string[];
    selectedCompositionId: string | null;
  };

  /** Type of AI operation */
  operation: "query" | "summarize" | "compare" | "enrich" | "suggest";
}

/** Response from the AI service */
interface AIQueryResponse {
  /** Narrative text response */
  narrative?: string;

  /** Structured actions to apply to the timeline */
  actions?: TimelineAction[];

  /** Suggested follow-up queries */
  suggestions?: string[];

  /** Sources cited */
  sources?: { title: string; url: string }[];
}

/** An action the AI can tell the UI to perform */
type TimelineAction =
  | { type: "focus-year"; year: number }
  | { type: "focus-range"; startYear: number; endYear: number }
  | { type: "select-composers"; composerIds: string[] }
  | { type: "select-composition"; compositionId: string }
  | { type: "filter-era"; eras: MusicalEra[] }
  | { type: "highlight-events"; eventIds: string[] }
  | { type: "show-comparison"; composerIds: string[] };
```

## 8. Musical Term (Glossary)

```typescript
type TermCategory =
  | "forms-and-structures"
  | "genres"
  | "techniques"
  | "vocal-and-choral"
  | "dance-and-character"
  | "solo-and-chamber";

interface MusicalTerm {
  /** Unique identifier (kebab-case: "symphony") */
  id: string;

  /** Display name */
  term: string;

  /** One-sentence definition for card previews */
  shortDefinition: string;

  /** Multi-sentence definition for detail view */
  longDefinition: string;

  /** Classification categories */
  categories: TermCategory[];

  /** Eras in which this form/genre originated or flourished */
  eraOrigin: MusicalEra[];

  /** Example composition IDs (foreign keys) */
  exampleCompositionIds: string[];

  /** Wikipedia article slug */
  wikipediaSlug: string;
}
```

## 9. Orchestral Instrument

```typescript
type InstrumentFamily =
  | "strings"
  | "woodwinds"
  | "brass"
  | "percussion"
  | "keyboards"
  | "voice";

interface Instrument {
  /** Unique identifier (kebab-case: "violin") */
  id: string;

  /** Display name */
  name: string;

  /** Instrument family */
  family: InstrumentFamily;

  /** Pitch range description */
  range: string;

  /** Orchestral role description */
  role: string;

  /** Extended description */
  description: string;

  /** Era-specific prominence levels */
  eraProminence: { era: MusicalEra; prominence: "primary" | "secondary" | "rare" }[];

  /** Wikipedia article slug */
  wikipediaSlug: string;
}
```

## 10. Data File Conventions

- The React app's base entity files live in `src/data/`
- One file per entity type: `composers.json`, `compositions.json`, `events.json`, `eras.json`, `terms.json`, `instruments.json`
- IDs are kebab-case and globally unique within their type
- Years are integers (negative for BCE if ever needed)
- Text fields are displayed as text; do not rely on Markdown rendering
- Wikipedia slugs are the article path segment (e.g., `"Johann_Sebastian_Bach"`)

---

_This schema is versioned with the project. Changes to the schema must be reflected in the TypeScript types in `src/types/` and validated by tests._
