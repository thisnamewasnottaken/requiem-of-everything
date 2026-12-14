# V2 visual tokens

[Machine-readable tokens](tokens.json) record the complete shared CSS palette, reusable dimensions, primary type, layers, and motion examples. Page-local scene colors are separate from the shared palette.

## Color and surfaces

| Role | Shipped values | Source |
| --- | --- | --- |
| Base and reading | Night `#0a0807` is the shared page background; ink `#14100d` is used for solid UI such as Hall select options. Parchment `#e6d8bd` is the base text, mist `rgba(216,203,180,.62)` is subdued copy. Hall and Lexicon set their scene background to `#060504`. | [Shared CSS](../../../public/common/style.css), [Hall](../../../public/hall.html), [Lexicon](../../../public/terms.html) |
| Warm hierarchy | Gold `#c9a55c` is the inscription and boundary accent, gold-high `#efd497` marks focus/active emphasis; dim and faint gold are the same RGB at .42 and .15 alpha. Candle `#ffb36b` adds orange light. | [Shared CSS](../../../public/common/style.css), [Home](../../../public/index.html), [sigil asset](../../../public/icon.svg) |
| Data accents | Strings `#f0a35a`, winds `#9fd6b4`, brass `#ffd36a`, percussion `#ff7a55`, keys `#f3ead8`, voices `#a9c4ff`. These are semantic colors, not six interchangeable accents. Hall also has per-section colors in `S`; River derives era colors from `ROE_DATA.eras` and brightens its composer marks. Lexicon uses its own nine-category palette (`CL` in JSON). | [Shared CSS](../../../public/common/style.css), [Hall seat data](../../../public/common/hall-layout.js), [bundled eras](../../../public/common/data.js), [River](../../../public/river.html), [Lexicon](../../../public/terms.html) |
| Depth | Reliquary surface: translucent warm black `rgba(16,12,9,.52)`, 16px backdrop blur, one-pixel dim gold border, black `0 10px 50px` shadow with a very faint inset gold glow, and a 7px rotated square crown. The sigil menu uses a denser .95-alpha surface. | [Shared CSS](../../../public/common/style.css) |

Opaque comparison swatches (WCAG relative luminance): parchment/night **14.20:1**, gold-high/ink **13.10:1**, gold/ink **8.13:1**, winds/ink **11.49:1**, voices/ink **10.84:1**. These are calculations from the palette, not measurements of translucent captions, tooltips, focus rings, gradients, or text composited over a moving canvas. Test those in context.

## Type and rhythm

The [shared font import](../../../public/common/style.css) requests **Cormorant Garamond** normal 300/400/500 and italic 300/400, and **Cinzel** 400/500, with `display=swap`. Both fall back to Georgia then serif. Body starts at weight 400. Inscription UI uses uppercase, wide tracking (shared inscription .32em; buttons .24em at .62rem). Page copy usually uses Cormorant Garamond; native Hall option text explicitly uses Georgia without inscription case or tracking.

| Use | Scale and rhythm | Source |
| --- | --- | --- |
| Home | Title `clamp(1.5rem,4.4vw,3.3rem)`, Cinzel 400, .38em tracking. Intro `clamp(1.05rem,1.6vw,1.35rem)`, italic 300, line-height 1.6. Portal names `clamp(1.25rem,1.8vw,1.7rem)`; credits body 1.05rem / 1.7. | [Home](../../../public/index.html) |
| River | Inscription heading 1.05rem, .18em tracking, balanced wrap; .7rem at ≤640px. Tooltip uses line-height 1.45; life-card dates .6rem / .3em tracking. | [River](../../../public/river.html) |
| Hall | Overview h2 1.7rem / 1.05, detail h3 1.9rem / 1.05, body 1rem / 1.5; card era notes .9rem / 1.22. | [Hall](../../../public/hall.html) |
| Lexicon | Heading 1.05rem, .5em tracking; term h3 2.2rem / 1.05 and main definition 1.06rem / 1.5. Follow action 500 1.16rem. | [Lexicon](../../../public/terms.html) |

There is no separate font stack or scale per locale. [The runtime](../../../public/common/i18n.js) sets document `lang`, applies English, Afrikaans, Spanish, French and Polish, and overlays labels/content using stable IDs. Check accents, name length, line breaks, menu widths and fallback fonts rather than sizing to English strings. Canvas lettering has its own sizing and placement in the three scene pages.

## Spacing, geometry and stacking

- [Shared CSS](../../../public/common/style.css): buttons use 10px × 16px padding; the sigil sits 26px from the left and 22px from the top, with an 18px gap (12px compact). Its 34 × 30px hamburger and 26px home icon are observed sizes, not target minimums. Typical panel and button silhouettes are square with thin borders; the diamond motif combines rotated squares, not rounded UI.
- Local spacing is not a common scale: [Home](../../../public/index.html) entry gap 16px and credits padding 28px 32px 24px; [River](../../../public/river.html) life padding 18px 24px and column gap 28px; [Hall](../../../public/hall.html) dock gaps 8px/6px; Hall and [Lexicon](../../../public/terms.html) cards use 18px 20px padding. Follow uses a 3px radius and dark shadow; small dots are circular. Home’s small range thumb has a 1px radius.
- [Shared layers](tokens.json) place sigil at 30, vignette at 39, non-interactive grain at 40 and the open compact menu at 45. River raises search to 41. The locale switcher is at 1000 and rotation overlay at 9999. Page-local ordering (e.g. canvas, dock, detail and connection buttons) is in the JSON, not reusable as a global contract.

## Texture, imagery and icons

| Shipped material | Path and provenance |
| --- | --- |
| Shared grain and vignette | [Shared CSS](../../../public/common/style.css) embeds a 160 × 160 SVG turbulence tile (frequency .9, two octaves); the fixed grain overlays at .07 opacity. Radial vignette goes transparent to 45% and reaches .72 black at 100%. Neither is a photographic asset. |
| Hall entry and destination halos | [Home](../../../public/index.html) renders procedural WebGL light, with WebGL 1 and CSS shaft/mote fallbacks; inline SVG halos use arch, ring, gradients and miniature River/Hall/Lexicon symbols. The shipped credits name *Infinite Cathedral* as lighting inspiration, not as a copied image or licence grant. |
| Interior scenes | [River](../../../public/river.html) draws time, geographic bands and life arcs; [Hall](../../../public/hall.html) and [Lexicon](../../../public/terms.html) draw Canvas 2D scenes with a separate haze layer. [Hall layout data](../../../public/common/hall-layout.js) supplies seats, sections and motifs. Geometry, gradients and glow are rendered by the pages, not external textures. |
| Mark and controls | [`public/icon.svg`](../../../public/icon.svg) is the shipped tab icon, Home sigil and rotation-overlay mark. Shared CSS draws the hamburger/close glyph; search and select arrows are inline SVG in River and Hall. The [icon sheet](../../../public/icons/sheet.html) is not the runtime mark. Decorative indicators are paired with text or accessible labels where supplied. |

Repository materials are covered by the [repository license](../../../LICENSE) where applicable; treat external fonts, audio and inspiration separately. Fonts load from Google Fonts; the pack includes no font files, external artwork or reproduction-rights assertion.
