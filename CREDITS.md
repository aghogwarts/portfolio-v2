# Credits and provenance

## Creative direction and implementation

Creative direction, the seven-interaction portfolio navigation, and its personal
chakra-to-page associations: **Ansh Goyal**. Only the Geometric assets were
developed for this project with assistance from OpenAI Codex.

Chakra imagery draws on Hindu and Buddhist yogic and Tantric traditions.
This site's mapping is a contemporary personal interpretation; it does not
claim to invent chakras or represent a canonical traditional sequence.

## Chakra emblems and background

The simplified lotus emblems in `src/components/navigation/ChakraSymbol.astro`
are drawn with generated SVG ellipses and geometric shapes. The current site
does not incorporate downloaded Wikimedia chakra artwork. Traditional shapes
and names are acknowledged as cultural sources, not claimed as exclusive property.

The wireframe surface in `src/components/visuals/WireframeBackground.astro` and fallback figure outline
were generated in code for this portfolio. The mesh-image examples discussed
during design were visual references, not downloaded background assets.

Background reading used for the explanation in the site's information panel:

- [“Cakras,” Encyclopedia of Religion](https://www.encyclopedia.com/environment/encyclopedias-almanacs-transcripts-and-maps/cakras).
- [Trish O’Sullivan, “Chakras”](https://doi.org/10.1007/978-1-4614-6086-2_104).

These sources inform the brief explanation; no source article or diagram is
reproduced wholesale.

## Meditating figure

The current figure is procedural geometry made by the repository's
`meditation-*.ts` modules. It uses Three.js geometry utilities and MarchingCubes.
It does not load a third-party GLB/GLTF model or downloaded texture.

[Zen Automaton on Sketchfab](https://sketchfab.com/3d-models/zen-automaton-3655111fa36d4a7c857422f1080f2705)
was a visual reference considered during development. The listing's creator was
recorded during that research as **annuannu2797**. No model file from that
listing or its Meshy source was obtained or incorporated. This reference credit
does not imply that its asset license covers this project's figure. No
endorsement by the reference creator is implied.

## Software

- [Astro](https://astro.build/): copyright 2021 Fred K. Schott; [MIT license](https://github.com/withastro/astro/blob/main/LICENSE).
- [Three.js](https://threejs.org/), including MarchingCubes and BufferGeometryUtils:
  copyright 2010–2026 three.js authors; [MIT license](https://github.com/mrdoob/three.js/blob/dev/LICENSE).

These are the direct runtime dependencies. Development and transitive dependencies
are identified by `package-lock.json` and retain their own licenses. Preserve
upstream notices when redistributing their code or bundled output.

## Contact icons

The Mail, Github, Linkedin and Twitter outline SVG paths are reused from the
existing `src/components/shared/Icon.astro` component and credited to
[Lucide](https://github.com/lucide-icons/lucide/tree/0.468.0/icons), with
[Feather](https://github.com/feathericons/feather) heritage. They use the same
stroke treatment as the older contact section. They are third-party icon
artwork, not part of this portfolio's reserved original chakra drawings or its
four-module MIT grant. Platform names/logos belong to their respective owners;
no endorsement is implied.

Upstream [Lucide license notice](https://github.com/lucide-icons/lucide/blob/0.468.0/LICENSE):

```text
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.
THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

## Typography

Fonts are served through Google Fonts. All four families use the
**SIL Open Font License 1.1**:

| Family           | Copyright/project credit                  | License                                                                      |
| ---------------- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| Playfair Display | 2017 The Playfair Display Project Authors | [OFL](https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt) |
| Barlow           | 2017 The Barlow Project Authors           | [OFL](https://github.com/google/fonts/blob/main/ofl/barlow/OFL.txt)          |
| Barlow Condensed | 2017 The Barlow Project Authors           | [OFL](https://github.com/google/fonts/blob/main/ofl/barlowcondensed/OFL.txt) |
| JetBrains Mono   | 2020 The JetBrains Mono Project Authors   | [OFL](https://github.com/google/fonts/blob/main/ofl/jetbrainsmono/OFL.txt)   |

No font binaries are vendored by this project. Retain the corresponding font
license and copyright notices if fonts are later downloaded or redistributed.

## Images and identity

- The HUD-style favicon was supplied by Ansh for the portfolio. Its original
  creator/source and reuse permission are not recorded. No third-party authorship
  or license is inferred, and it is excluded from the reusable-code grant.
  The ICO and self-contained SVG are format conversions of that same PNG;
  the SVG embeds raster artwork and is not a vector redraw. Conversion does
  not change the original asset's provenance or grant additional rights.
- The social-preview composition has an editable source at
  `assets/social-preview.svg` and a rendered PNG at `public/social-preview.png`.
  It is portfolio identity material, not part of the MIT module grant. The fonts
  retain the notices listed above.
- Artwork and portrait slots currently contain placeholders. Record the creator,
  source, permission and modifications here when third-party images are added.

## Reuse

See [LICENSE](LICENSE) for the precise file scope and reserved materials, and
[LICENSE-MIT](LICENSE-MIT) for the reusable modules' permission terms.
Acknowledging a source does not itself grant permission to reuse that source.
No rights are claimed over material belonging to others.
