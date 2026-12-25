const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, '../src/app/products/[id]/page.tsx'), 'utf8');
const detailProxy = fs.readFileSync(path.join(__dirname, '../src/app/api/products/[id]/route.ts'), 'utf8');
const catalogue = fs.readFileSync(path.join(__dirname, '../src/app/api/products/route.ts'), 'utf8');

test('product detail resolves IDs through the same public catalogue as product listings', () => {
  assert.match(page, /PUBLIC_CATALOGUE_URL/);
  assert.match(page, /url\.searchParams\.set\('id', id\)/);
  assert.match(page, /data as \{ item\?: unknown \}/);
  assert.match(page, /return item as ProductSeoRecord/);
  assert.doesNotMatch(page, /api\/v1\/products\/\$\{encodeURIComponent\(id\)\}/);
  assert.match(detailProxy, /searchParams\.set\('id', id\)/);
  assert.match(detailProxy, /'item' in data/);
  assert.match(catalogue, /public-catalogue/);
});
