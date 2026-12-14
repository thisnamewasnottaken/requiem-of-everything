# V2 design input pack

**Status: optional shipped V2 reference**, not a required starting point for another edition ([ADR-0015](../../adr/0015-complete-the-owner-interview.md)). This pack describes the current static edition at the deployment root, not the original React app at `/legacy/v1/`. The [constitution](../../../.specify/memory/constitution.md#visual-identity-and-motion) and approved mood-board inputs establish intent: tactile and grounded material, warm earth tones with restrained cool accents, content-first presentation and motion with purpose. Approval of the architecture diagram palette does not prescribe an app palette or bless each shipped V2 treatment.

| Reference | What it covers |
| --- | --- |
| [Tokens](tokens.md) · [Machine-readable JSON](tokens.json) | Palette and roles, contrast pairs, typography, spacing, shapes, shadows, layers and scene assets. |
| [Layouts, controls and interaction](experience.md) | All four experiences, their responsive rules, component states, keyboard and touch paths and known accessibility gaps. |
| [Motion and sound](motion-sound.md) | CSS and canvas timings, reduced-motion coverage, cue design, volume and fades, source and rights notes. |
| [Mood board](mood-board/README.md) | The place for approved, rights-cleared atmosphere references; no images are bundled. |

**For V2 maintenance:** start with the observed values and the linked source, then verify the affected interaction and fallback against the [UI acceptance checklist](../../../CONTRIBUTING.md#ui-acceptance-checklist). The JSON is an inventory, not a second stylesheet or a license manifest.

**For a clean-room rebuild:** freeze the agreed inputs using the [rebuild plan](../../../specs/001-clean-room-rebuild/plan.md#source-access). Before a first candidate, supply only approved design inputs and rights-cleared inspiration; withhold V2 source, implementation-derived snapshots and full screenshots of the previous interface. This maintenance reference links into that source; do not follow those links or substitute this pack for the approved inputs during the source-isolated stage. After the candidate exists, consult previous source only for compatibility fixes and use screenshots only for comparison and compatibility review. This pack includes no screenshots or copied assets.

**Do not inherit by default:** the precise layout, CSS breakpoints, selector or layer structure, timings, instrument patches or current input limitations. The known gaps are not permissions to repeat them. The accepted form factors, browser and accessibility targets, localization, motion, media rights and evaluation rules are in ADR-0015 and the [rebuild spec](../../../specs/001-clean-room-rebuild/spec.md).
