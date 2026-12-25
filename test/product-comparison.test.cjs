const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('product comparison persists at most four product IDs without storing customer data', () => {
  const provider = fs.readFileSync(path.join(__dirname, '..', 'src/app/components/product-compare-context.tsx'), 'utf8');
  assert.ok(provider.includes('MAX_COMPARE_PRODUCTS = 4'));
  assert.ok(provider.includes("nexamarket:product-compare:v1"));
  assert.ok(provider.includes('window.localStorage'));
  assert.ok(provider.includes('slice(0, MAX_COMPARE_PRODUCTS)'));
  const compareButton = fs.readFileSync(path.join(__dirname, '..', 'src/app/components/product-compare-button.tsx'), 'utf8');
  assert.ok(compareButton.includes('Compare up to 4 products at a time'));
});

test('comparison controls are available from product cards and product details', () => {
  const catalog = fs.readFileSync(path.join(__dirname, '..', 'src/app/products/product-catalog.tsx'), 'utf8');
  const detail = fs.readFileSync(path.join(__dirname, '..', 'src/app/products/[id]/page.tsx'), 'utf8');
  assert.ok(catalog.includes('<ProductCompareButton productId={product.id} />'));
  assert.ok(detail.includes('<ProductCompareButton productId={product.id} />'));
});

test('comparison page fetches current public product details and presents key differences', () => {
  const workspace = fs.readFileSync(path.join(__dirname, '..', 'src/app/compare/compare-workspace.tsx'), 'utf8');
  const layout = fs.readFileSync(path.join(__dirname, '..', 'src/app/layout.tsx'), 'utf8');
  assert.ok(workspace.includes('/api/products/'));
  assert.ok(workspace.includes('Compare'));
  assert.ok(workspace.includes('Availability'));
  assert.ok(workspace.includes('Verified reviews'));
  assert.ok(workspace.includes('setLoading(false)'));
  assert.ok(layout.includes('<ProductCompareProvider>'));
  assert.ok(layout.includes('<ProductCompareTray />'));
});
