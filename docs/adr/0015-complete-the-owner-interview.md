# Complete the owner interview and freeze the rebuild baseline

## Status

Accepted

## Context and problem statement

The constitution recorded first principles while the interview queue still held unresolved product, compatibility, accessibility, content, evidence and evaluation questions. Calling the interview complete while those questions remained made the rebuild input ambiguous and allowed a future implementation to choose product behavior without the owner's decision.

## Decision outcome

Close the interview queue with the following accepted baseline:

- Serve newcomers and knowledgeable visitors equally through layered depth. Start the two-minute outcome at the first usable view; do not make the current page structure mandatory.
- Before the first candidate, provide the constitution, specifications, ADRs, licensed curated datasets, complete translations, approved audio, the versioned design pack, approved mood-board inputs and independent black-box fixtures with provenance and stable IDs. Do not provide earlier source, implementation-derived snapshots or full screenshots of the previous interface. After the candidate exists, use earlier screenshots only for comparison and compatibility work.
- Treat the [shipped V2 design input pack](../design-input-pack/v2/README.md) as optional reference, not required starting values. The constitution and approved mood-board inputs establish intent.
- Preserve published aliases, query parameters, hash links and the GitHub Pages project subpath while their edition remains deployed. Removing one requires an explicit retirement or migration ADR.
- Support desktop and tablet at their practical portrait and landscape layouts, and phone in landscape. Phone portrait may show a clear rotation prompt and is not an acceptance target. Support touch and keyboard, the latest two major versions of Chrome, Safari, Firefox and Edge, WCAG 2.2 AA, reduced-motion equivalents, and non-canvas access to essential information and actions.
- Require every shipped locale to cover interface text, music data, credits, audio labels and fallback strings. Locale and sound preferences persist across routes and future rebuilds on the same origin. A contributed language is accepted only as a complete set.
- Keep Core Web Vitals in the “good” range, require project-subpath deployment, avoid audio downloads before user intent, load large media and optional corpus on demand, keep essential interactions responsive on a representative mid-range phone, and preserve the core journey when graphics, audio or a third party fails. Each rebuild plan measures the outgoing edition and proposes an explicit transfer-size budget for maintainer approval rather than inheriting an arbitrary permanent ceiling.
- Put durable comparison evidence in the pull request: the frozen input-pack version, outcome matrix, compressed key screenshots, accessibility and performance results, deviations, questions and an explicit approval or rejection. Attach short recordings to the PR only for critical interactions that still images and tests cannot prove. Do not commit recordings or deploy them with the site.
- Allow multiple evidence-backed tradition and place labels with confidence and an editorial note. Keep the main presentation elegant: show one clear summary and progressively disclose secondary labels and ambiguity. Leave disputed cases visibly unresolved until editorial review.
- Give every relationship a quiet, consistent source affordance. Show a confidence warning in the main view only for inferred, contested or below-threshold claims; the detail view always shows the source, confidence and rationale.
- Keep a repository-bundled corpus sufficient for the complete core journey. When scale requires it, add deeper corpora or further traditions as optional same-origin packs loaded on demand rather than cutting the core journey.
- Adopt the constitutional non-goals recorded in version 1.3.0, including the single-track Spotify boundary, no social platform, no scored course, no monetisation and no native app.

## Consequences

The owner interview has no active questions. A future ambiguity is new product work and must be asked and recorded rather than silently restored to the old queue.

Rebuild planning can now freeze an input pack and acceptance matrix. Some checks require fixtures and tooling that do not exist yet; the rebuild plan must create them before claiming compliance. Existing editions are references, not proof that the accepted baseline is already satisfied.

The mood board can hold only images whose rights permit repository storage. It guides atmosphere and material rather than layout or implementation.
