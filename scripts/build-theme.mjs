import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';

// Preserve licensing, the version header and Style Settings verbatim.
const keepComment = (node) => /^\s*(?:!|@settings\b)/.test(node.text) ||
  /licen[cs]e|copyright|attribution|GNOME Project|Adwaita Notes \d+\.\d+\.\d+ \|/i.test(node.text);

// Selector whitespace that carries no meaning, and quotes around plain
// identifiers in attribute values. Strings are copied through untouched.
const compactSelector = (selector) => selector
  .split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/)
  .map((part, index) => index % 2 ? part : part
    .replace(/\s+/g, ' ')
    .replace(/ ?([>~,]) ?/g, '$1')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')'))
  .join('')
  // Same elements and specificity: every Obsidian window has one of the two.
  .replaceAll('body:is(.theme-light,.theme-dark)', 'body[class*=theme-]')
  .replace(/=(["'])([a-z][\w-]*)\1\]/gi, '=$2]')
  .trim();

// Value whitespace that carries no meaning. Inside quoted SVG data URIs only
// the angle brackets change, because a quoted url() does not need them encoded.
const compactValue = (value) => value
  .split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/)
  .map((part, index) => index % 2
    ? /^.data:image\/svg\+xml,/.test(part)
      ? part.replace(/%3C/gi, '<').replace(/%3E/gi, '>') : part
    : part
      .replace(/, +/g, ',')
      .replace(/(\brgb\([^()]*?) \/ /g, '$1/'))
  .join('');

const raw = (node, key) => node.raws[key]?.raw ?? node[key];
const fingerprint = (node) => {
  const children = node.nodes?.filter((child) =>
    child.type !== 'comment' || keepComment(child)).map(fingerprint);
  switch (node.type) {
    case 'root': return ['root', children];
    case 'rule': return ['rule', compactSelector(raw(node, 'selector')), children];
    case 'atrule': return ['atrule', node.name, raw(node, 'params'), children];
    case 'decl': return ['decl', node.prop, compactValue(raw(node, 'value')), Boolean(node.important)];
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
    if (node.type === 'rule') {
      const selector = compactSelector(raw(node, 'selector'));
      delete node.raws.selector;
      node.selector = selector;
    }
    if (node.type === 'rule' || node.type === 'atrule') {
      // The final declaration in a block needs no semicolon.
      if (node.last?.type === 'decl') node.raws.semicolon = false;
      clearWhitespace(node, 'between');
      clearWhitespace(node, 'after');
    }
    // Leading whitespace in a custom property is not part of its value, but
    // an empty value must stay distinct from an invalid declaration.
    if (node.type === 'decl') {
      const value = compactValue(raw(node, 'value'));
      delete node.raws.value;
      node.value = value;
      if (/^\s*:\s*$/.test(node.raws.between ?? '') && value.trim()) {
        node.raws.between = ':';
      }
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
assert(fixtureOutput.includes('{.a + .b,.c:has(>input){'));
assert.equal(compactSelector('.a > .b ~ .c , .d .e:is( .f, .g )'), '.a>.b~.c,.d .e:is(.f,.g)');
assert.equal(compactSelector('[a="x > y"] [b="*"] [c="ok-1"] [d="1"] [e="\\""]'),
  '[a="x > y"] [b="*"] [c=ok-1] [d="1"] [e="\\""]');

assert.equal(compactValue('a, "b, c" rgb(0 0 6 / 10%) var(--x, 1px)'), 'a,"b, c" rgb(0 0 6/10%) var(--x,1px)');
assert.equal(compactValue('url("data:image/svg+xml,%3Csvg%3E%23")'), 'url("data:image/svg+xml,<svg>%23")');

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
