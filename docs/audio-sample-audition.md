# Requiem audio sample audition

Open [the standalone audition](../public/samples/audition/index.html) through the built site at `/requiem-of-everything/samples/audition/`. It is not linked from the production interface and does not change production audio.

## Listen for

| Comparison | Current (A) | Candidate (B) | What to judge |
| --- | --- | --- | --- |
| Piano | Shipped mono VSCO 2 CE upright | Stereo VCSL Steinway B, close-miked, velocity layer 3 | Hammer attack, sustain/decay, and stereo detail. The Steinway is a modern grand, not a fortepiano substitute. |
| Choir | Shipped SSO choir, rights unresolved | Stereo epic-choir SATB *ah*, mezzo-forte | Natural vowel and voicing, section blend on the held chord, intonation and the space between voices. The candidate mixes separately recorded singers, not a choir recorded together in one room. |

The same seven-note piano phrase (using E3, A3, E4 and A4) and the same four-part choir chord (C3, G3, E4 and C5) run on both sides without added reverb. The page shifts source anchors as needed and corrects measured tuning offsets in playback only; the current files are referenced at their existing Hall URLs without copying or encoding them. Gains are fixed per side from the full rendered excerpts: approximate stereo RMS target **−24 dBFS**, with estimated sample peaks from **−12.5 to −9.5 dBFS**. This is an energy match, not a perceptual-loudness guarantee; listen at one volume and judge the sound, not the level.

## Current inventory

Hall has **23 patch IDs, 28 velocity layers and 377 distinct MP3s**. Audio totals **34,442,938 bytes** (32.85 MiB). Its [builder](../public/tools/build-hall-samples.py) uses mono 44.1 kHz, 128 kbps MP3, at most six seconds per note. The [manifest](../public/samples/manifest.json) maps MIDI keys and dynamics to individual sample paths and records upstream provenance; see the [sample licence map](sample-licences.md) for evidence and unresolved rights. Counts and audio byte totals below cover the checked-in Hall media, not the audition candidates.

| Path under `public/samples/` | MP3s | Bytes | Upstream |
| --- | ---: | ---: | --- |
| `bass/` | 26 | 2,522,260 | VSCO 2 CE solo contrabass, sustain/vibrato |
| `bassoon/` | 13 | 1,260,712 | VSCO 2 CE bassoon sustain |
| `celesta/` | 12 | 1,001,534 | SSO Celeste soft layer, stamperadam (partial licence evidence) |
| `cello/` | 26 | 2,522,260 | VSCO 2 CE cello section, sustain/vibrato |
| `choir/` | 42 | 4,074,420 | SSO Chorus; original rights unresolved |
| `clarinet/` | 11 | 1,067,110 | VSCO 2 CE clarinet long sustain |
| `flute/` | 10 | 971,777 | VSCO 2 CE flute, sustain/no vibrato |
| `glock/` | 6 | 511,007 | VSCO 2 CE glockenspiel |
| `harp/` | 22 | 1,796,092 | VSCO 2 CE harp |
| `harpsichord/` | 38 | 3,316,490 | SSO Flemish harpsichord, from VCSL (partial licence evidence) |
| `horn/` | 19 | 1,777,988 | VSCO 2 CE F horn sustain |
| `oboe/` | 9 | 873,090 | VSCO 2 CE oboe sustain |
| `organ/` | 21 | 2,037,210 | VSCO 2 CE organ, loud layer |
| `piano/` | 23 | 2,048,657 | VSCO 2 CE upright, player position, dynamic 2 |
| `piccolo/` | 5 | 485,050 | VSCO 2 CE piccolo sustain |
| `pizz/` | 11 | 227,432 | VSCO 2 CE violin section pizzicato |
| `timpani/` | 5 | 478,781 | VSCO 2 CE five drum hits |
| `trombone/` | 11 | 1,012,776 | VSCO 2 CE tenor trombone sustain |
| `trumpet/` | 10 | 961,323 | VSCO 2 CE trumpet sustain |
| `tuba/` | 9 | 840,489 | VSCO 2 CE tuba sustain |
| `viola/` | 26 | 2,522,260 | VSCO 2 CE viola section, sustain/vibrato |
| `violin/` | 22 | 2,134,220 | VSCO 2 CE violin section, sustain/vibrato |
| `oohs` manifest alias | 0 additional | 0 additional | Same files as `choir/`; different envelope |

