# Contributing to Requiem of Everything

Follow the [README](README.md#run-locally) to get both experiences running. In your pull request, say whether the change affects V2 at `/`, the original React app at `/legacy/v1/`, or both.

## Workflow

1. Start from `main` on a focused branch: `feat/<short-desc>`, `fix/<short-desc>`, or `docs/<short-desc>`. These are the conventions in the [repository's contributor instructions](.github/copilot-instructions.md#github-workflow--changelog).
2. Before changing code, read and update the relevant [component](docs/specs/components/) or [feature](docs/specs/features/) spec. Use the [feature template](docs/specs/feature-template.md) to specify outcomes, constraints, and acceptance scenarios. The [V2 spec](docs/specs/features/rebuild-v2.md) covers the current static site; the [project spec](PROJECT_SPEC.md) covers V1. For a clean-room rebuild, start at [first principles](docs/principles/README.md) and the [rebuild brief](docs/specs/rebuild.md). Ask the owner about unresolved choices rather than treating the reference implementation as a mandate.
3. Add or update tests for behavior changes. For user-visible changes, add a [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
4. Use imperative, area-prefixed commit messages, for example `timeline: add zoom-to-era shortcut`. Open a focused PR against `main`, link the relevant spec and any issue, and summarize what changed and how you tested it.

## Architecture review

For changes to system boundaries, runtime dependencies, deployment, data ownership, or other architectural decisions, add or update a [numbered ADR](docs/adr/README.md), update the [design and CALM model](docs/architecture/README.md) as applicable, and link the record in your PR. Do this even when the changed code is outside the paths checked automatically.

The PR check requires a substantive numbered ADR addition or update for changes to principles, the model or design, dependency manifests, application entry and build/deployment boundaries, shared V2 runtime code and generators (not generated locale bundles), V1 data access, state, i18n or services, or the guard itself. It also covers adding/removing top-level V2 HTML routes and deleting decision records. For this policy, a guarded change with no architecture impact still needs a recorded disposition in an ADR; there is no label or PR-text bypass. Reviewers confirm the disposition is justified and the model and specs remain accurate. The repository administrator can make the **Architecture check** a required check on the default branch; the workflow alone does not configure GitHub rulesets.

## Verify before opening a PR

From the repository root, run:

```sh
npm run lint
npm run type-check
npm run test:run
npm run build
npm run architecture:check
npm run architecture:guard -- origin/main HEAD
bash .githooks/pre-commit
```

The [GitHub Pages workflow](.github/workflows/deploy.yml) runs type checking, the Vitest suite, and the build on pushes to `main`. Keep unit and component tests under `src/` as `*.test.ts`, `*.test.tsx`, `*.spec.ts`, or `*.spec.tsx`.

`architecture:check` validates the CALM model and runs the drift guard's tests. `architecture:guard` compares committed changes from the base/head merge base, like a PR; fetch the latest target branch and commit your changes before running it. For browser acceptance, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`.

The pre-commit script runs `npm run i18n:strict` first. By default it runs related Vitest tests when staged source or test-relevant config files match its filters. With `CI=true` or `PRECOMMIT_TEST_SCOPE=full`, it runs the full unit suite. The `hooks:install` npm script sets Git's hook path but does not make files executable. Since the checked-in hook is not executable, run it explicitly with Bash as shown above; do not assume Git ran it automatically.

### UI acceptance checklist

For every UI change, verify the affected route in the local dev server and record what you checked in the PR:

- [ ] The affected experience works at desktop, tablet, and phone widths that exercise its existing breakpoints. For V2, where applicable, check the rotate prompt in portrait at 820px or narrower and exercise the affected UI in landscape rather than bypassing the prompt.
- [ ] Touch targets are easy to tap, applicable gestures work, and essential actions don't require hover.
- [ ] Keyboard interactions work, focus order is logical, focus is visible, and affected shortcuts work.

Include relevant tests or screenshots. The [V2 routing tests](e2e/routing.spec.ts) illustrate setting viewport sizes; the portrait pointer test checks the rotate prompt before bypassing it to inspect the underlying targets. The [Lexicon tests](e2e/lexicon-links.spec.ts) illustrate keyboard interaction and touch long-press/tap in Playwright. Choose widths and inputs for the UI you changed rather than reusing those examples as a complete checklist.

## Adding data or translations

### React app (`/legacy/v1/`)

- Add or update records in [`src/data/`](src/data/) using the [data schema](DATA_SCHEMA.md) and [TypeScript types](src/types/index.ts). Follow existing ID conventions. For a new composition, set its `composerId` and add its ID to that composer's `compositionIds`.
- Use i18next keys for UI text (the `translation.json` namespace). Put translated data fields in the corresponding namespace JSON in [`public/locales/`](public/locales/), using the entity ID as the top-level key.
- Provide translations for new user-facing content in `en-GB`, `af-ZA`, `es-ES`, `fr-FR`, and `pl-PL`. The strict hook compares Afrikaans and French keys against British English and rejects placeholder markers in those target files; review Spanish and Polish separately.
- When introducing a locale, register it in [the i18next configuration](src/i18n/index.ts), update the language pickers in [the app header](src/App.tsx) and [walkthrough](src/components/WalkthroughOverlay/WalkthroughOverlay.tsx), and update [the test i18n setup](src/__tests__/setup.ts).

### Static V2 (`/`)

The rebuild has separate shared data in [`public/common/`](public/common/) and locale source JSON in [`public/locales-src/`](public/locales-src/). Edit the source JSON rather than generated locale bundles. Run these after translation changes and include any updated bundles from `public/common/locales/` in the PR:

```sh
node public/tools/build-locales.mjs
node public/tools/check-i18n.mjs
```

For a new v2 locale, update the locale lists in the [runtime](public/common/i18n.js), [bundle builder](public/tools/build-locales.mjs), and [i18n validator](public/tools/check-i18n.mjs). See the [rebuild spec](docs/specs/features/rebuild-v2.md) for how the pages, data, and locale bundles fit together.
