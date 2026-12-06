import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';

// Preserve licensing, the version header and Style Settings verbatim.
const keepComment = (node) => /^\s*(?:!|@settings\b)/.test(node.text) ||
  /licen[cs]e|copyright|attribution|GNOME Project|Adwaita Notes \d+\.\d+\.\d+ \|/i.test(node.text);

const raw = (node, key) => node.raws[key]?.raw ?? node[key];
const fingerprint = (node) => {
  const children = node.nodes?.filter((child) =>
    child.type !== 'comment' || keepComment(child)).map(fingerprint);
  switch (node.type) {
    case 'root': return ['root', children];
    case 'rule': return ['rule', raw(node, 'selector'), children];
    case 'atrule': return ['atrule', node.name, raw(node, 'params'), children];
    case 'decl': return ['decl', node.prop, raw(node, 'value'), Boolean(node.important)];
    case 'comment': return ['comment', node.toString()];
    default: throw new Error('Unsupported CSS AST node: ' + node.type);
  }
};

function compact(source) {
  const root = postcss.parse(source, { from: 'theme.css' });
  const expected = fingerprint(root);
  root.walkComments((node) => {
    if (!keepComment(node)) node.remove();
  });
  const clearWhitespace = (node, key, replacement = '') => {
    if (typeof node.raws[key] === 'string' && /^\s*$/.test(node.raws[key])) {
      node.raws[key] = replacement;
    }
  };
  root.walk((node) => {
    clearWhitespace(node, 'before');
    if (node.type === 'rule' || node.type === 'atrule') {
      clearWhitespace(node, 'between');
      clearWhitespace(node, 'after');
    }
    // Leave custom property whitespace, selectors, values, URL bytes,
    // @rule parameters and declaration importance completely untouched.
    if (node.type === 'decl' && !node.prop.startsWith('--') &&
        /^\s*:\s*$/.test(node.raws.between ?? '')) {
      node.raws.between = ':';
    }
  });
  clearWhitespace(root, 'after');
  const output = root.toString() + '\n';
  assert.deepEqual(fingerprint(postcss.parse(output)), expected,
    'Minification changed CSS AST content or preserved comments');
  return output;
}

// Exercise sensitive syntax independently of the current theme.
const fixture = '/* @settings\nname: Example\n*/\n' +
  '/* MIT License */\n/* ordinary comment */\n' +
  '@media (width > 10px) { .a + .b, .c:has(> input) { ' +
  '--token: 1  2; --empty: ; color: red !important; ' +
  'content: "a /* literal */ b"; width: calc(100% - 2px); ' +
  'background: url("data:image/svg+xml,%3Csvg%3E"); } }\n';
const fixtureOutput = compact(fixture);
assert(!fixtureOutput.includes('ordinary comment'));
assert(fixtureOutput.includes('/* @settings\nname: Example\n*/'));
assert(fixtureOutput.includes('/* MIT License */'));
assert.equal(compact(fixtureOutput), fixtureOutput);

const source = readFileSync('theme.css', 'utf8');
const output = compact(source);
assert.equal(compact(output), output, 'Build is not idempotent');
const before = Buffer.byteLength(source);
const after = Buffer.byteLength(output);
assert(after < before, 'Minified CSS must be smaller than source');
assert(output.includes('GNOME Project'), 'Missing artwork notice');
assert(output.includes('MIT License'), 'Missing MIT notice');
assert(output.includes('/* @settings'), 'Missing Style Settings block');

mkdirSync('dist', { recursive: true });
writeFileSync('dist/theme.css', output);
console.log('theme.css: ' + before + ' -> ' + after + ' bytes (' +
  ((before - after) / before * 100).toFixed(2) + '% smaller)');

// The official Obsidian release action consumes root theme.css.
// Only opt-in release builds replace it, in the disposable CI checkout.
if (process.argv.includes('--release')) writeFileSync('theme.css', output);
