const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('product catalog exposes shareable price and in-stock filters', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src/app/products/product-catalog.tsx'), 'utf8');
  assert.ok(source.includes("params.set('minPrice', minPrice)"));
  assert.ok(source.includes("params.set('maxPrice', maxPrice)"));
  assert.ok(source.includes("params.set('inStockOnly', 'true')"));
  assert.ok(source.includes('Minimum price (NGN)'));
  assert.ok(source.includes('Maximum price (NGN)'));
  assert.ok(source.includes('In-stock products only'));
  assert.ok(source.includes('checked={inStockOnly}'));
});
