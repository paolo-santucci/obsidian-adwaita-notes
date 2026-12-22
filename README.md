# Adwaita Notes

A GNOME-inspired theme for [Obsidian](https://obsidian.md/), designed to bring the visual language of GTK 4 and libadwaita to a Markdown workspace.

Adwaita Notes pairs a restrained color palette with symbolic icons, rounded controls, clean navigation and uncluttered document metadata. Both light and dark modes are included in a single stylesheet, with support for Obsidian’s native accent color and optional customization through the Style Settings plugin. No plugins, runtime scripts or network requests are required for the default experience.

<!-- Add actual screenshots from a demonstration vault before publishing.
![Adwaita Notes in light mode](screenshots/light.png)
![Adwaita Notes in dark mode](screenshots/dark.png)
-->

## Features

- Light and dark palettes inspired by modern libadwaita.
- Accent colors that follow Obsidian’s appearance settings.
- Optional customization through Style Settings, with no plugin dependency for normal use.
- Adwaita Sans and Adwaita Mono font preferences, with system fallbacks.
- GNOME-style navigation, symbolic file icons, rounded tabs, centered breadcrumbs and a right-aligned new-tab button.
- Unified Properties groups, unfilled list values and accent-tinted tags.
- Minimal property labels and Bases column headers with optional type icons.
- Internal and external links underlined on hover or keyboard focus by default, with optional permanent underlining.
- Equal-width desktop tabs with centered text-only labels, hidden when only one is open, adjustable property name width and indentation guides in the file tree and nested lists.
- GNOME column-view inspired Bases and rendered Markdown tables.
- Contextual Bases toolbars, revealed on hover or keyboard focus, with an always-visible option.
- 23 task-list markers, including alternative statuses inside callouts.
- Coordinated menus, preferences, switches, dialogs and editor surfaces.

## Installation

### Community themes

Once the theme is listed in the community directory, open **Settings → Appearance → Themes → Manage**, search for **Adwaita Notes**, then install and select it.

### Manual installation

Download `theme.css` and `manifest.json` from a published GitHub release. Put both files in a folder named `Adwaita Notes` under your vault's `.obsidian/themes/` directory, then select the theme in **Settings → Appearance**. When working directly from the repository, copy the same two files. No build is needed.

### Recommended settings

| Setting | Recommendation |
| --- | --- |
| Base color scheme | Adapt to system, or choose Light / Dark |
| Accent color | Any color you prefer |
| Interface font | Adwaita Sans, if installed |
| Text font | Adwaita Sans, if desired |
| Monospace font | Adwaita Mono, if installed |
| Window frame style | Hidden, if available and preferred |
| Zoom | 100% as a starting point |
| Readable line length | Enabled |

Fonts are not bundled. The operating system controls native window decorations. Obsidian's window frame setting may require a restart.

## Customization

### Accent color

Adwaita Notes follows the accent color selected in **Settings → Appearance → Accent color**. Links, property links, tag backgrounds, primary buttons, standard checkboxes, focus indicators and text selection adapt to your chosen accent in both light and dark modes. Semantic colors for alternative task states, warnings and errors remain distinct.

### Style Settings

For additional customization, install and enable the **Style Settings** community plugin:

1. Open **Settings → Community plugins → Browse**.
2. Search for **Style Settings**, install it and enable it.
3. Open **Settings → Style Settings → Adwaita Notes**.

All settings are optional. The defaults preserve the theme’s intended GNOME-inspired appearance; the theme works without Style Settings installed.

| Setting | Default | Options / range | Description |
| --- | --- | --- | --- |
| Show property icons | Off | On / Off | Restore property-type icons in note properties and Bases table headers. |
| Hide theme file explorer icons | Off | On / Off | Disable theme file icons when another plugin provides them. |
| Always underline links | Off | On / Off | Underline links even when not hovered or focused. When disabled, underlines appear on hover or keyboard focus. |
| Always show Bases toolbar | Off | On / Off | Keep the toolbar visible on desktop. Otherwise it appears on hover or keyboard focus; touch/mobile always show it. |
| Disable file tree text wrapping | Off | On / Off | Keep file and folder names on a single line. |
| Disable property text wrapping | Off | On / Off | Disable automatic wrapping of multiline-capable property text. Native single-line inputs remain native. |
| Property name width | 10 em | 5–20 em, step 0.5 em | Adjust the property name column relative to the interface font size. |
| Show indentation guides | Off | On / Off | Restore vertical hierarchy guides in the file tree and nested note lists on desktop and mobile without changing the nesting structure. |

Use the reset controls in Style Settings to restore the default values. Accent color selection remains in Obsidian’s Appearance settings and does not require the plugin.

## Alternative task states

Use the following Markdown markers. Styling applies to Reading View and Live Preview, including callouts; Source mode retains Markdown syntax. The theme does not implement a custom task-state cycling mechanism.

| Marker | Meaning | Marker | Meaning |
| --- | --- | --- | --- |
| `[ ]` | To-do | `[l]` | Location |
| `[/]` | Incomplete | `[b]` | Bookmark |
| `[x]` | Done | `[i]` | Information |
| `[-]` | Canceled | `[S]` | Savings |
| `[>]` | Forwarded | `[I]` | Idea |
| `[<]` | Scheduling | `[p]` | Pros |
| `[?]` | Question | `[c]` | Cons |
| `[!]` | Important | `[f]` | Fire |
| `[*]` | Star | `[k]` | Key |
| `["]` | Quote | `[w]` | Win |
| `[u]` | Up | `[d]` | Down |
| `[n]` | Note | | |

See [the example note](examples/checklist-test.md) for a copyable demonstration.

## Compatibility

The theme was developed with Obsidian 1.16.0 on Linux. Light and dark desktop screenshots informed its design. The declared minimum version is conservatively set to 1.16.0; other desktop systems, older releases, mobile devices, and combinations of community plugins have not been comprehensively tested. The optional Style Settings integration is included in the stylesheet; other plugins are not required. GNOME-style icons are mapped where possible, not a complete replacement for Obsidian's icon library. This is a CSS theme, not a GTK port, and it does not claim formal GNOME HIG certification.

## Feedback and development

Open an issue with your Obsidian version, OS, theme version, mode and a screenshot from a non-sensitive test note. See [CONTRIBUTING.md](CONTRIBUTING.md) for development and testing instructions and [CHANGELOG.md](CHANGELOG.md) for changes.

## License and credits

Original theme code and documentation are licensed under the [MIT License](LICENSE). Third-party Adwaita icon artwork is separately licensed; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and [ICON-LICENSE.txt](ICON-LICENSE.txt).

Adwaita symbolic icon artwork: [GNOME Project](https://www.gnome.org/). Design references: [GNOME Human Interface Guidelines](https://developer.gnome.org/hig/) and [libadwaita CSS variables](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/main/css-variables.html).

Adwaita Notes is an independent community project, not affiliated with or endorsed by GNOME or Obsidian.
