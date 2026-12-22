# Adwaita Notes — Development guide

This is the project's living maintainer reference. It records the design contract, the reasons behind non-obvious CSS, the regressions encountered during development, and the procedure for shipping a theme. Update it when a fix changes an intentional behavior or reveals a new Obsidian-specific constraint.

- Repository: <https://github.com/paolo-santucci/obsidian-adwaita-notes>
- Primary implementation: [`theme.css`](theme.css)
- User-facing documentation: [`README.md`](README.md)
- Contribution process: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Manual test matrix: [`docs/TESTING.md`](docs/TESTING.md)
- Release history: [`CHANGELOG.md`](CHANGELOG.md)

Initial guide assembled on 2026-12-04 from the development history and repository's `main` branch. The declared minimum Obsidian version is 1.16.0. Linux/GNOME is the primary design and test environment; iPhone screenshots informed the mobile fixes. Do not equate this evidence with comprehensive cross-platform certification.

## 1. Design principles

Adwaita Notes brings the visual language of GTK 4 and libadwaita to Obsidian. It is not a GTK port, a replacement for Obsidian's interaction model, or a formally certified GNOME application.

1. **Native-looking, not native at any cost.** Use restrained surfaces, neutral backgrounds, rounded controls, compact symbolic icons and clear visual hierarchy. Preserve the underlying application's semantics and behavior.
2. **Content first.** Keep chrome quiet; use the note as the focal point. Distinguish sidebars, document surfaces and overlays through subtle tonal changes and separators rather than heavy borders and gradients.
3. **Light and dark are equal.** Define paired semantic tokens, not a light palette with an inverted dark palette. Check text, subtle borders, unchecked boxes, selected items and focus indicators against their actual backgrounds.
4. **Respect the user's accent.** Obsidian's Appearance setting owns the accent. Use its contrast-aware text and button variables; use Adwaita blue only as a fallback. Semantic task statuses, syntax highlighting and warning/error/success colors are independent of this preference.
5. **Use native typography where available.** Prefer Adwaita Sans and Adwaita Mono, with Cantarell and appropriate system fallbacks. Do not distribute or remotely load fonts. Respect user font choices and zoom; don't assume an installed GNOME font.
6. **Keep the default appearance intentional.** Properties type icons and indentation guides are hidden, ordinary list values are unfilled, tags are accent-tinted, and links are underlined on hover or keyboard focus. Customization is opt-in.
7. **Preserve interaction and accessibility.** Keyboard navigation, focus rings, touch targets, text editing, drag-and-drop, scrolling, context menus and disabled states matter more than visual imitation. Do not use a pseudo-element as a replacement for an interactive control.
8. **One local-only stylesheet.** Desktop and mobile, both color schemes and optional Style Settings support are delivered together in `theme.css`. No runtime JavaScript, required community plugins, telemetry, external fonts or network-loaded images.

