import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const [next, minimum] = process.argv.slice(2);
const pattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const save = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
const manifest = read('manifest.json');
const versions = read('versions.json');
const pkg = read('package.json');
assert(next && pattern.test(next), 'Usage: npm run version:bump -- x.y.z [minAppVersion]');
assert(!Object.hasOwn(versions, next), 'Version already exists');
const prior = manifest.version;
const compare = (a,b) => a.split('.').map(Number).reduce((r,n,i) => r || n-Number(b.split('.')[i]),0);
assert(compare(next, prior)>0, 'Next version must be higher than current version');
const min = minimum ?? manifest.minAppVersion;
assert(pattern.test(min), 'Invalid minimum Obsidian version');
const css = readFileSync('theme.css', 'utf8');
assert(css.includes(`Adwaita Notes ${prior} |`), 'CSS version header mismatch');
manifest.version = next;
manifest.minAppVersion = min;
versions[next] = min;
pkg.version = next;
save('manifest.json', manifest);
save('versions.json', versions);
save('package.json', pkg);
if (existsSync('package-lock.json')) {
  const lock = read('package-lock.json');
  lock.version = next;
  if (lock.packages?.['']) lock.packages[''].version = next;
  save('package-lock.json', lock);
}
writeFileSync('theme.css', css.replace(`Adwaita Notes ${prior} |`, `Adwaita Notes ${next} |`));
console.log(`Updated to ${next} (minimum Obsidian ${min}). Update the changelog and test before tagging.`);
