# Contributing to Requiem of Everything

## Getting started

1. Fork the [repository](https://github.com/thisnamewasnottaken/requiem-of-everything) if you don't have write access, then clone your fork. If you have write access, you can clone the repository directly. Open the clone in your terminal.
2. Install Git and Node.js with npm. **Node 24 LTS is recommended**; Node 22.18+ on the 22.x line (used by CI) also meets the locked tooling requirements.
3. Run `npm ci` from the repository root to install the locked dependencies. Use `npm install` when intentionally changing dependencies, and include the resulting lockfile changes in your PR.
4. Run `npm run dev` and open the URL Vite prints (usually `http://localhost:5173/`).

| Route | What to edit |
| --- | --- |
| `/` — V2 | Static HTML, CSS, and JavaScript in [`public/`](public/), with shared code and data in [`public/common/`](public/common/). The old `/v2/` URLs redirect to the current pages. |
| `/legacy/v1/` — original React app | The entry point is [`legacy/v1/index.html`](legacy/v1/index.html); React and TypeScript source is in [`src/`](src/). |

## Reporting an issue

Search the [existing issues](https://github.com/thisnamewasnottaken/requiem-of-everything/issues) first. For a bug, include the affected route, steps to reproduce, expected and actual behavior, and relevant details such as browser, viewport, input method, or language. A screenshot helps if the problem is visual. For a feature request, describe what you want to do and what gets in the way today.

For security vulnerabilities or concerns, follow the [security policy](SECURITY.md) and submit a report through the [Security report](https://github.com/thisnamewasnottaken/requiem-of-everything/issues/new?template=security-report.yml) issue form.

## Workflow

1. Start from `main` on a focused branch: `feat/<short-desc>`, `fix/<short-desc>`, or `docs/<short-desc>`.
2. Before changing code, read the [constitution](.specify/memory/constitution.md) and use the [architecture index](docs/architecture/generated/index.md) to find the affected specs and decisions. For new features, use the [Spec Kit workflow](.specify/README.md) to write a spec, plan, and tasks, and map each requirement or acceptance scenario ID to automated or named manual evidence in `evidence.md`. For minor changes update the affected [feature or legacy component spec](docs/specs/README.md). The [rebuild spec](specs/001-clean-room-rebuild/spec.md) starts the next rebuild. Ask the owner about unresolved choices rather than treating the reference implementation as a mandate.
3. Add or update tests for behavior changes. For user-visible changes, add a [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
4. Use imperative, area-prefixed commit messages, for example `timeline: add zoom-to-era shortcut`. Push your branch to your fork or the repository, then open a focused PR against the original repository's `main` and complete the [PR template](.github/pull_request_template.md).

## Pull request format

- Use a [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) PR title: `type(scope): summary` (scope optional, `!` before the colon for a breaking change). Examples: `feat(river): add zoom-to-era shortcut`, `fix(hall): stop audio when muted`, `docs: clarify content sources`. The accepted types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, and `revert`.
- For prose-only PRs, fill in **Summary** and omit unused headings. The short format applies when every changed file is Markdown at the repository root or under `docs/`, except for `AGENTS.md`, `ARCHITECTURE.md`, `CLAUDE.md`, `DATA_SCHEMA.md`, and Markdown under `docs/adr/`, `docs/architecture/`, `docs/design-input-pack/`, `docs/principles/`, `docs/rebuild/`, or `docs/specs/`. The check uses the changed paths, not the PR title type or labels; a rename is checked at both paths.
- For all other PRs, keep all seven template headings. Describe the change and affected edition, link the issue, spec and ADR where applicable, explain any architecture impact, and show what you verified. Use `N/A` with a reason when a section does not apply. The **PR format** check enforces the title and required populated sections; reviewers verify the evidence and links.
- Apply the closest existing label when you have permission (for example, `bug`, `enhancement`, or `documentation`). Otherwise, suggest a label for a maintainer to apply (in **Change type** when using the full template). Labels do not replace the type in the title or the architecture review.
- Check [CREDITS.md](CREDITS.md): acknowledge new collaborators and non-code contributions using [All Contributors](https://allcontributors.org/docs/en/cli/usage) (update `.all-contributorsrc` and regenerate the table), and add new inspiration, dataset, or third-party asset attributions with their source and any applicable license. When using the full template, link the change in **Credits** or say why no update is needed.

For a docs-only PR that doesn't change site behavior, use a `docs/` branch, check links and any changed instructions, and describe those checks in the PR. You don't need to update unrelated specs, add a changelog entry for a non-user-visible change, or run app tests or the UI checklist for prose-only edits.

For a major rebuild, include a before-and-after artifact and obtain maintainer approval. Automated checks support that review but do not replace it. For minor fixes and additions, use focused tests and normal review without the full comparison artifact. See [rebuild acceptance](specs/001-clean-room-rebuild/spec.md#rebuild-acceptance).

Before a major rebuild begins, freeze the [approved input pack](docs/adr/0015-complete-the-owner-interview.md), including versioned design and approved mood-board inputs. Follow the [source-access plan](specs/001-clean-room-rebuild/plan.md#source-access): keep previous source, history, implementation-derived snapshots, and full UI screenshots out of the pre-candidate pack. After the first candidate, use previous source only for specific compatibility fixes and earlier screenshots only for comparison and compatibility. Review against the [accepted visual identity and motion principles](.specify/memory/constitution.md#visual-identity-and-motion), not pixel parity with the shipped reference.

## Architecture review

For visual maintenance of the current edition, consult the [V2 design input pack](docs/design-input-pack/v2/README.md). It records shipped choices and gaps; it is neither a rebuild layout mandate nor proof of accessibility conformance.

For changes to system boundaries, runtime dependencies, deployment, data ownership, or other architectural decisions, add or update a [numbered ADR](docs/adr/README.md), update the [design and CALM model](docs/architecture/README.md) as applicable, and link the record in your PR. Do this even when the changed code is outside the paths checked automatically.

After changing the CALM model, Docify templates, ADR summaries, or a dataset used by the schema inventory, run `npm run architecture:generate` and commit the resulting changes, including the generated block in `DATA_SCHEMA.md` when it changes. The PR check rejects stale output independently of the ADR guard.

The [path-based ADR guard](.github/scripts/architecture-guard.mjs) requires a substantive numbered ADR addition or update for:

- Changes to the constitution or the CALM topology.
- Changes to `package.json` (direct dependencies and build commands), Vite configuration, the edition manifest or its implementation, or the GitHub Pages deploy workflow or artifact packaging and verification script. The product must still deploy as static files on GitHub Pages, without an operated server ([ADR-0006](docs/adr/0006-require-static-delivery-on-github-pages.md)).
- Changes to the `/v2/` redirect HTML or redirect script, or changes to the set or file type of HTML routes at the V2 root or under a numbered legacy edition.
- Deletion of a numbered ADR.

Routine changes to application code, content, translations, lockfile-only updates, specs, generated documentation, or review tooling do not trigger the guard by themselves. The guard checks paths, not the meaning of a diff: reviewers still check for architecture changes outside those paths and review the reasoning of any record. There is no label or PR-text bypass. The repository administrator can make the **Architecture check** required; the workflow alone does not configure GitHub rulesets.

## Verify before opening a PR

For code changes, run these from the repository root:

```sh
npm run lint
npm run type-check
npm run test:run
npm run versions:check
npm run build
npm run versions:check:dist
npm run pages:check
npm run architecture:check
npm run spec:check
npm run architecture:guard -- origin/main HEAD
```

The [GitHub Pages workflow](.github/workflows/deploy.yml) runs type checking, Vitest, `npm run versions:check`, the Vite build, `npm run versions:check:dist`, and `npm run pages:check` on pushes to `main` or when manually dispatched, then publishes `dist/` to GitHub Pages. It doesn't run lint, Playwright, the hook, or the V2 validators. Keep unit and component tests under `src/` as `*.test.ts`, `*.test.tsx`, `*.spec.ts`, or `*.spec.tsx`.

The [Browser check workflow](.github/workflows/browser-check.yml) runs on pull requests targeting `main` and can also be dispatched manually. Driven by [`versions.json`](versions.json) — the single edition list shared by Vite packaging, Pages deploy checks, and the Playwright version matrix — it validates the version manifest (`npm run versions:check`), builds the combined site under `/requiem-of-everything/`, verifies that `dist/` contains the current edition and every registered `/legacy/vN/` route and excludes retired editions (`npm run versions:check:dist`), and runs the Playwright suite (`npm run test:e2e`), including [`e2e/version-matrix.spec.ts`](e2e/version-matrix.spec.ts) across desktop, tablet (landscape and portrait), and phone (landscape and portrait). The repository administrator can mark **Browser check** as a required status check in GitHub branch protection or rulesets; the workflow file alone does not configure GitHub rulesets.

### Promoting or retiring an edition

Vite copies all of `public/`. When promoting an edition, move any assets owned exclusively by the outgoing edition to its numbered legacy source directory; retain shared runtime files and compatibility aliases. Keep development tools and source data outside `public/`.

- **Promote a new current edition:** Move the outgoing edition's files to `legacy/vN/` and update [`versions.json`](versions.json). Set the outgoing entry's `status` to `"legacy"`, its `route` to `"/legacy/vN/"`, and `entryHtml` to the relocated entry. Set `build.type` to `"vite-entry"` for an edition bundled by Vite or to `"static-dir"` with `build.sourceDir` pointing to the directory to copy. Register the incoming edition as `current` at `/`, update the top-level `current` ID, and declare its browser routes and portrait behavior. Every edition must include its landing route in `routes` (`path: ""`) and a `readySelector` for each route. Vite's edition inputs, Pages edition-route checks and the Playwright version matrix use the updated manifest; review edition-specific Playwright tests separately. Verify that published aliases still reach the intended page with their query strings and fragments, as required by [ADR-0015](docs/adr/0015-complete-the-owner-interview.md); copying the redirect files does not verify their destinations.
- **Retire the oldest deployed legacy edition ([ADR-0010](docs/adr/0010-retain-rebuilds-at-versioned-legacy-routes.md)):**
  1. Preserve the edition's source in a tagged release (for example `legacy-v1-final`) and record the material constraint, edition and source tag in a numbered ADR. The tag must exist locally before running `--retire` and be published to the repository so the Browser check and Pages workflows can fetch it.
  2. Run `node .github/scripts/versions-manifest.mjs --retire <vN> --tag <git-tag> --adr <docs/adr/NNNN-....md> --reason "<reason>"` to move the oldest legacy edition from `versions` to `retired` in [`versions.json`](versions.json).
  3. Remove `legacy/<vN>/` and any unused retired-only source. Update Playwright tests that explicitly expect the retired edition (for V1, see the direct legacy document and production asset tests in [`e2e/routing.spec.ts`](e2e/routing.spec.ts)). Then run `npm run versions:check`, `npm run build`, `npm run versions:check:dist`, `npm run pages:check`, and `npm run test:e2e`. The manifest checks reject leftover `legacy/<vN>/` paths on disk or in `dist/`.

The [Architecture workflow](.github/workflows/architecture.yml) runs on PRs targeting `main`, including docs-only PRs. `architecture:check` validates the CALM model, runs the ADR guard and generator tests, and runs `architecture:drift` to check the generated architecture views and the generated block in `DATA_SCHEMA.md`, ignoring LF/CRLF differences. `spec:check` runs the evidence validator's unit tests and checks that each Spec Kit feature spec has a complete `evidence.md` mapping with valid automated evidence paths and registered manual artifacts. `architecture:guard` checks committed changes from the base/head merge base; fetch the target branch and commit your changes before running it locally.

The pre-commit script runs `npm run i18n:strict` first. By default it runs related Vitest tests when staged source or test-relevant config files match its filters. With `CI=true` or `PRECOMMIT_TEST_SCOPE=full`, it runs the full unit suite. Run `npm run hooks:install` once per clone to point Git's `core.hooksPath` at `.githooks` so Git executes `.githooks/pre-commit` automatically on `git commit` across Linux, macOS, and Windows (Git Bash). You can also run it directly after staging changes with `.githooks/pre-commit` (or `bash .githooks/pre-commit`), and verify the hook setup with `node --test .github/scripts/pre-commit-hook.test.mjs`.

For changes to browser interactions, routing, or production asset paths, run the [Playwright tests](e2e/):

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright builds and previews the combined site under `http://127.0.0.1:4173/requiem-of-everything/` and tests in Chromium. Keep port 4173 free.

For changes to V2 data, translations, or shared logic, run these offline validators:

```sh
node tools/check-i18n.mjs
node tools/check-river-nationality.mjs
node tools/check-hall.mjs
node tools/check-instrument-eras.mjs
node tools/check-lives.mjs
node tools/check-samples.mjs
```

For Spotify ID changes, run `node tools/check-spotify.mjs` separately. It requires network access to Spotify's public oEmbed endpoint.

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

The rebuild has separate shared data in [`public/common/`](public/common/) and locale source JSON in [`locales-src/`](locales-src/). For Afrikaans, Spanish, French, and Polish, edit the source JSON rather than the generated bundles in [`public/common/locales/`](public/common/locales/). English defaults live in the pages and shared scripts; there is no English bundle. Keep [`locales-src/en-GB/ui.json`](locales-src/en-GB/ui.json) in sync with English UI text because the validator reads it.

After changing translation sources, run these commands and include any regenerated bundles in the PR:

```sh
node tools/build-locales.mjs
node tools/check-i18n.mjs
```

For a new v2 locale, update the locale lists in the [runtime](public/common/i18n.js), [bundle builder](tools/build-locales.mjs), and [i18n validator](tools/check-i18n.mjs). See the [rebuild spec](docs/specs/features/rebuild-v2.md) for how the pages, data, and locale bundles fit together.
