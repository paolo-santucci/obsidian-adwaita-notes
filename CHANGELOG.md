# Changelog

All notable changes are documented here. Versions follow [Semantic Versioning](https://semver.org/).

## 1.0.8 — 2026-12-23

### Changed
- Reduce the released stylesheet from 109,111 to 99,129 bytes without changing how the theme looks: shorter alternative-checklist, icon and header rules, removal of two unused icons, and further whitespace compaction in the release build.

## 1.0.7 — 2026-12-22

### Changed
- Hide the tab when a desktop tab group contains only one, like an autohiding GNOME tab bar. It returns with the second tab.
- With a single tab, merge the empty tab row into the view header, so the note gains one row of height. Panes 540px wide or less, macOS and right-to-left layouts keep two rows.
- Use GNOME's glasses icon for the button that switches to Reading View.
- Use GNOME's new-document icon for New note in the file explorer toolbar and menus.
- Keep the right sidebar button last on the right while that sidebar is closed.
- Reduce the released stylesheet from 157,061 to 109,111 bytes (about 30%) without changing any other rendered style: shorter private-token selectors, optimized SVG paths, removal of overridden and unused declarations, and safe selector compaction in the release build.

### Fixed
- Use the same note background in Reading View and editing.
- Keep the new-tab and tab-list buttons clear of the window buttons when the window frame is hidden and the right sidebar is closed.
- Keep indentation guides visible across the selected file in the desktop file explorer.

## 1.0.6 — 2026-12-06

### Added
- Independent opt-out settings for file tree and property text wrapping.
- Always-visible Bases toolbar preference and manual explorer-icon opt-out.

### Changed
- Normal desktop tabs expand equally with centered text-only titles; pinned and stacked navigation remains native.
- Bases toolbars reveal on hover or keyboard focus; touch devices retain visible controls.
- Bases and Markdown tables use transparent headers, horizontal separators and frameless layouts.
- Long file names wrap beneath their text, with hanging indentation for theme glyphs.
- Multiline-capable property text wraps by default while native single-line inputs retain their editing semantics.

### Fixed
- Replace the fourteen reported CSS compatibility and relational-selector warnings without lint suppression.
- Correct the explorer-icon visibility toggle and remove the reserved icon inset when theme icons are disabled.

The release-size recommendation remains deferred. The minimum Obsidian version remains 1.16.0.

## 1.0.5 — 2026-12-06

### Changed
- Reduce stylesheet size by factoring equivalent task selectors and shortening SVG URI quoting without changing decoded artwork.
- Generate a minified release stylesheet with locked PostCSS, preserving rule order, selectors, values, license notices and Style Settings metadata.
- Validate reproducibility in CI and provide a downloadable minified test artifact.
- Retain documented compatibility exceptions for link decorations, checkbox clipping and scoped relational selectors.

## 1.0.4 — 2026-12-05

### Changed
- Deduplicate identical embedded SVGs and reduce data URI encoding overhead without changing decoded artwork.
- Consolidate file-tree and task selectors, reducing relational guards from twelve to five and eliminating redundant placeholder glyph assets.
- Replace important declarations with normal scoped rules and component-local input, checkbox and pill tokens.
- Use print-specific pagination alias and grid gap shorthand; document justified remaining compatibility warnings.
- Preserve original Obsidian Properties and Bases type icons when enabled; they remain hidden by default.

### Fixed
- Restore native file-tree indentation geometry, remove desktop container/row geometry conflicts during tree rebuilds, and keep the guide border width independent of visibility. Preserve the native 24px leading row padding in four-value desktop and mobile navigation shorthands to prevent core tree rebuilds from shifting rows left.
- Scope the Reading View task guide offset to checkbox parents; retain ordinary list guide behavior.
- Synchronize CSS header and development metadata with the existing manifest version.

## 1.0.0 — Release

### Added
- Public repository documentation, contribution guidance and reproducible test examples.
- License and third-party attribution, including notices in the distributed stylesheet.
- Obsidian compatibility mapping and automated validation/release workflows.

### Changed
- Minimum declared Obsidian version raised to 1.16.0, the desktop version used during development.
- Visual stylesheet retained from 0.8.0; only its release header and licensing comments have changed.

## 0.8.0 — Development build
- Hide property-type icons in Bases table headers, preserving sorting and toolbar controls.

## 0.7.0 — Development build
- Hide Properties icons; improve tab alignment and right-align the new-tab control.
- Remove file tree indentation guides while preserving nesting.
- Replace ellipsis menu glyphs with a GNOME-style hamburger and adjust vault controls.

## 0.6.0 — Development build
- Add 23 checklist states in normal notes and callouts.
- Embed Adwaita symbolic icons for mapped controls and file types.
- Center breadcrumbs and inset the file tree.
- Remove backgrounds from ordinary property list values; accent tags.

## 0.5.0 — Development build
- Add file-type glyphs, wider tabs, refined toolbar boundaries and dark-mode property link contrast.
- Introduce hover-only link underlining, retaining keyboard focus visibility.

## 0.4.0 — Development build
- Refine split header bars, tab alignment, sidebar surfaces and Properties separators using desktop diagnostics.
- Distinguish reading and editing surfaces.

## 0.3.0 — Development build
- Improve desktop navigation, typography and preferences spacing.
- Add desktop styling fallbacks for missing `is-desktop` body class.

## 0.2.0 — Development build
- Introduce unified boxed-list Properties, removing split icon/name backgrounds.
- Improve tab, header and sidebar consistency.

## 0.1.0 — Development build
- Initial light and dark libadwaita-inspired theme, with local-only CSS.
