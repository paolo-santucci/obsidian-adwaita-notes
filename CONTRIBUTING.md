# Contributing

## Setup

Use Node.js 24 (22 or later is supported by the lint configuration) and npm for development tooling. The theme itself is plain CSS.

```sh
npm install
npm run lint
npm run validate
```

Commit the generated `package-lock.json` after the initial dependency installation. Subsequent installs can use `npm ci`.

Copy `theme.css` and `manifest.json` into a disposable vault's `.obsidian/themes/Adwaita Notes/` directory and reload Obsidian. Use a separate vault to avoid modifying personal notes or configuration.

## Design principles

Prefer Obsidian's public CSS variables over overrides of private markup. Keep light and dark palettes paired and favor libadwaita design patterns without sacrificing Obsidian behavior. Scope desktop-only layout rules to desktop, preserve mobile layouts and keyboard focus, and avoid additional `!important` declarations. No remote assets, runtime scripts, tracking or bundled fonts. Keep attribution for all third-party artwork.

The current stylesheet contains accumulated development overrides. Refactor component by component with before/after screenshots rather than blindly applying automated fixes.

## Pull requests

Include a description, before/after screenshots (both modes where applicable), Obsidian/OS versions and results of lint and relevant checks in [docs/TESTING.md](docs/TESTING.md). Use fictitious content and redact private identifiers. Do not mix unrelated visual changes with a refactor.

All contributions to original project code are made under the project's MIT license; third-party artwork retains its own terms. See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
