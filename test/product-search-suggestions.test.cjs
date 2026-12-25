const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('catalogue search provides debounced accessible product suggestions', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src/app/products/product-catalog.tsx'), 'utf8');
  assert.ok(source.includes('aria-autocomplete="list"'));
  assert.ok(source.includes('role="combobox"'));
  assert.ok(source.includes('role="listbox"'));
  assert.ok(source.includes('role="option"'));
  assert.ok(source.includes('new URLSearchParams({ q: term, page:'));
  assert.ok(source.includes('}, 250)'));
  assert.ok(source.includes("event.key === 'ArrowDown'"));
  assert.ok(source.includes("event.key === 'ArrowUp'"));
});

test('catalogue search suggestion dropdown has responsive styling', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src/app/globals.css'), 'utf8');
  assert.ok(css.includes('.catalog-search-suggestions'));
  assert.ok(css.includes('.catalog-suggestion-details'));
  assert.ok(css.includes('@media(max-width:560px)'));
});
