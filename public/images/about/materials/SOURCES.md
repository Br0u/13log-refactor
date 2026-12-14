# About materials

Downloaded 2026-09-08. Assets are served locally, with no runtime third-party requests.

## Reused assets (CC0)

- `frame-black.webp`: James Ray Cock, [Hanging Picture Frame 01](https://polyhaven.com/a/hanging_picture_frame_01), 1K glTF model downloaded via https://api.polyhaven.com/files/hanging_picture_frame_01 . Rendered locally with Three.js 0.179.1 and an orthographic camera. The photograph and mat are overlaid in HTML; the model frame remains visible.
- `frame-wood.webp`: James Ray Cock, [Hanging Picture Frame 02](https://polyhaven.com/a/hanging_picture_frame_02), 1K glTF model downloaded via https://api.polyhaven.com/files/hanging_picture_frame_02 . Rendered locally in the same way.
- `jacquard.webp`: photography by colormass, processing by Rico Cilliers, [Quatrefoil Jacquard Fabric](https://polyhaven.com/a/quatrefoil_jacquard_fabric), 1K diffuse and normal maps downloaded via https://api.polyhaven.com/files/quatrefoil_jacquard_fabric . Rendered locally on a lit plane, with an undyed cream color adjustment in the material shader. Used on scroll mounting and rolled cloth with CSS multiply blending.
- `wood.webp`: photography by Dimitrios Savva, processing by Rico Cilliers, [Wood Table 001](https://polyhaven.com/a/wood_table_001), 1K diffuse map. Used on the scroll rods.
- `paper.webp`: ambientCG / Lennart Demes, [Paper 001](https://ambientcg.com/view?id=Paper001), 1K color map. Used for paper, frame mats and wall surface. Source technique is approximation, not a scan of historical rice paper.

Licenses: https://polyhaven.com/license and https://docs.ambientcg.com/license/
Website example renders are not covered by the CC0 asset license; none are shipped. The two frame images and the lit textile image were rendered from downloaded CC0 models/maps in a temporary Three.js renderer, then converted to WebP. The renderer source and downloader are retained in output/about-material-render for inspection. Three.js is used only during asset production; no WebGL or new runtime dependency was added to the page. Other downloaded maps were converted to WebP. No complete historical scroll model was reused: the mounted scroll is assembled from the listed materials in CSS.

## Researched but not reused

- BlendSwap gift ribbons: gift-box geometry did not suit this scroll; license label and author's restrictions were inconsistent.
- BlendSwap animated silk ribbons: decorative flowing ribbons, not a tied scroll closure.
- Seido scroll care photographs: structural reference only; no reusable asset license established.
- Rawpixel / PNG aggregators: no suitable verified freely reusable photographic scroll tie found.

## Lotus pair (2026-12-14)

Created with built-in ImageGen for the About scroll. Both paintings were encoded as 1024 × 1536 WebP at quality 89. The verse, seal, silk and hanging hardware are separate HTML, SVG and CSS elements.

### `lotus-day.webp` generation prompt

Create a standalone upright 2:3 Chinese ink-and-mineral-pigment painting on warm pearl ivory xuan paper. Full bleed, perfectly straight flat scan, artwork only. A spare, lyrical original painting of bamboo shadows over a lotus pool. The first priority is an expanse of glowing blank paper for a poem that I will typeset later. Leave the entire tall central lane spanning 30% to 76% of the width from the very top through 72% of the height practically blank with only paper fibers and a whisper of mist. Do not draw any characters. A slender gestural brush branch with a few tapered bamboo leaves enters from the upper left edge, bending over only the leftmost quarter of the page, rich ink fading to pale sage, alive and calligraphic. Along the bottom quarter a close, large softly blushing pale carmine lotus bloom just opening, asymmetrical with visible golden stamens around x=78% y=80%, rises above broad beautifully wet ink-wash lotus leaves in muted malachite, smoky deep pine and blue-grey at the lower right edge, velvety gradients, a few marvelously deft ink vein strokes and slender bending stems. Lower left a small distant leaf, trailing reflections and a few fine broken horizontal water strokes. A fine tiny red dragonfly hovering out to the right of the blank area. Quiet breathing space. Restrained classical Chinese flower-and-bird brush painting that feels collected by a museum, real ink blooms, dry brush and rice paper grain, sparse, sophisticated, evocative. No mountains, no horizon line, no sky. NO text, lettering, calligraphy, seals, stamps, borders, mats, backing, frame, hanging rods, curl, shadows, background scene, mockup, 3D or typography. The blank paper runs clean to all edges.

### `lotus-night.webp` edit prompt with the day painting as reference

Make a nocturnal companion to this Chinese flower-and-bird painting. Preserve the exact aspect ratio, scale and placement of the objects in the attached flat painting. Change the paper to very deep midnight indigo-blue with a whisper of pine green, mottled ink and delicate fibers. A small softly glowing, pale ivory full moon around x=85% y=12% (diameter 12% of page width). The bamboo only on the left is now brushed with subtle moonlit sage and silver. Pearl white moonlit lotus with blush pink tips and gold stamens. The small dragonfly at right glints warm gold. A few shimmering delicate silver brush strokes at the water in the lower left. Hand-painted on dark dyed xuan with fine mineral pigments, elegant, hushed, luminous. Crucial: keep the tall central lane 30% to 76% of the width from the top through 68% of the height very dark and blank to receive white calligraphy later. No lettering, no text, no seals, no frames, no borders. Continue to all edges, upright 2:3 full bleed scan.
