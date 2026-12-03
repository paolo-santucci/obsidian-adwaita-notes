# Release and community submission

## First public release

1. Review the author and copyright holder. `Adwaita Notes contributors` is the provisional attribution; replace it in the manifest, root MIT license and MIT notice inside `theme.css` if you want to publish under your own name. An `authorUrl` field is optional. Verify the artwork license and attribution before distributing.
2. Add real screenshots as described in [screenshots/README.md](../screenshots/README.md). Enable their Markdown links in the root README. Do not publish private-vault screenshots.
3. Run `npm install`, `npm run validate` and `npm run lint`. Commit the generated lockfile. Resolve official scanner errors; review warnings instead of disabling rules. Run the manual [test matrix](TESTING.md).
4. Confirm availability of the theme name in the community directory and check that the declared minimum app version is justified. Update the changelog from Unreleased to the release date.
5. Create a public GitHub repository named `obsidian-adwaita-notes` (or your chosen name), commit all files at its root, and push the default branch. The CI workflow runs the official Obsidian scanner and local manifest checks.
6. When CI is green and the checklist is complete, tag the exact manifest version (no `v` prefix):

```sh
git tag 1.0.0
git push origin 1.0.0
```

7. The release workflow validates again and creates a draft GitHub release using the official Obsidian workflow. Check that `manifest.json` and `theme.css` are attached, verify the release title and notes, then publish the draft manually.
8. Sign into [community.obsidian.md](https://community.obsidian.md/), connect GitHub, choose **Themes → New theme**, and enter the repository URL, owner, screenshot path `screenshots/preview.png`, and both Light and Dark modes. Read and agree to the developer policies, then submit. Follow up on scanner/review findings.

## Later releases

Choose the next version and update manifest and compatibility mapping together:

```sh
npm run version:bump -- 1.0.1 1.16.0
```

Review the changelog, run checks, commit the changes and tag the exact version. Do not overwrite or reuse published tags. If compatibility changes, pass the new minimum as the second argument. Keep earlier `versions.json` entries.

## References

- [Official sample theme](https://github.com/obsidianmd/obsidian-sample-theme)
- [Obsidian Workflows](https://github.com/obsidianmd/obsidian-workflows)
- [Official Stylelint configuration](https://github.com/obsidianmd/stylelint-config)
- [Theme guidelines](https://docs.obsidian.md/Themes/App%20themes/Theme%20guidelines)

## Current readiness

Repository files have been prepared from development build 0.8.0. The proposed public version is 1.0.0, not yet published. Official scanner results, actual screenshots, maintainer confirmation, and final cross-platform tests are outstanding. Do not treat this repository archive as an approved gallery release.
