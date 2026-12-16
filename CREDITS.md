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

## Media, audio, fonts, and licenses

The [repository license](LICENSE) is CC0 1.0. Third-party material keeps its own terms.

| Material | Source and license |
| --- | --- |
| MusyngKite soundfont | [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts), credited in the app as CC BY-SA 3.0. |
| Orchestral samples | [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), Versilian Studios, CC0. |
| Shipped Hall choir | [Sonatina Symphonic Orchestra](https://github.com/peastman/sso), distributed as CC Sampling Plus 1.0; the original chorus sample provenance and reuse rights are unresolved. |
| Shipped Hall harpsichord and celesta | Via Sonatina Symphonic Orchestra: [VCSL Flemish harpsichord](https://github.com/peastman/sso/tree/master/Sonatina%20Symphonic%20Orchestra/Harpsichord) and [stamperadam's Celeste Samples](https://freesound.org/people/stamperadam/packs/6166/), CC0. |
| Standalone audition piano | Steinway B by Versilian Studios, [Versilian Community Sample Library](https://github.com/sgossner/VCSL), CC0 1.0. |
| Standalone audition choir | epic-choir by thepok, derived from VocalSet (Julia Wilkins, Prem Seetharaman, Alison Wahl, and Bryan Pardo), CC BY 4.0. See [per-file audition attribution](public/samples/audition/ATTRIBUTION.txt) and the [audio comparison](docs/audio-sample-audition.md). |
| Cormorant Garamond and Cinzel | [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) and [Cinzel](https://fonts.google.com/specimen/Cinzel) via Google Fonts; SIL Open Font License 1.1. |
| Spotify playback and artwork | Linked or embedded from Spotify; not licensed by the repository. |

The [sample manifest](public/samples/manifest.json) and [sample builder](public/tools/build-hall-samples.py) record the bundled Hall audio and its upstream inputs.
