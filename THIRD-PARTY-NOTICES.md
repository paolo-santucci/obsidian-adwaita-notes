# Third-party notices

## GNOME Adwaita symbolic icon artwork

- Attribution: **GNOME Project** ([gnome.org](https://www.gnome.org/)). Individual contributors and distribution notices are retained in [ICON-LICENSE.txt](ICON-LICENSE.txt).
- Upstream source: [GNOME/adwaita-icon-theme](https://gitlab.gnome.org/GNOME/adwaita-icon-theme); [read-only GitHub mirror and COPYING](https://github.com/GNOME/adwaita-icon-theme/blob/master/COPYING).
- Provenance: Debian package `adwaita-icon-theme` version `48.1-1`. The bundled SVG files were checked byte-for-byte against the corresponding installed package files. See [icons/SHA256SUMS](icons/SHA256SUMS).
- Upstream's general license offers GNU LGPL v3 or Creative Commons Attribution-ShareAlike 3.0 United States. This project elects [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/) for the Adwaita symbolic artwork, including its embedded copies and artwork adaptations. The package copyright also records additional terms for other package content; those notices are preserved unchanged. See [upstream CC notice](https://github.com/GNOME/adwaita-icon-theme/blob/master/COPYING_CCBYSA3) and [the legal code](https://creativecommons.org/licenses/by-sa/3.0/us/legalcode).
- Changes: original SVG files are bundled without modification. Their copies in `theme.css` are size-optimized (metadata and colors removed, path data rounded to three decimals), URL-encoded and displayed as monochrome masks or backgrounds, with CSS recoloring and sizing. Where applicable, adaptations of that artwork remain under the same artwork license. The other stylesheet rules and independently created glyphs are licensed under MIT.

The root MIT license applies only to original project material, not the third-party artwork. Attribution and a license link are also embedded in `theme.css` so they accompany the gallery-distributed file. Adwaita artwork is not a claim of affiliation or endorsement.

## GNOME Icon Development Kit

- `icons/glasses.svg`, by Jakub Steiner, from the [GNOME Icon Development Kit](https://gitlab.gnome.org/Teams/Design/icon-development-kit), dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). It is not covered by the Debian provenance note above.
- Changes: the bundled file is unmodified; the copy in `theme.css` has its metadata removed and path data shortened.

## Fonts

No font files are distributed. Adwaita Sans, Adwaita Mono and fallback fonts are referenced by family name only and are supplied by the user's system.

## Development tooling

Stylelint, its Obsidian configuration and GitHub Actions are development tooling, not bundled runtime dependencies. Their own licenses apply.
