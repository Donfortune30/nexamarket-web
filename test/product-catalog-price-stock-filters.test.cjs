const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('product catalog exposes shareable price and in-stock filters', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src/app/products/product-catalog.tsx'), 'utf8');
  assert.ok(source.includes("params.set('minPrice', minPrice)"));
  assert.ok(source.includes("params.set('maxPrice', maxPrice)"));
  assert.ok(source.includes("params.set('inStockOnly', 'true')"));
  assert.ok(source.includes('Minimum price ({displayCurrency})'));
  assert.ok(source.includes('toBaseAmount(minPrice)'));
  assert.ok(source.includes('toBaseAmount(maxPrice)'));
  assert.ok(source.includes('Maximum price ({displayCurrency})'));
  assert.ok(source.includes('In-stock products only'));
  assert.ok(source.includes('checked={inStockOnly}'));

  const edgeFunction = fs.readFileSync(path.join(__dirname, '..', 'supabase/functions/public-catalogue/index.ts'), 'utf8');
  assert.ok(edgeFunction.includes('query.gte("price", minPrice)'));
  assert.ok(edgeFunction.includes('query.lte("price", maxPrice)'));
  assert.ok(edgeFunction.includes('query.gt("stock", 0)'));
  assert.ok(edgeFunction.includes('Minimum price cannot exceed maximum price.'));

  const preferences = fs.readFileSync(path.join(__dirname, '..', 'src/app/components/marketplace-preferences.tsx'), 'utf8');
  assert.ok(preferences.includes('displayCurrency: currency !=='));
  assert.ok(preferences.includes('return numeric / (rates[effectiveCurrency] || 1)'));
});