Design references: [GNOME HIG](https://developer.gnome.org/hig/), [libadwaita CSS variables](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/main/css-variables.html), [Obsidian theme guidelines](https://docs.obsidian.md/themes/guidelines).

## 2. CSS architecture and Obsidian-specific quirks

### 2.1 Tokens and cascade

The stylesheet has accumulated refinements from several development versions. Section comments and numbers are historical landmarks, not a guarantee of source order: the lint cleanup reordered comparable rules. Search by selectors and variable names rather than line numbers.

| Layer | Responsibility |
| --- | --- |
| `.theme-light`, `.theme-dark` | Adwaita palette, semantic colors, base palette, surface and shadow tokens |
| `--adw-*` | Internal design vocabulary, including window, view, sidebar, control, focus and property tokens |
| Obsidian public CSS variables | Map design tokens onto application controls and editor components |
| Scoped component rules | Correct markup-specific details not exposed through variables |
| Platform and accessibility rules | Desktop refinements, mobile insets, print, contrast and focus behavior |
| `@settings` and toggle classes | Optional user preferences with CSS fallback values |

Prefer documented Obsidian variables first, a narrow selector second, and `!important` only where there is a demonstrated cascade conflict. When adding a variable, resolve it on the correct ancestor: custom properties containing `var()` are resolved where they are computed, and inherited values may not see a token defined only on a descendant. Inspect the computed value on the actual component.

Accent integration uses `--adw-accent` from `--color-accent`, `--adw-accent-text` from `--text-accent`, and `--adw-accent-button` from `--interactive-accent`. Preserve Obsidian's native `--accent-h`, `--accent-s`, `--accent-l`, `--text-accent`, `--interactive-accent` and on-accent text behavior. Avoid reintroducing a fixed blue through a secondary property link, selection or tag rule. `color-mix()` derives tag tints and prompt selection backgrounds from the chosen accent and the relevant surface.

### 2.2 Desktop detection is not a positive class test

During development, a real desktop diagnostic reported only `theme-light` among the inspected platform classes. Depending on an `.is-desktop` body class would therefore have skipped desktop fixes. Use the existing negative mobile guards (`body:not(.is-mobile)` and, where needed, `html:not(.is-mobile)`) and test the actual class placement on current Obsidian. Do not infer platform from viewport width: a narrow desktop split is still desktop.

### 2.3 Reading View, Live Preview and Source mode

Reading View renders HTML under `.markdown-rendered`; Live Preview uses CodeMirror (`.markdown-source-view.mod-cm6`, `.cm-line` and upstream HyperMD classes). A selector working in one mode does not necessarily work in the other. Source mode should retain visible Markdown syntax.

Avoid changing editor line geometry indiscriminately. Padding, margins and line heights on CodeMirror lines can affect cursor placement, selection and scroll calculations. For task lists and links, inspect both modes and their nested elements. A callout is not necessarily the same DOM structure as an ordinary rendered list, especially in Live Preview.

### 2.4 Properties and Bases

Obsidian Properties contain real input fields, icon buttons, value wrappers and removable multi-select items. Styling all text inputs alike caused white icon backgrounds and gray name fields inside an otherwise unified property row. Exclude `.metadata-property`, `.multi-select-container` and `.bases-view` descendants from inappropriate generic input styling.

Treat `.metadata-properties` as a single boxed list. Keep row surfaces continuous, let long values wrap, and retain separators, focus and editing. The Properties sidebar (`.workspace-leaf-content[data-type="file-properties"]`) also uses metadata markup but needs its own context-sensitive checks.

Only `[data-property-key="tags"]` receives rounded accent pills. Ordinary lists, including wiki-links and plain text, stay visually unfilled; their remove controls remain usable. Do not apply a universal pill background or remove the interactive DOM.

Bases column headers have their own icon element, `.bases-table-header-icon`. The `--bases-table-header-icon-display` mapping and scoped fallback must share the same preference as `.metadata-property-icon`. Do not independently hide Bases toolbar icons, sort indicators, filters, date affordances or other controls as part of the property-icon preference. The separate toolbar visibility preference controls the whole header.

### 2.5 Alternative checklists

All 23 markers are a supported design contract. Match `data-task` case-sensitively: `[S]` and `[I]` are not the same as `[s]` and `[i]`. Check where the attribute actually lives:

- On `input.task-list-item-checkbox` itself.
- On a rendered `li.task-list-item`, with a direct checkbox or a checkbox inside a `label`.
- On a Live Preview line with `[class~="HyperMD-task-line"]`, including when the child checkbox has no `data-task` attribute.

`[class~="HyperMD-task-line"]` deliberately matches the upstream class token exactly. It is equivalent in matching and specificity to `.HyperMD-task-line` and avoids the project's kebab-case class naming lint failure. Never rename an Obsidian-owned class to satisfy the linter, and don't replace this with an inexact substring selector.

Alternative markers use semantic `--adw-task-color` and embedded `--adw-task-symbol` masks on checkbox pseudo-elements. The real input remains responsible for interaction. The default empty checkbox must remain visible and usable in both themes. Done and canceled tasks have muted, struck-through text; nested unfinished children must not become struck through just because their parent is done. Text decoration propagates through descendants, so test nested tasks rather than assuming a child `text-decoration: none` cancels the ancestor's decoration.

The theme does not implement a custom state-cycling engine. The underlying application or a task plugin owns state changes.

### 2.6 Icons and dialogs

Existing SVGs and native controls are styled or mapped to embedded symbolic artwork. File-tree icons are injected using `::before` on title content, guarded against existing `svg`, `img` or `.iconize-icon` descendants. File extension-specific selectors cover `data-path` on both file rows and wrappers. Preserve collapse arrows, extension badges, keyboard behavior and original button actions. Scope toolbar glyph replacements so unknown and plugin-provided icons are not inadvertently erased.

The hamburger in the note toolbar replaces the ellipsis visually; it must open the original menu. CSS cannot change the actual menu semantics or the operating system's native window decorations.

The Quick Switcher and Command Palette share `.prompt` markup. Their desktop-specific refinement belongs under `body:not(.is-mobile) .prompt`, not in a global search-input rule. Other suggestions, such as links, tags and Properties, should retain their own positioning and sizing.

## 3. Desktop and mobile differences

| Component | Desktop contract | Mobile contract |
| --- | --- | --- |
| Workspace | Libadwaita-inspired sidebars and split header bars | Preserve native drawers, safe areas, navigation and gestures |
| Tabs | Equal-width expanded normal tabs with centered labels; 88px minimum before overflow | Retain native tab navigation and controls |
| Breadcrumbs | Visually centered between balanced action groups; narrow-pane fallback | Keep native mobile layout |
| New-tab button | At the right, with the tab-list control; not floating in empty space | Do not transplant desktop positioning |
| File tree | 20px inline-start / 12px inline-end inset; nested indentation retained | 16px inline-start / 12px inline-end inset; root nesting offset reset; same symbolic file/folder icons |
| Indentation guides | Hidden by default in file tree and nested note lists | Same default and same preference; do not rely on desktop `.workspace` selectors alone |
| Properties and links | Shared design and preferences | Shared design; confirm labels, wrapping, touch and keyboard at phone widths |
| Quick Switcher / Command Palette | Inset search, rounded dialog, accent selection, keyboard shortcut footer | Preserve existing mobile prompt styling; desktop adjustments must not match mobile |

Obsidian's native mobile UI may consume CSS variables without exposing the same DOM as desktop. Prefer variables for shared styling. Inspect actual iOS and Android results rather than treating Chromium responsive emulation as equivalent to a native mobile app.

## 4. Style Settings compatibility contract

The optional [Style Settings plugin](https://github.com/mgmeyers/obsidian-style-settings) parses the `/* @settings ... */` YAML block inside `theme.css`. Its group ID is `adwaita-notes`. Stable IDs protect saved user preferences; don't casually rename them.

| Preference ID | Type | Default | Range / behavior |
| --- | --- | --- | --- |
| `adw-show-property-icons` | Class toggle | Off | Restore type icons in Properties and Bases |
| `adw-underline-links` | Class toggle | Off | Permanent link underlines; default is hover/focus |
| `adw-always-show-bases-toolbar` | Class toggle | Off | Keep Bases toolbar visible on desktop; touch devices always show it |
| `adw-no-wrap-file-tree` | Class toggle | Off | Disable automatic wrapping of file and folder names |
| `adw-no-wrap-properties` | Class toggle | Off | Disable automatic wrapping of multiline-capable property text |
| `adw-settings-property-width` | Number slider | 10em | 5–20em, step 0.5em |
| `adw-show-indentation-guides` | Class toggle | Off | Restore guides in file tree and nested lists, desktop and mobile |

Implementation: use `var(--adw-settings-property-width, 10em)` so the default experience requires no plugin. Toggle classes supply `--adw-property-icon-display`, `--adw-property-key-gap`, `--adw-property-key-inset`, `--adw-link-underline`, `--adw-guide-width` and `--adw-guide-color`. Guide variables must feed both `--nav-indentation-guide-*` and `--indentation-guide-*` (including active variants). Do not use Style Settings to redefine Obsidian's accent choice.

Whenever a preference changes, keep the YAML, stylesheet fallbacks, README, example notes and testing matrix consistent. Test plugin absent, plugin installed with reset defaults, customized values, and reset again. Verify the default does not drift.

## 5. Intentional overrides and known pitfalls

This register records why the more fragile rules exist. It is not permission to add broad overrides or to retain them forever. Replace an exception when a simpler public API works and its regression checks pass.

| Override / mechanism | Rationale and guardrail |
| --- | --- |
| Scoped metadata background and shadow resets | Component-local form-field and input-shadow variables plus normal declarations keep the icon/key/value surface continuous. Keep native checkbox/date affordances and visible focus; confirm the cascade in the real app. |
| Non-tag pill background resets and tag-specific tint overrides | Prevent ordinary lists from turning into gray chips; keep accent pills on tags only. Preserve remove buttons and link interaction. |
| Property and Bases icon `display` overrides | Ensure the hidden default wins against native display rules while the shared toggle can restore the icon and spacing. |
| Alternative checkbox `appearance`, background/border and `::after` overrides | Prevent native checked glyphs and alternative status glyphs from overlapping. Keep real input, accessible focus and click/tap target. |
| Forced-colors `CanvasText` glyph override | Keep symbolic task marks visible in high-contrast mode. Verify native unchecked boxes and focus as well. |
| `:not(:has(svg,img,.iconize-icon))` on file title content | Avoid adding a second icon when a plugin or Obsidian already provides one. Keep the scope local; test large file trees. |
| `:has()` on task lines and nested tasks | Support differing task markup and handle parent/child decoration behavior. Prefer a direct state attribute when available. |
| `:has()` on specific view headers and Reading View containers | Identify the layout that actually contains the intended structure. Do not use broad document-wide relational selectors. |
| Desktop tree border/shadow resets and nested padding overrides | Hide the visual guide without flattening the hierarchy. The hiding selector explicitly excludes `adw-show-indentation-guides`. |
| Flex and margin overrides for tab actions (absolute positioning removed in 1.0.7, §8.9) | Keep the plus and tab-list buttons accessible at the right edge despite tab-strip sizing. Retest overflow, pinning, stacked tabs and dragging. |
| Balanced three-column header grid with a narrow container fallback | Center breadcrumbs independently of unequal action counts; avoid clipping controls and long titles. |
| Desktop prompt clear-button geometry | Existing offsets/margins combined with a translate transform displaced the × icon. Use a relative input container, absolute button, `inset-block: 0`, `inset-inline-end: 6px`, 32px square size, `margin: auto 0`, and `transform: none`. The input reserves 42px on its right for the control. |

### 5.1 Recurring regression patterns

- **Style applied only to desktop:** mobile tree icons, padding and list guides initially remained unstyled because selectors or guide variables were desktop-only. Put genuinely shared behavior in a shared scope and keep only layout exceptions platform-specific.
- **Low-contrast unchecked boxes:** earlier screenshots show faint checkbox borders, particularly in dark mode. Treat visibility as a regression check; do not assume semantic icons compensate for invisible empty controls. No dedicated contrast fix is claimed here.
- **Prompt input flush to dialog edge:** a dedicated inset container fixes the visual separation. Do not apply that margin to every suggestion or search field.
- **Clear button shifted above center:** reset conflicting native margins/transforms; test the center of the actual glyph as well as the button hit box.
- **Wrong tab alignment or plus position:** inspect both the flex container and the child. A width variable alone may not fix alignment. Check few/many tabs, narrow panes, and zoom.
- **Property icons leave a hole:** hiding only the SVG leaves its wrapper and gap. Use the shared display, gap and inset preference and verify restoring the icons works.
- **Links remain underlined in some views:** variables alone may be overridden by `.cm-underline`, rendered anchors or metadata/Bases rules. Check internal, external, unresolved and property links, with hover, keyboard focus and the permanent-underline preference.
- **Screenshot mockup differs from Obsidian:** HTML fixtures are useful for deterministic tests, not for proving that the application's actual DOM matches the fixture. User screenshots and computed styles are the final visual evidence.

### 5.2 Lint is not a visual test

Use the official config (`.stylelintrc.json` extends `stylelint-config-obsidianmd`). The historical initial lint report had 239 errors and 50 warnings. An earlier corrected revision reached 0 errors and 51 warnings: 27 `declaration-no-important`, 12 relational-selector warnings and 12 browser-compatibility warnings. These are historical counts, not a guarantee for the current HEAD or future versions of the linter.

The mobile inset rule introduced three `no-descending-specificity` errors despite targeting a different platform. Moving the highly specific root-folder rule after the more general tree rules resolved those errors. Do not assume a linter reasons about mutually exclusive selectors. Review changes carefully: moving equal-specificity rules can change the winner; `:is()` and `:not()` take the maximum specificity of their arguments, and consolidating chained `:not()` can reduce specificity.

Other prior lint fixes include one declaration per line, short hexadecimal notation when equivalent, quoting font family names, keyword casing and whitespace. Never run a blanket class rename or regex replacement through embedded SVG data URIs. Keep the official configuration enabled. Avoid suppressions or attribute-selector tricks that change actual matching; the upstream HyperMD token case is the documented special case.

Browser-feature warnings for multicolumn/gap, text decoration and clip-path warrant checking on supported engines, not blindly deleting the associated rules. Warnings are non-blocking under the current community review policy, but new warnings should be explained and evaluated. Do not promise zero errors until the exact candidate has been linted.

### 5.3 Audit optimization branch (2026-12-04)

- Identical SVG URL payloads are shared through private `--adw-shared-svg-*` tokens defined on the themed body. The original property-specific aliases remain on their existing selectors. Only URL-safe punctuation and spaces are decoded in the quoted data URLs; the decoded artwork is unchanged. Keep attribution and the embedded-only asset contract. Regression: compare decoded SVG mappings before/after, then check file tree, task markers and mapped toolbar icons in both themes and on mobile.
- File-tree `.base` and `.canvas` rules combine the two equivalent `data-path` locations with `:is(.nav-file-title,.nav-file)`, preserving specificity and the existing plugin-icon guard. Regression: test both wrapper and title paths, nested folders, extension-specific icons, and existing plugin-provided icons. Keep the remaining relational guards until a real DOM test supports removing them.
- Properties and Bases type icons remain hidden by default. When the Style Settings preference is enabled, use Obsidian’s original SVGs, never the Adwaita replacement masks. The icon mapping excludes descendants of `.metadata-property-icon` and `.bases-table-header-icon` with a zero-specificity `:where()` guard, including when nested in a mapped UI region. Regression: toggle icons off/on/off, test note Properties, the Properties sidebar and Bases; check SVG paths remain visible and original controls still function. Generic application menu icons retain their existing styling.
- The second audit pass removes all 27 `!important` declarations. Component-local input/checkbox/pill tokens complement normal scoped rules; the tab margin reset no longer competes with an `auto` margin. The second audit pass originally retained 14px file-tree spacing; section 5.4 supersedes that decision with native Obsidian geometry after manual feedback. Regression: compare actual computed values against the old theme, particularly hover/focus/checked states, both themes, mobile, tab overflow and both Style Settings toggles. If core CSS defeats an override, fix the narrowest conflicting rule using the public tokens first. Removal is a candidate change, not proof of runtime equivalence.
- The 22 alternative task markers now share a factored `:is()` selector list for base, glyph, hover, focus and forced-colors rules. Each marker-specific symbol/color mapping and the ordinary empty checkbox are preserved. Forced colors use a `--adw-task-glyph-color` token on the same pseudo-element rather than `!important`. Regression: all 23 markers across all four markup paths, unknown markers, nested completed/open tasks, callouts, keyboard focus, checked/hover states, and Windows forced colors.
- File-tree glyph selection uses `--adw-tree-glyph` on the title content, leaving just one relational guard on the generated glyph. A local default prevents accidental inheritance. The superseded early placeholder glyph block is removed; the final Adwaita mappings remain unchanged. The header grid uses a layout token for its 540px container fallback instead of a second `:has()` selector. Regression: both tree data-path placements, collapsed/open folders, plugin icons, wide/narrow headers and nonstandard views.
- Print-only rules use the backwards-compatible `page-break-inside: avoid` alias, and the header uses `gap: 0 8px` instead of `column-gap`. Both preserve their intended behavior; verify PDF export and grid spacing. See [MDN page-break-inside](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/page-break-inside).
- Remaining relational selectors (five): file-title plugin-icon guard, nested task decoration guard, task-line input-state fallback, Markdown Reading View parent, header title-container guard. Each depends on a child/descendant condition not safely replaceable by an unverified parent class. Retain the narrow scopes and test the corresponding regression cases; benchmark large vaults before claiming a performance improvement.
- Remaining browser-category warnings (nine): eight text-decoration longhands and one `clip-path: none`. The exact [line](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-decoration-line), [style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-decoration-style), [color](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-decoration-color) and [clip-path](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path) properties are supported in modern Chromium. Retain longhands to avoid resetting unrelated decoration properties and preserve unresolved links, hover/focus and Style Settings. Retain the clip-path reset to avoid clipping replacement task symbols. These are broad feature-family warnings, not evidence that these exact declarations fail. Verify on the actual supported desktop/mobile engines. Do not suppress the scanner or use syntax tricks to hide warnings.
- The official scanner CI for CSS commit `d61df66` reported 0 errors and 14 warnings (5 relational, 9 compatibility); the original report contained 51 CSS warnings plus a release-size warning. The current CSS is approximately 163 KiB versus 240 KiB originally. The directory release-size threshold is unverified; run a branch preview scan before release. The final candidate requires real-app visual checks.
- Version metadata is synchronized to the existing manifest version (1.0.3), without inventing historical compatibility entries for 1.0.1 or 1.0.2. Use the existing version-bump script for the next release.

### 5.4 Indentation guide alignment (2026-12-05)

Manual feedback on the optimization branch: guides looked slightly misaligned in the file explorer and checkbox lists, while unordered/ordered list guides and the rest of the theme looked correct. The exact visual offset and task editor mode were not supplied, so the following is a targeted candidate, not a confirmed visual fix.

- File tree: fixed guide offsets (8px, -2px) did not solve alignment. Restoring core child margins, padding, borders and removing custom root/container/row geometry reduced conflicting overrides but did not solve the left shift after collapse/re-expand or restart. The user's Obsidian 1.16.0 DevTools measurements identify the cause: `--nav-item-padding` is a shorthand read by core tree layout, which writes explicit inline `padding-inline-start` on each row. Default is `4px 8px 4px 24px`; Adwaita had `7px 10px` on the desktop body and `7px 8px` in the explorer. Immediately after switching themes, old inline padding values 24/41/58px at nesting depths 0/1/2 were retained; after rebuild they became 10/27/42px (folder/file). The guide x positions stayed 24/40.8px, row x positions 12/11.8/11.6px, and inline margins 0/-17/-34px. Thus the 14px folder and 16px file shifts are caused by row padding, not guide positions. Use four-value padding shorthands with the native 24px leading inset on BOTH the desktop body (`7px 10px 7px 24px`) and explorer (`7px var(--size-4-2) 7px 24px`); the distinct previous horizontal end values may explain the distinct folder/file bases, but the exact internal code path is not verified. Retain the native tree layout, existing 7px vertical density, fixed desktop guide border width and guide color toggle. Desktop navigation outside the file explorer also receives the explicit leading inset; check other core navigation trees. Mobile rules were initially unchanged; the subsequent iOS regression is addressed below. Regression: compare row/expander/content and guide positions after theme switch, collapse/re-expand, scrolling, restart and guide toggle off/on/off; verify both root/nested folders and files retain 24px base start padding plus the app's depth compensation. Check selection hit targets, overflow, RTL if supported, icons, outline/bookmarks and other tree views. Expected geometry derived from measured baseline, pending real-app validation. No new important declarations or relational selectors.
- Reading View tasks: the standard checkbox uses a negative start margin of 1.5 checkbox widths in observed Obsidian markup; with the theme's 18px checkbox, the marker center is one checkbox width before the text origin. Use `--adw-task-checkbox-size` as the shared size and scope the `--indentation-guide-reading-indent` override to the direct nested list's `::before` under a task item, only when the theme guide toggle is enabled. This avoids inherited offsets changing ordinary bullet/numbered sublists. Keep the app's native guide rendering, visibility and active-state behavior. Verify the computed checkbox margin in the supported Obsidian version. The user confirmed the checklist correction in the follow-up screenshot; leave this rule unchanged. Live Preview/Source mode guide positions are intentionally unchanged: their indent spans represent ancestor levels and need separate DOM evidence before shifting them.
- Regression: check guide center against folder expanders and task checkbox centers at three nesting levels, with the toggle off/on/off, both themes, mobile and desktop. Include ordinary/alternative task states, mixed bullet/number/task nesting in both directions, Reading View and Live Preview, and callouts. Check that guide visibility, row hit targets, indentation, wrapping and ordinary list alignment do not regress. No `!important` or `:has()` added.

References: [Obsidian Navigation variables](https://github.com/obsidianmd/obsidian-developer-docs/blob/main/en/Reference/CSS%20variables/Components/Navigation.md) and [Indentation guides variables](https://github.com/obsidianmd/obsidian-developer-docs/blob/main/en/Reference/CSS%20variables/Components/Indentation%20guides.md).

### 5.4.1 Mobile tree rebuild regression (2026-12-05)

- During the 1.0.4 release-candidate smoke test, the maintainer reported the same persistent left shift after collapsing the file tree on iOS. The screenshot shows the child guide remaining in place while expanders/rows are too far left. The mobile `--nav-item-padding: 10px 8px` still omitted the explicit leading inset that resolved the desktop issue. Replace it with `10px 8px 10px 24px` on `body.is-mobile`, preserving vertical and trailing padding, drawer spacing, guide tokens and native inline row calculations. Use the documented navigation token rather than overriding the generated inline styles. The 24px start value follows the verified desktop solution; mobile's exact native computed value has not been measured. Treat this as a targeted candidate until confirmed on device. No desktop CSS, Properties, task lists, guide geometry or icon mappings changed.
- Regression: on iOS and Android, open nested folders, switch from Default to Adwaita, collapse/re-expand the same folder, close/reopen the drawer and restart the app. Compare expander/guide alignment and row positions across these states with guides enabled and disabled; verify other mobile navigation views, clipping and touch targets. If the shift persists, capture mobile computed row padding and guide coordinates before changing offsets. Keep the release blocked until smoke testing confirms the candidate.

### 5.5 Release candidate 1.0.4 (2026-12-05)

- Maintainer confirmed the corrected desktop file explorer is finally aligned after the measured 24px leading-inset fix (`cb9e2a7`). Earlier manual feedback confirmed Reading View checklist guides and ordinary list alignment; the rest of the theme was reported OK before the final tree iterations. Record this as Linux/GNOME Obsidian 1.16.0 light-mode feedback, not full cross-platform certification.
- Prepare version 1.0.4 using the transformations in `scripts/version-bump.mjs`: manifest, compatibility map, package and lock metadata, and CSS header agree. Preserve the existing 1.16.0 minimum and 512 × 288 PNG preview. No style changes in this version bump.
- On 2026-12-05, following the mobile correction (`0aec1bf`), the maintainer explicitly confirmed all four final visual checks (dark-mode tree/guides, dark-mode Properties/Bases/checkboxes, mobile drawer/guides, and mobile Properties/search dialogs) and authorized merge and release preparation. This is maintainer smoke-test confirmation, not exhaustive cross-platform certification. Date the changelog and verify CI on the exact candidate; tag the merged commit with `1.0.4` (no `v` prefix), then verify the draft release directly contains `manifest.json` and `theme.css` before publication. Community Directory preview audit remains pending.

## 6. Development workflow and regression tests

### 6.1 Local setup

Use a disposable vault, not personal data. Node.js 24 is the CI version; `package.json` declares Node >=22. The theme itself has no compilation step.

```sh
npm ci                     # if a committed lockfile exists
npm run validate
npm run lint
```

If setting up dependencies for the first time, use `npm install` and commit the resulting lockfile. To apply supported formatting corrections:

```sh
npm run lint -- --fix
# Review the diff, then run both checks again.
git diff -- theme.css
npm run validate
npm run lint
```

For structured findings (a nonzero exit is meaningful):

```sh
npm run --silent lint -- --formatter json > lint-report.json 2>&1
```

Do not commit temporary reports, CSS backups or private screenshots. Copy `theme.css` and `manifest.json` to `.obsidian/themes/Adwaita Notes/` in the test vault, select the theme, and reload or reselect it after editing. Copy the contents of `examples/` into the vault, including the checklist test and demo workspace.

### 6.2 Required manual regression matrix

Repeat relevant rows in both Light and Dark. For release candidates, use defaults first, then test customized settings and plugins. Use this checklist with the existing [`docs/TESTING.md`](docs/TESTING.md).

| ID | Test | Expected outcome |
| --- | --- | --- |
| R01 | Open notes with both sidebars, resize panes, zoom and change window frame setting | Surfaces continuous, separators subtle, no clipping; OS decorations unchanged by CSS |
| R02 | Open one, several and many tabs; pin, close, reorder, drag and overflow tabs | Normal tabs share available width and text-only labels are centered; pinned/stacked tabs remain native; plus and list controls reachable; no overlap or broken drag |
| R18 | Keep one tab per group, open/close a second, split, drop a file on the strip, stack, use mobile | Single desktop tab hidden and strip geometry unchanged; two or more, stacked and mobile tabs stay visible |
| R03 | Open deeply nested note paths and narrow splits | Breadcrumb/title centered when room allows; long text truncates without hiding actions |
| R04 | Expand/collapse folders; navigate Markdown, `.base`, `.canvas` and other attachments | Correct symbolic icons, stable alignment, inset tree, wrapping and opt-out, no duplicated plugin icons |
| R05 | Toggle indentation guides on/off with nested files, unordered/ordered lists and task lists | Lines disappear/return; nesting, expanders and active guide behavior remain correct |
| R06 | Create/edit Properties: text, number, date, checkbox, link, tags, aliases and multiline lists | Unified row, visible focus, correct editor and remove behavior; long multiline-capable text wraps by default, independent opt-out, no unwanted pills |
| R07 | Toggle property icons and open a Bases table; sort, filter, resize and edit columns | Header/property type icons both respect toggle; toolbar reveals on hover/focus, stays visible on touch or with the always-show toggle; sorting and other controls unaffected |
| R08 | Test internal, external, unresolved, property and Bases links | Accent readable; no underline at rest by default, underline on hover/focus; permanent toggle works |
| R09 | Render all 23 task markers inside and outside callouts in Reading View and Live Preview | Correct glyphs and colors, empty box visible, no double icon, semantic states distinguishable |
| R10 | Nest unchecked children below done/canceled parents; click/tap and edit checkboxes | Open children not crossed out; native interactions and focus work; Source mode syntax unchanged |
| R11 | Open Quick Switcher and Command Palette; search, clear, select, scroll, use keyboard and shortcuts | Desktop inset field, centered clear button, readable selection, functional keys; no mobile layout regression |
| R12 | Change accent to blue, a warm color and a green/purple; change scheme while open | Links, tags, buttons, focus, selection and normal checkbox colors follow accent; semantic task colors stay distinct |
| R13 | Remove/disable Style Settings, enable it, use min/max sliders and reset all settings | Default stable without plugin; controls update intended components only; reset restores defaults |
| R14 | Open Preferences, menus, tooltips, search, outline, backlinks and vault controls | No missing icons, clipped rows, inaccessible controls or broken popup positions |
| R15 | Open Canvas, graph, PDF, embeds, tables and long notes | No leaked component styles, unusable content, scroll/cursor jumps or obvious performance regressions |
| R16 | Keyboard-only navigation, increased text/UI size, forced colors/contrast if available, reduced motion and print/PDF export | Focus visible; text and controls legible; no new animation requirement; document export readable |
| R17 | On phone, open/close drawers, scroll tree, tap files, rotate device, show keyboard | Icons and padding correct; native touch targets, safe areas and keyboard/drawer interactions preserved |

Complete checklist fixture (copy into a note, then repeat within `> [!NOTE]` using a `>` prefix per line):

```markdown
- [ ] To-do
- [/] Incomplete
- [x] Done
- [-] Canceled
- [>] Forwarded
- [<] Scheduling
- [?] Question
- [!] Important
- [*] Star
- ["] Quote
- [l] Location
- [b] Bookmark
- [i] Information
- [S] Savings
- [I] Idea
- [p] Pros
- [c] Cons
- [f] Fire
- [k] Key
- [w] Win
- [u] Up
- [d] Down
- [n] Note
```

### 6.3 Platform coverage and evidence

- Linux/GNOME: primary design target; repeat on the declared minimum and latest stable Obsidian, in both modes.
- Windows and macOS: verify native window decorations, system font fallbacks, tabs and shortcuts; coverage is not yet established comprehensively.
- iOS/iPadOS and Android: test real app rendering and native drawers; historical iPhone screenshots found the missing icons/insets/guides. Android and tablet coverage must be recorded when performed.
- Plugin compatibility: clean vault first, then Style Settings, Bases and common file-icon/task plugins; no promise of universal plugin compatibility.

For every run record commit SHA, theme version, Obsidian app and installer versions (where available), OS/device, zoom/scale, color mode, accent, settings, view mode and plugin list. Record each test as PASS, FAIL, or NOT RUN, with screenshots or a minimal reproduction. A historical fix does not constitute a current release pass.

### 6.4 Diagnostic and automated checks

Use the developer tools inspector on desktop. Compare actual selector matches, computed styles, dimensions, applied rules and overridden declarations. Check both the element and `::before`/`::after` where appropriate. This read-only console example avoids note text and paths:

```js
(() => {
  const selectors = [
    '.nav-files-container', '.metadata-property-key', '.metadata-property-icon',
    '.bases-table-header-icon', '.workspace-tab-header.is-active',
    '.view-header', '.prompt-input-container', '.search-input-clear-button'
  ];
  return selectors.map(selector => {
    const el = document.querySelector(selector);
    if (!el) return { selector, present: false };
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { selector, present: true, width: r.width, height: r.height,
      display: cs.display, padding: cs.padding, background: cs.backgroundColor };
  });
})();
```

Open the relevant view or dialog first; absent matches do not establish that a selector is invalid. Review code before executing it in DevTools. Never collect vault content, account information or full DOM dumps for public bug reports.

Past development used CSS parsing and representative Chromium/Playwright DOM fixtures to verify toggle behavior, accent changes, icons, guide widths and clear-button centering. These were supplemental checks, not a committed end-to-end Obsidian test suite. Recommended future automation: use fixed fixture markup, assert default/on/reset computed styles, compare desktop/mobile scoping, and capture before/after screenshots. Keep fixtures aligned with observed app DOM. Real Obsidian tests remain the release gate for visual and interaction behavior.

## 7. Release and submission procedures

### 7.1 Release preflight

The repository currently has `scripts/validate.mjs`, `scripts/version-bump.mjs`, `.github/workflows/ci.yml` and `.github/workflows/release.yml`. The CI workflow checks metadata and runs Obsidian's scanner; the tag-triggered release workflow runs release validation and invokes `obsidianmd/obsidian-workflows@v1` in release mode. Verify the actual run and generated assets rather than assuming the workflow succeeded.

Before creating a release, ensure these agree:

- `manifest.json`: stable `x.y.z` version and a tested `minAppVersion`; no plugin `id`.
- `versions.json`: entry for this exact version mapping to its minimum app version.
- `package.json` and `package-lock.json`: synchronized version metadata.
- `theme.css`: matching `Adwaita Notes x.y.z |` header and preserved MIT / third-party icon notices.
- `CHANGELOG.md`: dated release entry, not an unreleased placeholder.
- `README.md`: accurate features, compatibility claims, instructions and screenshot references.
- `screenshots/preview.png`: actual PNG, exactly 512 × 288 pixels for this repository's release validator (the directory recommends these dimensions). Use fictitious content and genuine screenshots; don't advertise a generated mockup as actual rendering.
- All required files, including the preview, exist in the exact commit that will be tagged; the working tree is clean.

For a new version, use the existing bump script **only after reconciling the current metadata**:

```sh
# Example only: choose a new, unused version higher than the current release.
npm run version:bump -- 1.0.4
# Optional second argument sets the minimum Obsidian version, if justified by testing.
npm run validate
npm run lint
npm run validate -- --release
```

The script updates manifest, compatibility mapping, package/lock metadata and the CSS header, and expects the old manifest version to already match the header. Update the changelog and screenshots before the release validation. Do not lower the minimum supported app version without evidence.

### 7.2 Tag and publish

Commit the reviewed version, documentation and screenshots. Run CI and inspect the results before tagging. These commands illustrate a new release, not a request to recreate an existing tag:

```sh
VERSION=$(node -p "require('./manifest.json').version")
git status --short          # must be empty
# Ensure this commit is on the default branch and pushed before tagging.
git push origin main
git show HEAD:screenshots/preview.png >/dev/null
# Check that the version tag does not already exist locally or remotely.
git tag --list "$VERSION"
git ls-remote --tags origin "refs/tags/$VERSION"
# Only proceed if the version is unused and CI/validation succeeded.
git tag -a "$VERSION" -m "Adwaita Notes $VERSION"
git push origin "$VERSION"
```

The tag is the bare version (e.g. `1.0.4`, not `v1.0.4`). Check the tag-triggered Actions run. Inspect the draft GitHub Release and attach the exact two install files if the workflow did not do so:

- `manifest.json`
- `theme.css`

These must appear as **direct release assets**, not merely files in the GitHub source tree, nor inside a ZIP. The automatically generated Source code archives are not install assets. Publish the release; a draft is not a public release. The screenshot belongs in the committed repository, not just as a release attachment.

### 7.3 Verify the actual released files

With GitHub CLI (`gh`) installed and authenticated, use these checks to distinguish branch, tag and asset problems. Run from the repository root and set `VERSION` as above:

```sh
git fetch origin --tags
git show "$VERSION:manifest.json"
git show "$VERSION:screenshots/preview.png" >/dev/null
gh release view "$VERSION" --json tagName,isDraft,isPrerelease,assets,url
```

For releases using the minification build, verify the downloaded CSS against a clean, reproducible build of the tagged source (the manifest must still match the tag byte for byte). For older releases without the build script, compare CSS directly against the tag.

```sh
TMP=$(mktemp -d)
gh release download "$VERSION" --pattern manifest.json --pattern theme.css --dir "$TMP"
git show "$VERSION:manifest.json" | cmp - "$TMP/manifest.json"
git worktree add --detach "$TMP/source" "$VERSION"
if [ -f "$TMP/source/scripts/build-theme.mjs" ]; then
  (cd "$TMP/source" && npm ci && npm run build)
  cmp "$TMP/source/dist/theme.css" "$TMP/theme.css"
else
  git show "$VERSION:theme.css" | cmp - "$TMP/theme.css"
fi
git worktree remove --force "$TMP/source"
# Investigate any nonzero cmp result before publishing/submitting.
rm -rf -- "$TMP"
```

The manifest at the default branch HEAD must identify the intended published release. The release tag, assets and screenshot revision must agree. Check the release from a public/logged-out view as well. Do not force-move an existing public tag to conceal a mistake: publish a corrected, incremented version instead.

### 7.4 Initial submission and follow-up releases

Sign in at <https://community.obsidian.md/>, connect GitHub, and add a theme using the public repository URL. Select the appropriate owner, both Light and Dark modes, and the repository-relative screenshot path `screenshots/preview.png`. Review the developer policies and submit. The directory uses the manifest at default-branch HEAD to identify the release.

Inspect automated review results. Errors block installability; warnings should be assessed but need not block publication. Fix errors in source, validate, and publish a new incremented release. Use **Request review** in the entry menu when an immediate recheck is needed; the directory also supports preview scans of a branch/tag/commit. Once listed, subsequent releases do not need a new initial submission. Consult the current documentation before each release because the portal and review requirements can evolve.

### 7.5 Lessons from the first submission rejection

| Reported failure | Likely cause and resolution |
| --- | --- |
| Missing `manifest.json` / `theme.css` | Files committed to the repository are not sufficient. Check the public release matching the manifest, attach both individual files from the tagged revision, and publish. |
| `screenshots/preview.png` not found at this revision | Check exact casing and path; commit the real PNG before tagging; check both the default branch and tagged tree. A screenshot added later to `main` cannot repair a previous tag's contents. |
| Manifest/release version mismatch | Synchronize package, CSS header, compatibility mapping and manifest before using the bump script. Publish a new unused tag rather than rewriting a public release. |
| CI/metadata check fails before release assets are built | Inspect `npm run validate -- --release` and Actions logs, correct metadata, lockfile, preview dimensions or changelog as appropriate. Do not assume a draft or an existing tag is proof of success. |

### 7.6 Initial guide audit: outstanding release consistency issue

On 2026-12-04, repository reads returned `manifest.json` version **1.0.3**, but `package.json`, the CSS version header and `versions.json` were still at **1.0.0** (the latter only mapped 1.0.0 to 1.16.0). The validator requires these to agree, so reconcile them with the intended published version before the next release or version bump. The changelog also lacked entries for the later versions. The screenshot listing contained `screenshots/preview.png`; its dimensions and presence at a particular tag were not verified in this audit. Release metadata listed published releases 1.0.0 through 1.0.3 with both asset names, plus a draft 1.0.0; asset bytes and directory acceptance were not verified. These are observations, not proof of a repaired submission. Update or remove this dated note after the maintainer verifies the corrections. This documentation change does not itself require changing the theme version or republishing an existing release.

## 8. Maintenance rules

When modifying the theme, record the affected component, upstream markup/variable, why the change is necessary, platform scope, settings interaction and relevant regression IDs. Prefer small commits that separate visual changes from formatting or refactors. Keep screenshots truthful and review documentation changes alongside CSS changes. If an intentional default changes, update this guide, README and the test matrix together.

Retain all licensing notices. Original project code and documentation are MIT; embedded Adwaita symbolic SVGs retain their separate terms as documented in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md), [`ICON-LICENSE.txt`](ICON-LICENSE.txt) and the CSS header. Do not assume replacing or recoloring an icon removes its attribution obligations.

### References

- [Obsidian theme guidelines](https://docs.obsidian.md/themes/guidelines) and [CSS styling reference](https://docs.obsidian.md/Reference/CSS%20variables/About%20styling)
- [Obsidian theme self-critique checklist](https://docs.obsidian.md/oo/theme)
- [Official theme submission guide](https://docs.obsidian.md/Themes/App%20themes/Submit%20your%20theme)
- [Community directory setup and submission](https://docs.obsidian.md/community-directory/set-up-and-claim)
- [Manage entries and review failures](https://docs.obsidian.md/community-directory/manage-entry)
- [Developer policies](https://docs.obsidian.md/community-directory/developer-policies)
- [Obsidian workflows](https://github.com/obsidianmd/obsidian-workflows)
- [Style Settings](https://github.com/mgmeyers/obsidian-style-settings)
- [Adwaita icon theme](https://gitlab.gnome.org/GNOME/adwaita-icon-theme)

### 8.1 Follow-up to the 1.0.4 community review (2026-12-06)

- Release asset size: 167,091 bytes before this pass. Factor the identical `li.task-list-item` state selector shared by the direct-input and label-wrapped-input cases into an inner `:is()`. Both branches match the same DOM paths, and the maximum specificity of the containing selector is unchanged. Use single-quoted CSS URLs for SVG payloads whose encoded double quotes can be represented literally without changing the decoded XML; retain percent encoding for other characters and leave the existing apostrophe-containing payload untouched. Preserve all artwork and licensing notices. The in-memory transformation checked decoded SVG equality and retained the same number of SVG URLs. Source character count: 167049 → 162642 (reduction 4407); the portal size threshold and candidate review result are not verified.
- The eight decoration longhands and `clip-path: none` remain intentional compatibility exceptions, not suppressed lint results. Shorthand would reset decoration style/color/thickness and deleting the clipping reset could crop symbolic masks. Five narrow relational selectors remain because no equivalent verified parent state class is available. See the preceding maintenance notes. Do not remove these solely to silence advisory warnings.
- Regression checks: R08 (resolved/unresolved links, hover/focus and permanent underline), R09/R10/R16 (all task states including label-wrapped input, nesting, forced colors and keyboard interaction), R03/R04/R15/R17 (header layout, plugin icons, reading surface, large trees and mobile). Verify all embedded masks render identically and run `npm run lint` and `npm run validate` before a new release. These runtime and CI checks have not been performed as part of this source transformation.
- Keep the published 1.0.4 tag and assets intact. Review the branch and publish a new incremented release only after validation.

### 8.2 Release-only CSS minification

The readable root `theme.css` is the canonical source. Run `npm ci` and `npm run build` to generate `dist/theme.css` and print exact UTF-8 byte counts. The build uses the existing locked PostCSS 8.5.34 parser rather than introducing an optimizer with unverified dependencies. It removes ordinary standalone comments and redundant structural whitespace without rewriting declaration values, custom properties, SVG URLs, or rule order. Since 1.0.7 it also compacts selector whitespace and attribute quotes (see §8.9). Preserve the complete licensing, version and Style Settings comments. A parsed-AST comparison, a sensitive-syntax fixture and an idempotence assertion fail the build if its invariants do not hold. CI builds the artifact but continues to lint the readable source. The official Obsidian release action uses its explicit build input to run `npm run build:release`, replacing root CSS only in its disposable checkout before artifact preflight, scanner lint, attestation and draft release creation. The published asset therefore differs from the tagged source in formatting; reproduce from the tag as described in §7.3. Never commit generated CSS over the readable source. The scanner size threshold is not assumed, and existing compatibility warnings are not suppressed. Regression: R08–R10, R13 (Style Settings metadata and toggles), R16 (forced colors/print), R04/R14 (embedded glyphs). Compare the built stylesheet in both modes and on mobile before release. CI and portal review are required to confirm actual savings and compatibility.

### 8.3 Publishing 1.0.5

The maintainer approved merging PR #2 after testing the CI artifact and requested publication. The release workflow has a one-version preparation job for the main-branch manifest update to 1.0.5: validate, build, create an unused annotated tag and dispatch the normal release workflow against that tag. The tag-triggered job continues to use the official Obsidian action for scanner validation, artifact attestation and draft creation. Only a dispatch with explicit publish input verifies downloaded assets byte-for-byte against the built files and publishes the draft. Ordinary tag pushes remain draft-only. The main-branch preparation guard is specific to 1.0.5 and should be removed in a future maintenance change. Existing tags are never overwritten. Regression scope and compatibility exceptions remain as described above.

### 8.4 Follow-up to the 1.0.5 scanner review (2026-12-06)

The size warning is deliberately deferred; keep the existing release minifier and artwork unchanged. The following candidate removes the fourteen reported CSS findings without scanner suppression. These are behavior changes, not guaranteed visual equivalents; verify the downloadable CI artifact before publication.

| Area | Replacement and rationale | Regression checks / known limitations |
| --- | --- | --- |
| Link decoration | Use one standard text-decoration shorthand per link target with a local dashed-style token and currentColor; hover and keyboard focus set the existing underline-state token on the link wrapper, inherited by CM6 nested underline spans. Remove redundant hover declarations; retain offset and permanent underline setting. This intentionally resets thickness to auto. | R08/R13/R16: resolved/unresolved internal and external links, metadata/Bases and CM6 nested underline, keyboard focus, permanent toggle, explicit Markdown formatting and print. |
| Task glyph clipping | Render the same mask on the input's before pseudo-element and hide the native after checkmark for alternative statuses only. Forced-colors styling follows the new pseudo-element. | R09/R10/R16: all 23 states, ordinary checkbox, hover/focus, touch and forced colors. Check for missing glyphs on desktop and mobile. |
| File tree | Iconize's createIconNode inserts its icon before the title (src/lib/util/dom.ts); use a forward sibling selector to suppress the theme glyph when an earlier icon is present. Add a default-off Style Settings opt-out for plugins that instead inject icons inside titles. | R04/R13/R17: normal files/folders, plugin icons, expanded folders, extension icons, mobile; nested icon plugins require the manual toggle. |
| Nested tasks | Never strike an entire completed Reading View li: tight lists have unwrapped text. Use semantic glyph and muted color; strike direct wrapped paragraphs in loose lists, and reset nested list color. CM6 uses explicit data-task on the line. | R09/R10: tight-list completed text is now muted rather than struck; CM6 input-only markup retains the glyph but may not strike text. Verify mixed lists, nesting, cancel/done and active editing. |
| Reading surface | Existing markdown-reading-view and markdown-preview-view rules supply the reading surface directly. Remove parent relational rule; keep view-content editor background. | R01/R15: empty/short/long notes, embeds, scrollbars, reading/editor transitions; inspect exposed parent edges for color mismatch. |
| Breadcrumb grid | Apply balanced layout only to desktop Markdown leaf headers using the direct data-type selector. Other leaf types keep native layout rather than assuming a title container. Retain 540px fallback. | R03/R15/R17: narrow/wide Markdown headers, action groups and title truncation, Canvas/Bases/PDF/native/plugin views. |

Scanner result and runtime checks are tracked separately; no visual verification is implied by removal of the offending syntax. Do not publish until the maintainer tests the candidate.

### 8.5 Nautilus-style tabs and contextual Bases toolbar

- Desktop normal tabs: use equal flex growth with an 88px minimum and no maximum on direct, unpinned tab children of the existing non-stacked root strip. Preserve the native scrolling container, tab order, actions, pinned tabs and stacked mode. Inner title uses a three-track grid with equal 24px side tracks and an ellipsized centered title; the leading track remains empty when document icons are hidden. Remove the tab-width slider and its variable references so old saved values cannot override the layout. Design reference: [GNOME tabs](https://developer.gnome.org/hig/patterns/nav/tabs.html) and [libadwaita expand-tabs](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1.10/property.TabBar.expand-tabs.html); see also [Obsidian tab variables](https://docs.obsidian.md/Reference/CSS%20variables/Components/Tabs). R02/R13/R17: one/two/many tabs, long titles, icons, pinning, closing, dragging, overflow, narrow split, zoom, stacked mode, mobile and old Style Settings values.
- Bases: the existing .bases-header is shared by layouts. On desktop fine-pointer devices hide it visually with opacity, reveal on hover or focus-within of its embed or standalone Bases leaf, and leave its space in flow so table positions do not jump. No display/visibility/pointer-event override: keyboard focus must reveal the controls and native menus must remain operable. Touch/mobile and the default-off adw-always-show-bases-toolbar preference bypass hiding. No animation; no relational selectors. Applies to shared Bases headers, including non-table views, because a stable table-only ancestor is not verified. R07/R13/R15/R16/R17: two independent embedded Bases in Reading/Live Preview, standalone Base, pointer entering/leaving the header/table, keyboard Tab and menu interaction, sort/group/filter/search/new row, view selection, always-show toggle, touch and mixed input. Verify the header's reserved space is acceptable and that menus remain usable. Runtime geometry is pending maintainer testing.

- Follow-up to the maintainer's Obsidian 1.16.0 screenshots: equal-growth tabs still occupied only part of the header; DevTools shows the core `.workspace-tab-header-spacer` sibling after the new-tab control. The previous inner-strip flex basis of auto did not prevent that sibling from taking free space. Set the inner strip to flex: 1 1 0 with width: 0/min-width: 0/max-width: none and neutralize the spacer's flex growth and minimum width only in desktop non-stacked root headers. Retain the reserved 78px action area, existing tab minimum width, native scroll container, and centered label grid. This is a candidate correction based on the observed DOM, not a measured computed-style diagnosis. R02/R03/R17: verify full strip width with one/few/many tabs, sidebars and docked DevTools, narrow splits, zoom, drag/reorder/overflow, pinned tabs, plus/list controls, window dragging, and unchanged stacked/mobile layout. Bases rules untouched.

### 8.6 Text-only tabs and GNOME column-view tables

- Maintainer screenshot confirms that the spacer correction fills the available tab strip. Hide the direct document icon in normal, unpinned desktop root tabs only; keep the equal empty leading track to balance the close-button track. Do not remove the close affordance or hide pinned-tab identifiers, sidebar icons, or mobile/stacked tab navigation. R02/R17: normal note and non-note tabs, title centering, truncation, pin/unpin, close, overflow, dragging and mobile.
- Follow [GNOME List & Column Views](https://developer.gnome.org/hig/patterns/containers/list-column-views.html): regular rows, clear headings, native sort indicators. Apply the documented [Obsidian Bases table variables](https://docs.obsidian.md/Reference/CSS+variables/Editor/Bases) within .bases-view: subtle horizontal rules, no vertical grid, a 10px rounded container, neutral header with semibold text, hover feedback and 6px active-cell radius. Keep the native row height, virtualization, column sizing, active-cell background/shadow, sort direction and selection semantics. The outer border and corner radius are theme design choices, not HIG mandates. The existing contextual toolbar and type-icon preference are unchanged. Static rendered Markdown tables get corresponding neutral header and horizontal rules, preserving authored alignment and leaving Live Preview editing geometry alone. Forced-colors uses CanvasText borders. R07/R15/R16/R17: embedded and standalone Bases, sort/filter/group, row height settings, resize, keyboard selection and cell editing, checkbox and links, wide horizontal scrolling, dark/light, contrast/print, mobile and static Markdown tables. Visual testing required; no runtime behavior is inferred from CI.

- Follow-up to the maintainer screenshot: tinted header cells terminate at the last defined column, leaving a conspicuous blank area in short tables. Obsidian confirms the shorter header is intentional ([forum discussion](https://forum.obsidian.md/t/table-header-display-error-in-base-plugin/107046)). Set the documented `--bases-table-header-background` token to transparent instead of forcing header width or adding dummy columns. Keep semibold text, hover feedback, horizontal separators and the existing native resize/selection geometry. R07/R15/R16: compare tables narrower and wider than the viewport, sorted and unsorted headers, column resizing, light/dark modes, selection and horizontal scrolling. Static Markdown tables retain their full-width neutral header; normal tab icon hiding is visually confirmed by the screenshot.

- Maintainer follow-up: remove the enclosing table frame and match normal Markdown tables to Bases. Set documented Bases embed/container border-width tokens to zero on the embed, standalone leaf and view; leave row-border tokens intact so native row separators remain. Use transparent semibold Markdown headers in Reading View and Live Preview, with horizontal cell separators only, no top/side/bottom perimeter on HTML tables, and no last-row bottom border. Retain the native Bases row geometry and Markdown editing/selection/resize handles; no change to cell widths or padding. Forced-colors keeps visible internal separators. R07/R15/R16/R17: short/wide tables, embedded and standalone Bases, Markdown Reading View and Live Preview, header-only tables, cell selection/editing and resize, light/dark, forced colors, print and mobile. Native Bases last-row rules may still draw a terminal separator; confirm appearance on actual runtime. No release or merge until approved.

### 8.7 Independent file tree and property wrapping

- Default file/folder title wrapping uses normal white space and overflow-wrap:anywhere on the title-content element only; do not change native row padding, hierarchy/indentation, expanders or icon masks. The default-off adw-no-wrap-file-tree toggle restores single-line ellipsis. R04/R05/R13/R17: long names with spaces and unbroken names, deep nesting, rebuilds, counts, extension badges, active rows, rename, drag, narrow sidebars, mobile and independent toggle combinations.
- Default property wrapping applies to multiline-capable metadata text controls, rendered links and pill content. Replace prior unconditional pill wrapping with scoped opt-in-by-default rules. Contenteditable fields can grow in height while retaining the metadata minimum input height; preserve native single-line input/date/number/checkbox behavior (CSS cannot wrap an HTML input value). The default-off adw-no-wrap-properties toggle restores single-line ellipsis on rendered values and suppresses soft wrapping in multiline editors while preserving authored line breaks and horizontal editing scroll. Individual list items can still flow onto separate rows. No changes to property widths, type icons, Bases or selection. R06/R08/R13/R16/R17: long keys, ordinary text, long URLs, aliases/tags, unbroken strings, explicit line breaks, date/number/checkbox, pill remove buttons, editing and focus, narrow property widths, sidebar/mobile, both themes, and all four combinations of toggles. Runtime DOM and native textarea auto-height behavior require manual testing; no promise that a native single-line input wraps.

- Follow-up to the maintainer screenshot: inline ::before glyphs consumed horizontal space only on the first line, leaving continuation lines under the icon. In wrapping mode only, reserve 24px of logical leading padding (16px glyph + 8px gap) on title content and anchor the existing glyph absolutely at the first line. Reset the inset to zero for the existing plugin sibling guard and manual hide-icons preference. Preserve the old inline glyph in no-wrap mode; do not modify native row padding, collapse indicators, nesting, selection, or counts. R04/R05/R13/R17: multiline file and folder names, RTL, deeply nested rows, long unbroken names, rename/drag, extension badges, counts, Iconize and hide-icons toggle, wrapping off, both themes and mobile. Verify first-line glyph alignment and continuation indent in the actual app.

- Follow-up to the maintainer screenshot with Hide theme file explorer icons enabled: the desktop glyph-generation selector has higher specificity than the manual display:none guard. Removing the reserved inset therefore exposed overlapping glyphs. Exclude adw-hide-tree-icons directly in both desktop and mobile branches of the glyph-generating selector, and explicitly set content:none in the existing hide/plugin guard. The inset reset remains in place. This avoids increasing specificity or adding !important and does not hide plugin-provided real DOM icons or native collapse controls. R04/R05/R13/R17: toggle hide-icons with wrapping on/off, check short and multiline file/folder names, icon alignment, no residual glyph/gap, plugin sibling icons, expanders, counts, mobile and both themes. Re-enable icons and verify the hanging indent returns. Maintainer runtime confirmation pending.

### 8.8 Publishing 1.0.6

The maintainer approved the final test stylesheet in PR #3 and requested publication. The approved PR was squash-merged after successful CI. Bump all version metadata atomically and retarget the existing one-version publication guard from 1.0.5 to 1.0.6. Retain the official release scanner, attestation, and byte-for-byte asset verification. The file-size recommendation remains explicitly deferred. No claim of comprehensive runtime testing on all platforms is implied by maintainer approval or CI success.

### 8.9 Single-tab hiding, reading icon and size reduction (1.0.7, 2026-12-22)

**Single tab.** A desktop, non-stacked root tab group with one tab hides it, following [AdwTabBar autohide](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/main/property.TabBar.autohide.html). Constraints behind the rule:

- The rule counts `.workspace-tab-header` siblings with `:nth-child(1 of …)` and `:nth-last-child(1 of …)`. It needs no relational selector and ignores any other element in the strip.
- It uses `visibility: hidden`, not `display: none`. Obsidian's `getTabInsertLocation` measures the tab's rectangle, so a removed box collapses the drop indicator. Hidden tabs keep their geometry.
- `-webkit-app-region: drag` lets the empty strip move a frameless window; core marks tabs `no-drag`.
- A first version used `:only-child` and a `body.show-view-header` guard. It worked on Obsidian 1.15.1, but the maintainer still saw the tab on 1.16; the cause is not confirmed, so both assumptions were removed. The maintainer then confirmed the tab is hidden. With the tab title bar off, a single tab is therefore hidden too.
- The strip itself stays, because it holds the new-tab, tab-list, sidebar and window controls. The view header is laid over it, as described next.
- Unlike AdwTabBar, a single pinned tab is hidden too: the tab header has no pinned class, only a nested status icon, and a `:has()` selector was not worth a scanner warning.

Regression: R02, R18.

**Single-tab header bar.** With the tab hidden, the strip was an empty row above the view header. The maintainer asked to reclaim it, so both now form one header bar, as in GNOME apps. Constraints behind the rules:

- Core sets `contain: strict` on `.workspace-leaf`, so the header alone cannot leave it. The whole leaf moves up by `--header-height` and grows by the same amount, and `.workspace-tab-container` needs `overflow: visible`. The strip controls get `z-index: 1` to stay above the leaf.
- The single leaf is counted like the single tab, without a relational selector.
- `--adw-header-start` and `--adw-header-end` reserve room for the strip controls: 34px per button, 42px for the left sidebar button, plus `--frame-right-space` with a hidden frame. They follow core's `mod-top-*-space` classes and `show-ribbon`. With a hidden frame, core leaves the right sidebar button in the root strip even while that sidebar is open and sets no class for it, so every top group reserves its width.
- The tab container is a size container. Panes of 540px or less keep two rows, matching the existing header breakpoint.
- The grid centers the title until one side needs more room, like GtkHeaderBar.
- The header is shown even with the tab title bar off, because the row is occupied anyway and the title would otherwise be missing.
- The window drag area is a `::before` box that stops short of the strip controls. Chromium applies regions in document order, so a drag region on the whole header would swallow clicks on those earlier buttons.
- macOS and right-to-left layouts keep two rows: the traffic lights and mirrored controls could not be tested.
- Known change: a file dropped on the header opens in the current tab. Before, dropping near either end of the empty strip opened a new tab. Dragging tabs is unaffected in code, since core resolves those targets by geometry.
- A custom view without a `.view-header` would sit under the strip controls. No core view tested does this.

Regression: R01, R02, R18.

**Selected-file guides.** `--adw-sidebar-current` was opaque and covered the guide lines, which are borders of ancestor containers. It is now a translucent overlay that gives the same color on `--adw-sidebar`, within one 8-bit level per channel. Keep it translucent. Regression: R05, both modes.

**Reading icon.** `lucide-book-open` and `lucide-book` used Adwaita's `help-contents-symbolic`, a document with a lifebuoy that reads as help. It is replaced by the unmodified shape of `glasses` from the [GNOME Icon Development Kit](https://gitlab.gnome.org/Teams/Design/icon-development-kit) (CC0, tagged "read"), because the [HIG](https://developer.gnome.org/hig/guidelines/ui-icons.html) recommends reusing existing symbolic icons. The maintainer chose it over the kit's closed book and an original open book. The original is kept as `icons/glasses.svg`. Regression: R14, both modes, 1x and 2x.

**New note icon.** Core uses `lucide-edit` both for New note and for Edit actions on a canvas. The file explorer toolbar (`.nav-header`) and the `action-primary` menu section map it to Adwaita's `document-new-symbolic`; other uses keep the pencil. Regression: R14, explorer toolbar, folder menu and canvas node menu.

**Right-hand tab controls.** The new-tab and tab-list buttons used to be positioned absolutely from the right edge. Core adds the right sidebar button to the same strip while that sidebar is closed, so it ended up left of them, and the window buttons of a hidden frame covered them. All three now stay in the flex flow, in core's own order: new tab, tab list, sidebar button. Core's padding for `--frame-right-space` then clears the window buttons without a theme rule. The expanding tab strip pushes the group right; in stacked mode, where that strip is empty, `margin-inline-start: auto` does it. macOS keeps core's fixed sidebar button and its padding. This supersedes the absolute-positioning entry in §5. Regression: R01, R02, native and hidden frame, right sidebar open and closed, one tab, several tabs, stacked tabs and splits.

**Note background.** Reading View used `--adw-note-surface` while the editor used `--adw-view`, so the page changed shade when switching modes. The maintainer reported it as a defect. Both now use `--adw-view`, the libadwaita view color, and the extra token is gone. Regression: R01, R15, both modes and both themes.

**Size.** The released file went from 157,061 to 109,111 bytes. Each step keeps rendering unchanged:

| Step | Why it is safe, and what to preserve |
| --- | --- |
| Set `--adw-ui-glyph` on `svg.lucide-*` | The property is private and read only by the scoped mask rule, which still decides where glyphs apply. Icons outside those regions keep Obsidian's artwork. Never read this token from an unscoped rule. |
| Set `--adw-task-symbol` and `--adw-task-color` on `[data-task="…"]` | Also private, and read only by the scoped 22-marker rules. Checkboxes without the attribute inherit from their own list item or editor line. Never read these tokens from an unscoped rule. |
| Optimize SVGs with SVGO, `floatPrecision: 3` | Set `makeArcs`, `straightCurves` and `convertToQ` to `false` in `convertPathData`; the defaults visibly distort several 16px glyphs. Fill colors are dropped because every glyph is an alpha mask; keep `fill-opacity`. Originals remain in `icons/`. |
| Remove overridden declarations | Only where a later rule with the identical selector and at-rule context sets the same property. |
| Remove unused private tokens | `--adw-sidebar-inactive`, `--adw-secondary-sidebar-inactive`, `--adw-control-radius`. |
| Compact selectors in the build | Whitespace around `>`, `~` and `,`, inside parentheses, quotes around plain identifiers, and the last semicolon of a block. Quoted strings are never touched, and assertions cover the edge cases. |

Verification used Obsidian 1.15.1 on Linux, the newest build publicly downloadable from GitHub, not 1.16.0. Computed styles of every element, `::before` and `::after` were compared between the released 1.0.6 and this build. Desktop covered both modes: Live Preview, Reading View, Properties, all Style Settings toggles, Bases, Canvas, Command Palette, Settings, menus, three tabs and stacked tabs. Emulated mobile covered both modes for Live Preview, Reading View, toggles and Bases. Only the single tab and the reading icon differed. After the New note and window-frame fixes, the desktop dark comparison was repeated with a native frame for Canvas, Command Palette, Settings, menus and tabs; only those icons differed. The right-hand controls were checked by measuring and clicking them in the states listed above. Optimized SVGs were rendered as masks at 16 and 18px at 1x, 1.5x, 2x and 3x; the largest difference was one antialiasing step (66/255) at a pixel. Chromium parsed the source and the built file into identical rules. Physical phones, Windows, macOS, print and forced colors were not run.

The single-tab header bar was measured and hit-tested in every combination of ribbon, frame style and sidebar state, and in splits, Canvas, Bases, graph, empty and popout views. With two tabs, stacked tabs and a narrow split (dark), computed styles changed only in the strip buttons and the selected-file color; emulated mobile (light) did not change.

The 1.0.6 publication guard in `release.yml` is retargeted to 1.0.7, so merging this version to `main` tags and publishes it.

### 8.10 Size below 100 KB (1.0.8, 2026-12-23)

The directory review still reports "Theme CSS file is larger than recommended" for 1.0.7. Obsidian does not publish the limit; 100 KB is a guess, based only on another theme that added its own check at that size. The build went from 109,111 to 99,129 bytes.

The directory's **Review branch** preview cannot test this. The warning stayed for branch commits whose root `theme.css` was 99 KB, 50 KB and even 10 KB, so the preview appears to measure the published release asset. Only a new release shows whether the warning clears. If it remains for 1.0.8, the limit is below 99 KB.

- **Task states.** The 22-marker list was repeated 18 times in six rules. It now appears in two. Hover, focus and forced-colors values reach them through `--adw-task-fill`, `--adw-task-ring` and `--adw-task-glyph-color`, set on every task checkbox but read only by those rules, so unlisted markers keep core rendering. The core checkmark is hidden by a transparent `--checkbox-marker-color` instead of a separate `::after` rule. Regression: R16, plus all markers in Reading View and Live Preview, with hover, keyboard focus and forced colors.
- **Masked icons.** Original strokes are hidden through `--adw-ui-stroke-opacity`, set next to the mask. The rule on `svg[class*="lucide-"]` children has zero specificity; for other icons the unset token resolves to the initial opacity of 1. Regression: R14.
- **Single-tab header bar.** The leaf passes `--adw-bar-*` tokens to its header, instead of repeating its long selector per child. Regression: as in §8.9.
- **Build.** Values lose optional whitespace, quoted SVG data URIs keep `<` and `>` literal, and `body:is(.theme-light,.theme-dark)` becomes `body[class*=theme-]`, which has the same specificity. Write the readable form in the source. An empty custom property value is left untouched. Two unused SVG tokens were removed.

Computed styles were compared with 1.0.7 in Obsidian 1.15.1 on desktop (both modes) and emulated mobile (dark). Only invisible task checkbox internals and one title drag region changed. Screenshots of the task list at rest, hovered, focused and in forced colors matched within the noise of repeated captures.

The publication guard in `release.yml` is retargeted to 1.0.8, so merging this version to `main` tags and publishes it.
