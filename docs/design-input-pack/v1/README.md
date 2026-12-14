# Design input pack v1

**Status: optional shipped V2 reference.** These are concrete values observed in the current edition, not required starting values for the next rebuild. The [constitution](../../../.specify/memory/constitution.md#visual-identity-and-motion) holds the design principles. Freeze an agreed version of the pack for each rebuild so candidates are evaluated against the same inputs.

| In [tokens.json](tokens.json) | Provenance |
| --- | --- |
| Colors and font stacks | Shipped V2 shared CSS custom properties and base type weight. Cool colors are recorded in their existing instrument-family roles, not prescribed as global accents. |
| Texture | Shipped V2 shared grain opacity and vignette. |
| Timing and easing | Shipped V2 shared button transitions, Home destination fade, Lexicon tooltip fade, and Lexicon card easing. The shipped timings are observations, not a guarantee of immediate control feedback or a rule for when to use a transition. |
| Reduced-motion example | Shipped Lexicon card and tooltip CSS disables transitions under the system reduced-motion preference. This example is not evidence that every shipped treatment has an equivalent. |

The pack contains values, not implementation files. No new values or assets were invented. [ADR-0015](../../adr/0015-complete-the-owner-interview.md) treats these values as optional reference; the constitution and approved mood-board inputs establish intent.

Use the [mood-board folder](mood-board/README.md) for approved visual inspiration. Mood-board images guide atmosphere rather than prescribe layouts or implementation, and each image must record its source, reuse rights, intended contribution, and what must not be copied.
