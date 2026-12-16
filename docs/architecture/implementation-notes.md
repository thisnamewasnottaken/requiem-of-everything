# Implementation notes

Read [AGENTS.md](../../AGENTS.md) for the shared reading order and rules. These practices apply to the current code, not to a future rebuild.

## Project Overview

Requiem of Everything explores Western classical music. V2 at `/` is static HTML, CSS, and JavaScript in [`public/`](../../public/). The original app at `/legacy/v1/` uses React 19, TypeScript, and Vite. Neither core experience requires a backend.

See the [current-state design](README.md) for both experiences and the [V2 spec](../specs/features/rebuild-v2.md) for V2 behavior and data. The React-specific instructions below apply to legacy V1, not V2 or a future clean-room rebuild.

The default terminal is a bash terminal.

## Legacy V1 architecture

- **D3 and React**: D3 computes scales and positions via `src/utils/scales.ts`. React owns DOM rendering.
- **Zustand**: V1's four stores in `src/stores/` handle the viewport, selection, filtering, and comparison. It accesses them through hooks without providers.
- **Static JSON data layer**: V1 uses `src/data/*.json` through synchronous hooks in `src/hooks/useData.ts`.
- **Unused AI wrapper**: `src/services/AIService.ts` is gated by `VITE_AI_ENABLED`. The [historical API draft](../history/ai-contract.md) is not approved for implementation. Follow [ADR-0007](../adr/0007-keep-core-bundled-and-user-services-user-owned.md) for future AI.

## Key Patterns

### Component structure

Each component lives in `src/components/ComponentName/` with:

- `ComponentName.tsx` — default export, typed props interface at top
- `ComponentName.module.css` — CSS Modules scoped styles

### Styling conventions

- Global design tokens in `src/styles/global.css` as CSS custom properties (`--bg-primary`, `--text-accent`, `--era-baroque`, etc.)
- Era colors map: `renaissance=#8B6914`, `baroque=#C4A035`, `classical=#4A90A4`, `early-romantic=#A45B8B`, `late-romantic=#7B3F8D`, `modern=#3D6B5E`
- Fonts: Playfair Display (display), Source Sans 3 (body), JetBrains Mono (code/years)
- Dark theme only. Use existing CSS variables, never hardcode colors.

### Timeline rendering layers (bottom→top)

TimeRuler → EraBackdrop → ComposerBar → CompositionMarker → EventMarker → UI Overlays. Each layer is a separate component receiving the D3 scale and viewport bounds.

### Year positioning

All x-positioning derives from `createTimeScale(startYear, endYear, width)` in `src/utils/scales.ts`. Composer rows are packed via a greedy bin-packing algorithm in `Timeline.tsx` (`layoutComposers`).

### Data entity IDs

Composer IDs are kebab-case full names (`johann-sebastian-bach`). Composition IDs are prefixed with composer shortname (`bach-mass-in-b-minor`). Event IDs are kebab-case descriptive (`french-revolution`).

## GitHub workflow

Follow the [contribution guide](../../CONTRIBUTING.md#workflow) for change workflow and [Spec Kit](../../.specify/README.md) for new feature specs.

## Commands

| Task                 | Command                                           |
| -------------------- | ------------------------------------------------- |
| Dev server           | `npm run dev` (port 5173)                         |
| Production build     | `npm run build` (runs `tsc -b` then `vite build`) |
| Type check only      | `npm run type-check`                              |
| Unit/component tests | `npm test` (Vitest, jsdom env)                    |
| E2E tests            | `npm run test:e2e` (Playwright)                   |

## Path Aliases

All imports use `@/` prefix resolved to `src/` (configured in both `tsconfig.json` and `vite.config.ts`). Example: `import { useComposers } from '@/hooks/useData'`.

## Adding Data

When adding composers/compositions/events to `src/data/*.json`, match the existing TypeScript interfaces in `src/types/index.ts` exactly. Composition `composerId` must reference an existing composer's `id`, and the composer's `compositionIds` array must include the new composition's `id`.

When adding new data sets, or entries to existing sets remember to add translation entries for any user-facing fields (names, bios, descriptions) in the appropriate i18n JSON files (e.g. `public/locales/{lng}/{namespace}.json`).

The V1 and V2 catalogs share composer and work IDs but remain separately bundled. See [ADR-0020](../adr/0020-expand-the-bundled-requiem-and-irish-corpus.md) for the corpus expansion and its disposition: a work can be listed without a Spotify mapping or media asset.

## Localisation / i18n

Both experiences support English (en-GB, default), Afrikaans (af-ZA), Spanish (es-ES), French (fr-FR), and Polish (pl-PL). In legacy V1, i18next loads JSON files from `public/locales/{lng}/{ns}.json` via its HTTP backend. V2 uses separate locale sources and generated bundles as described in the [contribution guide](../../CONTRIBUTING.md#adding-data-or-translations).

### Rules

- **Always translate new content.** When adding any user-facing string — UI labels, data definitions, descriptions — provide translations for all five supported languages in the same PR.
- **UI strings** go in the `translation` namespace (`public/locales/{lng}/translation.json`). Use `t('section.key')` in components.
- **Data content** (composer bios, composition descriptions, term definitions, instrument descriptions, etc.) goes in dedicated namespaces (`composers`, `compositions`, `events`, `eras`, `terms`, `instruments`). The data hooks in `src/hooks/useData.ts` merge base JSON from `src/data/` with translations using `useTranslation(namespace)`.
- **Translation file structure**: Data namespace files use the entity `id` as the top-level key, with translatable field names nested inside:
  ```json
  {
    "entity-id": {
      "fieldName": "Translated value",
      "anotherField": "Another translated value"
    }
  }
  ```
- **Fallback**: If a translation is missing, the English value from the base JSON file is used (via `defaultValue` in the `t()` call).
- **Never hardcode user-visible strings** in components. Always use `t()` or data hooks that go through i18n.
- **Register new namespaces** in `src/i18n/index.ts` in the `ns` array.

## Testing

### Artifact discipline

Routine test outputs go to ignored directories:

- Vitest coverage → `coverage/`
- Playwright reports → `playwright-report/`, `test-results/`
- Ad-hoc screenshots/scripts → `test-artifacts/`

All of these are listed in `.gitignore`. If you create a test helper script (e.g. a Playwright screenshot tool), place it in `test-artifacts/`, not the project root.

Major rebuild comparison evidence follows the [rebuild acceptance procedure](../../specs/001-clean-room-rebuild/spec.md#rebuild-acceptance).

### Security anti-patterns to test against

Unit tests should include negative cases that verify these are NOT happening:

- **No `innerHTML` / `dangerouslySetInnerHTML`** on user-facing or Wikipedia-sourced content without sanitization. Treat any external content as untrusted.
- **No `eval()`, `Function()`, or dynamic script injection** anywhere.
- **No secrets in client bundle** — do not put repository or maintainer credentials in `VITE_*` variables; Vite exposes them to the browser.
- **External links must use `rel="noopener noreferrer"`** and `target="_blank"` together.

When writing tests, include at least one `it('should not ...')` per component that handles external data.

## V1 help panel

V1's [Help Panel](../specs/components/HelpPanel.md) documents keyboard shortcuts, navigation, filters and comparison mode.

## External Services

- **Wikipedia**: Shipped V1 opens outbound article links via [`getWikipediaUrl`](../../src/utils/wikipedia.ts). The cached REST helper is not wired into the UI.
- **AI**: The unused V1 wrapper has a Vite development proxy in `vite.config.ts`; it is not a production service.
