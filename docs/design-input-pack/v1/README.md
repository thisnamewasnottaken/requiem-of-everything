# Design input pack v1

**Status: shipped V2 reference baseline; pending owner review.** These are concrete values observed in the current edition, not approved targets for the next rebuild. The [constitution](../../../.specify/memory/constitution.md#visual-identity-and-motion) holds the design principles. Freeze an agreed version of the pack for each rebuild so candidates are evaluated against the same inputs.

| In [tokens.json](tokens.json) | Provenance |
| --- | --- |
| Colors and font stacks | Shipped V2 shared CSS custom properties and base type weight. Cool colors are recorded in their existing instrument-family roles, not prescribed as global accents. |
| Texture | Shipped V2 shared grain opacity and vignette. |
| Timing and easing | Shipped V2 shared button transitions, Home destination fade, Lexicon tooltip fade, and Lexicon card easing. The shipped timings are observations, not a guarantee of immediate control feedback or a rule for when to use a transition. |
| Reduced-motion example | Shipped Lexicon card and tooltip CSS disables transitions under the system reduced-motion preference. This example is not evidence that every shipped treatment has an equivalent. |

The pack contains values, not implementation files. No new values or assets were invented. See [Q3](../../architecture/open-questions.md) for decisions on an approved palette, typography, texture assets and motion timings.