Only Hall enables this manifest. Its shared Web Audio engine loads an entire known local patch before playing an anchor. For example, the choir alone is 4.07 MB compressed. Home, River and Lexicon (and some uncovered Hall patches) instead use MusyngKite banks over the network. Those are Base64 MP3s packed into one JavaScript-text request per patch: observed sizes were **2,828,288 bytes** for violin, **3,005,208 bytes** for choir aahs and **2,793,172 bytes** for voice oohs. No tracked audio bank or sample player was found in the legacy V1 source. Spotify embeds are separate.

[SSO's umbrella licence](https://github.com/peastman/sso/blob/825e240ee518103e11903c49f42983914ed713cc/README.md#license) is Sampling Plus 1.0, but its author said some original sources and terms were unknown. No original chorus clearance was found; the audition presents the current version in place and does not repackage it. Two other SSO paths have narrower, clearer evidence: the [Flemish harpsichord README](https://github.com/peastman/sso/blob/825e240ee518103e11903c49f42983914ed713cc/Sonatina%20Symphonic%20Orchestra/Harpsichord/README.md) says it is public domain, and the [celeste README](https://github.com/peastman/sso/blob/825e240ee518103e11903c49f42983914ed713cc/Sonatina%20Symphonic%20Orchestra/Samples/Celeste/README.md) traces its samples to [stamperadam's CC0 recordings](https://freesound.org/people/stamperadam/packs/6166/). Gleitz declares MusyngKite CC BY-SA 3.0; its underlying recording rights were not verified.

## Candidate shortlist and licence evidence

| Source | Licence evidence | Quality and browser trade-off |
| --- | --- | --- |
| **VCSL Steinway B** | [Pinned CC0 1.0 licence](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/LICENSE); the [publisher README](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/README.md) explicitly permits commercial software. | **Selected.** Stereo close-mic layer, more detailed attacks/decays than a single mono upright layer can represent. Individual WAV access supports a small set of anchors; one raw C4 file is 8.36 MB. |
| **epic-choir / VocalSet** | [Pinned epic-choir CC BY 4.0 licence](https://github.com/thepok/epic-choir/blob/38df98f5dbb170da6d8e3ea2d52c7170d2a2b8e3/LICENSE) covers samples, SFZ and demos; originally derived from [the creators' CC BY VocalSet dataset](https://zenodo.org/records/1442513). | **Selected.** Distinct voice parts from 20 recorded professional singers, multiple vowels and dynamics. Choose one note per part for this comparison; the four source ZIPs are offline inputs only. |
| Salamander Grand Piano v3 | [Pinned CC BY 3.0 licence](https://github.com/sfzinstruments/SalamanderGrandPiano/blob/3382bf9496bba2486f5ab0de55a264d1dfc38404/LICENSE); [Alexander Holm credit and recordings](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html#SalamanderGrandPiano). | Strong stereo Yamaha C5, 16 dynamics and minor-third anchors; requires more offline prep than VCSL. |
| VSCO 2 Community Edition | [Pinned CC0 1.0 licence](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE). | Already supplies the current piano and most Hall patches. The original stereo samples and unused articulations are useful for a future comparison. |
| University of Iowa MIS | [University source](https://theremin.music.uiowa.edu/MIS.html): “may be downloaded and used for any projects, without restrictions.” | Well-documented instruments; many source files are multi-note AIFF recordings. Confirm standalone redistribution before repackaging under the nonstandard wording. |
| Philharmonia | [Publisher terms](https://philharmonia.co.uk/resources/sound-samples/) prohibit offering samples “as is,” including “as a sampler instrument.” | Professional players, but not appropriate for exposing the source notes as an instrument. |
| SSO / Virtual Playing Orchestra | [SSO licence and caveat](https://github.com/peastman/sso#license); [VPO author explains mixed source licences](https://virtualplaying.com/virtual-playing-orchestra/). | Broad collection, but the unclear sample provenance is not an upgrade in rights; verify per recording before any reuse. |
| FluidR3 / GeneralUser GS | [FluidR3 author's MIT statement](https://musescore.org/sites/musescore.org/files/issues/README.txt); [GeneralUser GS custom licence and uncertain sources](https://github.com/mrbumpy409/GeneralUser-GS/blob/main/documentation/LICENSE.txt). | Broad General MIDI coverage, not the strongest quality upgrade. Large whole banks and different render licences/terms; GeneralUser's own provenance caveat disqualifies it here. |

Exact source files and modifications: [audition attribution](../public/samples/audition/ATTRIBUTION.txt). Only **eight** candidate MP3s are added; no audio libraries or full banks are shipped. The optional *oo* choir would require four more notes and exceed the audition budget, so it was omitted. A test encode of three seconds of an equivalent VCSL stereo note used about 48 kB in MP3 and 40 kB in Ogg/Opus. Keeping MP3 only avoids a second format and fallback path for a limited saving.

## Browser measurements

Measured the built Pages files in headless Chromium 147.0.7727.15 and Firefox 148.0.2 on Linux. Initial page response bodies totalled **5,443 bytes in Chromium** (HTML and JS) and **5,710 bytes in Firefox** (also the favicon), with **0 audio bytes** in both engines. Each candidate adds **195,780 bytes** on first play, about half the current side's transfer. The complete addition is **391,560 audio bytes (382.4 KiB)**; both candidates together are under the 450 KiB budget, and each is under its 200 KiB first-play budget. Every warm replay requested **0 audio bytes**.

The table shows median **cold / warm gesture-to-audio time in milliseconds** over three trials per cell. Cold means a fresh browser context and no decoded audio; warm means replay in the same page after Stop. The clock runs from the captured click/tap to the first non-silent Web Audio output (analyser sampled every 5 ms, absolute sample threshold 0.0005), not to sound from a physical speaker. The desktop profile has a 1440 × 900 viewport and no artificial delay. Mobile emulates a 375 × 667 touch viewport and shapes the same built files server-side in both browsers: a 150 ms delay plus a shared 1.6 Mbit/s response budget. It does not emulate phone CPU or audio hardware. Byte counts are response bodies, excluding HTTP headers.

| Side | First play bytes | Chromium desktop | Firefox desktop | Chromium throttled mobile | Firefox throttled mobile |
| --- | ---: | ---: | ---: | ---: | ---: |
| Piano A: current upright | 388,344 | 64 / 20 | 1,268 / 51 | 2,130 / 21 | 2,205 / 50 |
| Piano B: Steinway B | 195,780 | 53 / 17 | 1,269 / 49 | 1,163 / 16 | 1,186 / 52 |
| Choir A: current, rights unresolved | 388,040 | 68 / 21 | 1,285 / 54 | 2,133 / 16 | 2,159 / 42 |
| Choir B: VocalSet SATB *ah* | 195,780 | 78 / 46 | 1,290 / 76 | 1,195 / 46 | 1,212 / 69 |

Desktop cold timing varied on this host: the Chromium piano baseline had one **2,032 ms** run (other runs 58–64 ms), and Firefox was around **1.2–1.3 s** for most desktop cold trials in both source groups. The timings include audio-context startup and decoding, so the desktop difference does not isolate a particular codec, browser subsystem or asset as the cause. The throttled measurements show the smaller clips reducing cold wait by roughly a second in both engines.

The [Playwright suite](../e2e/audio-audition.spec.ts) checks keyboard playback of every side, no prefetch, real audio followed by silence on Stop, cached replay, cancellation when switching or stopping during a load, and recovery after a failed request. It also checks touch playback and button bounds at 820 px and 375 px. Real Safari/iOS and physical output hardware were not tested.
