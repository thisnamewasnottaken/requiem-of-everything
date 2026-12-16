# Credits

## Contributors

Human contributions are recorded using the [All Contributors specification](https://allcontributors.org/docs/en/specification), including work that may not appear in Git history.

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center"><a href="https://github.com/thisnamewasnottaken"><img src="https://avatars.githubusercontent.com/u/8645373?s=80" width="80px;" alt=""/><br /><sub><b>thisnamewasnottaken</b></sub></a><br /><a href="#ideas-thisnamewasnottaken" title="Ideas, Planning, & Feedback">🤔</a> <a href="https://github.com/thisnamewasnottaken/requiem-of-everything/commits?author=thisnamewasnottaken" title="Code">💻</a> <a href="#content-thisnamewasnottaken" title="Content">🖋</a></td>
      <td align="center"><a href="https://github.com/sumoward"><img src="https://avatars.githubusercontent.com/u/1354422?s=80" width="80px;" alt=""/><br /><sub><b>Brian Ward</b></sub></a><br /><a href="https://github.com/thisnamewasnottaken/requiem-of-everything/commits?author=sumoward" title="Code">💻</a> <a href="#content-sumoward" title="Content">🖋</a></td>
    </tr>
  </tbody>
</table>
<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

The [in-app credits](https://thisnamewasnottaken.github.io/requiem-of-everything/#credits) thank **thisnamewasnottaken** for creation, vision, and curation; **GitHub Copilot coding agent** for the first edition; and **Devin of Cognition**, session `3b05c5bc`, for the rebuild, light, sound, and prototypes. **Dependabot** contributes dependency updates.

## Inspiration

- Giuseppe Verdi's *Dies Irae* from his *Requiem*: the question that started the project.
- [Infinite Cathedral](https://elder-plinius.github.io/FABLE-SHOWCASE/infinite-cathedral/index.html): inspiration for the lighting.

## Data and editorial sources

- Composer biographies are courtesy of Wikipedia contributors. Follow the article links in the edition's data for source and attribution.
- The [fact-check log](public/tools/factcheck-log.md) lists sources behind historical corrections. The [data architecture](docs/architecture/generated/arc42.md#data-architecture) identifies the shipped record sets and their provenance limits.
- The Requiem and Irish corpus builds on [Brian Ward's staged Requiem](https://github.com/sumoward/requiem-of-everything/pull/1) and [Irish composer](https://github.com/sumoward/requiem-of-everything/pull/2) contributions. The [editorial source log](public/tools/factcheck-log.md#requiem-and-irish-corpus) lists factual citations; no recordings, scores or portraits were added with those entries.

## Media, audio, fonts, and licenses

The [repository license](LICENSE) is CC0 1.0. Third-party material keeps its own terms.

| Material | Source and license |
| --- | --- |
| MusyngKite soundfont (runtime fallback) | [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (`gh-pages`, unpinned at runtime; README asserts CC BY-SA 3.0; repo tooling is MIT; upstream soundfont licence file unresolved). |
| Orchestral samples (`violin`–`piano`, 19 patches / 285 files) | [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (`master` @ `440300901dfe`, v1.1.0), Versilian Studios (with organ and upright piano by Simon Dalzell / Ivy Audio), verified CC0 1.0 Universal. |
| Harpsichord and celesta samples (2 patches / 50 files) | [Sonatina Symphonic Orchestra](https://github.com/peastman/sso) (`master` @ `32bbdb169aef`, post-`v4.0`); per-instrument READMEs declare Public Domain / CC0 (VCSL Flemish Harpsichord; stamperadam Freesound pack 6166), while repo `LICENSE` is CC Sampling Plus 1.0 (`partial` — see sample licence map). |
| Choir and oohs samples (2 patches / 42 distinct files) | [Sonatina Symphonic Orchestra](https://github.com/peastman/sso) (`master` @ `32bbdb169aef`, SSO 1.0 `Chorus/`), Mattias Westlund; repo `LICENSE` is retired CC Sampling Plus 1.0 with no per-instrument origin file (`unresolved` — see sample licence map). |
| Standalone audition piano (4 files) | Steinway B by Versilian Studios, [Versilian Community Sample Library](https://github.com/sgossner/VCSL), CC0 1.0 Universal. See [per-file audition attribution](public/samples/audition/ATTRIBUTION.txt). |
| Standalone audition choir (4 files) | epic-choir by thepok, derived from VocalSet (Julia Wilkins, Prem Seetharaman, Alison Wahl, and Bryan Pardo), CC BY 4.0 International. See [per-file audition attribution](public/samples/audition/ATTRIBUTION.txt) and the [audio comparison](docs/audio-sample-audition.md). |
| Cormorant Garamond and Cinzel | [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) and [Cinzel](https://fonts.google.com/specimen/Cinzel) via Google Fonts; SIL Open Font License 1.1. |
| Spotify playback and artwork | Linked or embedded from Spotify; not licensed by the repository. |

The [sample licence map](docs/sample-licences.md), [sample manifest](public/samples/manifest.json), and [sample builder](public/tools/build-hall-samples.py) link each bundled Hall audio file to its pinned upstream path, licence evidence, and any unresolved rights questions.
