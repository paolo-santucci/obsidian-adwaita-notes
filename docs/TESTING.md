# Manual test matrix

Use a clean vault with the core Bases plugin enabled and community plugins disabled initially. Copy the files in `examples/` into it, open `Demo workspace.md`, and repeat the checks in Light and Dark. Turn on community plugins only for a second compatibility pass.

| Area | Expected result |
| --- | --- |
| Workspace | Sidebar backgrounds continuous; no horizontal clipping |
| File tree | Native container geometry, no visible guides by default; folder depth and expanders intact |
| Tabs | Text vertically aligned; new-tab control right aligned; close, drag and overflow work |
| Right-hand tab controls | New tab, tab list, then the right sidebar button while that sidebar is closed; none covered by window buttons, in native and hidden frames, splits and stacked tabs |
| Single-tab header bar | With one tab, header and tab controls share one row and nothing overlaps: sidebars open and closed, ribbon on and off, native and hidden frames, splits above and below 540px, tab title bar off, Canvas, Bases, graph and empty tab |
| Indentation guides | With guides on, lines continue through the selected file in both modes |
| Single tab | Tab hidden with one tab per group, visible again with two; plus and tab-list controls, window dragging and dropping onto the strip still work |
| Note toolbar | Centered breadcrumb; hamburger opens original menu; navigation buttons remain accessible |
| Vault controls | Visible symbolic icons with consistent spacing; settings/help still open |
| Properties | No type icons, aligned keys, transparent list values, tinted tags, editing and remove actions work |
| Bases | Header type icons hidden, column names/sorting/resizing/filtering unaffected |
| Task lists | All 23 markers display in Reading View and Live Preview, inside and outside callouts |
| Links | Underline on pointer hover or keyboard focus; contrast sufficient in both modes |
| Settings | Search, sidebar, grouped rows, toggles, dialogs and focus remain functional |
| Other core views | Canvas, graph, PDF, search, outline, backlinks and split panes remain usable |
| Accessibility | Keyboard navigation, focus, zoom, increased contrast and reduced motion |
| Print/export | Document content and property values remain readable |

## Audit optimization regression checks

- [ ] Compare decoded SVG payloads and their selector mappings against the pre-refactor stylesheet; verify local-only assets and license notices.
- [ ] File tree: Markdown, `.base` and `.canvas` files with `data-path` on the title or wrapper; open/closed folders and plugin-provided icons (including Iconize); desktop and mobile.
- [ ] Properties and Bases: icons hidden by default; enabling the preference restores original Obsidian type SVGs (no custom mask, no hidden SVG paths), with working type/menu controls; reset the preference. Check inline Properties and the Properties sidebar.
- [ ] All 23 task states and mapped toolbar glyphs remain visually consistent in light and dark modes. Test the input attribute, direct rendered list-item checkbox, label-wrapped rendered checkbox, and Live Preview line attribute fallback; verify unknown states and ordinary unchecked controls are not captured by the alternative-marker rule.
- [ ] Compare computed input backgrounds, borders, shadows and focus indicators before/after removal of important declarations. Include key/value text, tags and ordinary list pills, checkbox/date controls, and Properties/Bases icon visibility.
- [ ] Compare file-tree guide/expander geometry against the default theme at the same UI zoom; check root, at least three nested levels, expanded/collapsed folders, and guide toggle off/on/off. With the same folder expanded, compare row and expander horizontal positions immediately after switching from Default to Adwaita, after collapse/re-expand, after scrolling out of view and back, and after restart. The positions must remain stable within Adwaita. On Obsidian 1.16.0, use DevTools to compare root folder, depth-1 folder and depth-2 file inline start padding (measured default baseline 24/41/58px) and unchanged guide x positions. Confirm `--nav-item-padding` uses a 24px leading inset both on the desktop body and explorer. Check other desktop tree views and row hit targets; verify mobile layout is unchanged. Check guides-disabled state reserves the same desktop border width as guides-enabled state. Native Obsidian margins/padding should control nesting; no fixed 14px step is required. Check desktop/mobile, UI zoom, tab action margins, overflow, pinning and stacked tabs.
- [ ] Verify guide centers on nested ordinary and alternative checkbox markers in Reading View, including mixed task/bullet/numbered lists and callouts. Confirm ordinary-list guides are unchanged. Separately check Live Preview and Source mode (their guide geometry was not modified).
- [ ] Check the header grid with 8px column spacing above 540px and flex below 540px, including nonstandard view headers. Export a note with code blocks and Properties near a page boundary.
- [ ] Verify forced-colors task glyphs, nested task decoration and hover/focus/always-underlined resolved and unresolved links in Reading View, Live Preview, Properties and Bases.
- [ ] Run metadata validation, official CSS lint and the Obsidian audit against the exact candidate; inspect remaining warnings and test on the declared minimum and current stable app.

## 1.0.4 release candidate status

- [x] Maintainer confirmed the desktop file-tree alignment after the final 24px padding correction (Linux/GNOME, Obsidian 1.16.0, light mode).
- [x] Maintainer confirmed checklist guide correction; ordinary bullet/numbered guides were reported OK.
- [x] Maintainer confirmed final dark-mode file tree/guides and Properties/Bases/checkboxes on 2026-12-05.
- [x] Maintainer confirmed final mobile file drawer/guides and Properties/search dialogs after the mobile padding correction on 2026-12-05.
- [ ] Extended platform matrix and additional edge cases (drawer reopen/restart, other navigation views, zoom and touch targets) remain separate from the four confirmed smoke checks.
- [ ] Verify release workflow produces both required install assets attached to the draft release, and perform Community Directory preview audit.

## Platform coverage

- [ ] Linux, Obsidian 1.16.0, GNOME, both modes (repeat with final package)
- [ ] Windows desktop, both modes
- [ ] macOS desktop, both modes
- [ ] Android, both modes
- [ ] iOS/iPadOS, both modes
- [ ] Latest public stable Obsidian version
- [ ] Clean vault and typical community-plugin combinations

The development screenshots are evidence of Linux desktop iteration, not proof of this entire matrix. Record actual results before publishing. Do not claim untested platform support as verified.
