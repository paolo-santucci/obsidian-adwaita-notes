import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const readJson = (name) => JSON.parse(readFileSync(name, 'utf8'));
const manifest = readJson('manifest.json');
const versions = readJson('versions.json');
const pkg = readJson('package.json');
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
assert(manifest.name?.trim(), 'Missing theme name');
assert(manifest.author?.trim(), 'Missing author');
assert(!('id' in manifest), 'Theme manifest must not have a plugin id');
assert(versionPattern.test(manifest.version), 'Expected a stable x.y.z version');
assert(versionPattern.test(manifest.minAppVersion), 'Invalid minimum app version');
assert.equal(versions[manifest.version], manifest.minAppVersion, 'Compatibility mapping mismatch');
assert.equal(pkg.version, manifest.version, 'package.json version mismatch');
for (const [version, minimum] of Object.entries(versions)) {
  assert(versionPattern.test(version) && versionPattern.test(minimum), 'Invalid compatibility entry');
}
for (const path of ['README.md', 'LICENSE', 'THIRD-PARTY-NOTICES.md', 'ICON-LICENSE.txt', 'theme.css']) {
  assert(readFileSync(path, 'utf8').trim(), `${path} must not be empty`);
}
const css = readFileSync('theme.css', 'utf8');
assert(css.includes('.theme-light') && css.includes('.theme-dark'), 'Both modes must be defined');
assert(css.includes(`Adwaita Notes ${manifest.version} |`), 'CSS version header mismatch');
assert(css.includes('GNOME Project'), 'Missing icon attribution');
for (const match of css.matchAll(/url\(\s*["']?([^"'\s)]+)/gi)) {
  assert(match[1].startsWith('data:'), 'Only embedded data URI assets are allowed');
}
if (process.argv.includes('--release')) {
  if (process.env.GITHUB_REF_TYPE === 'tag') assert.equal(process.env.GITHUB_REF_NAME, manifest.version, 'Tag must match manifest exactly');
  assert(existsSync('package-lock.json'), 'Generate and commit package-lock.json before release');
  const screenshot = readFileSync('screenshots/preview.png');
  assert.equal(screenshot.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Gallery preview must be PNG');
  assert.equal(screenshot.readUInt32BE(16), 512, 'Gallery preview width must be 512');
  assert.equal(screenshot.readUInt32BE(20), 288, 'Gallery preview height must be 288');
  assert(!readFileSync('CHANGELOG.md', 'utf8').includes(`${manifest.version} — Unreleased`), 'Date the changelog before release');
}
console.log(`Validated ${manifest.name} ${manifest.version} metadata and local assets.`);
