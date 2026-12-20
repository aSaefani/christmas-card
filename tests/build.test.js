const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const writes = new Map();
const virtualFs = { ...fs, mkdirSync() {}, writeFileSync: (path, value) => writes.set(path, value), copyFileSync: (from, to) => writes.set(to, fs.readFileSync(from)) };
function build(argument) {
  writes.clear();
  vm.runInNewContext(fs.readFileSync('build.js', 'utf8'), {
    require: name => { assert.equal(name, 'node:fs'); return virtualFs; },
    process: { argv: ['node', 'build.js', ...argument] },
    URL, Buffer, console: { log() {} }
  });
  return writes.get('dist/index.html');
}
const basic = build([]);
assert.equal(basic, writes.get('dist/sepucuk-natal.html'));
assert.ok(!basic.includes('<script src=') && !basic.includes('href="styles.css"'));
assert.ok(basic.includes('id="reveal-dialog"') && basic.includes('id="name-stars"'));
assert.ok(writes.has('dist/share-preview.webp'));
for (const icon of ['favicon.ico', 'favicon.svg', 'favicon-16.png', 'apple-touch-icon.png']) {
  const rel = icon.startsWith('apple') ? 'apple-touch-icon' : 'icon';
  assert.ok(basic.includes('rel="' + rel + '" href="' + icon + '"'));
  assert.deepEqual(writes.get('dist/' + icon), fs.readFileSync(icon));
}
const hosted = build(['--site=https://example.invalid/christmas/']);
assert.ok(hosted.includes('content="https://example.invalid/christmas/share-preview.webp"'));
assert.ok(hosted.includes('rel="canonical" href="https://example.invalid/christmas/"'));
assert.throws(() => build(['--site=http://example.invalid/']));
assert.throws(() => build(['--site=https://user:secret@example.invalid/']));
console.log('PASS: standalone HTML, default entry, preview asset, absolute social metadata, and invalid URL rejection.');
