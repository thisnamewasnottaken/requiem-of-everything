# Spec Kit workflow

This project uses GitHub Spec Kit **v0.16.5**. The generic integration keeps the same Markdown command prompts and Bash scripts available to any harness; it does not require a provider or register commands in one specific editor. The upstream scaffold is [MIT-licensed](LICENSE).

Start at the [constitution](memory/constitution.md) and [architecture index](../docs/architecture/generated/index.md). For a new feature, use the [specify](commands/speckit.specify.md), [plan](commands/speckit.plan.md), and [tasks](commands/speckit.tasks.md) prompts in that order. Invoke them as slash commands if your harness is configured for those files; otherwise open and follow the same Markdown prompts manually. Existing component and feature specs remain the reference for shipped behavior. For a minor change, update the relevant spec and use focused verification without requiring a new full feature package.

- New feature documents live under `specs/NNN-feature/` as `spec.md`, `plan.md`, `tasks.md`, and `evidence.md`. The [clean-room rebuild](../specs/001-clean-room-rebuild/spec.md) is the first package.
- Map every requirement or acceptance scenario ID in `spec.md` (`FR-###`, `SC-###`, or `REQ-##`) in a sibling `evidence.md` (from [evidence-template.md](templates/evidence-template.md)) to its automated tests/validators or named manual acceptance artifacts, and validate with `npm run spec:evidence`.
- Use the local [templates](templates/) and keep the constitution as the sole source of accepted principles. Get owner approval and record an ADR before changing a settled decision.
- Use the pinned official CLI via [uv](https://docs.astral.sh/uv/). It is optional for reading, reviewing, and CI:

  ```sh
  uvx --python 3.12 --from 'git+https://github.com/github/spec-kit.git@87a0e9715d59079e46b44208ba009bf1a6976643' specify version
  ```

The checked-in scaffold was generated with `specify init --integration generic --integration-options="--commands-dir .specify/commands" --script sh`. Do not re-initialize this checkout to use it; use a scratch checkout to evaluate upgrades and review their diff against the local constitution and template customizations.
