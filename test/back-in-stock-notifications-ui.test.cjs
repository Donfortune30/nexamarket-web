const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('out-of-stock product pages offer a customer-controlled restock alert', () => {
  const page = read('src/app/products/[id]/page.tsx');
  const button = read('src/app/products/[id]/back-in-stock-button.tsx');
  assert.match(page, /product\.stock <= 0 && <BackInStockButton/);
  assert.match(button, /Notify me when available/);
  assert.match(button, /Cancel restock alert/);
  assert.match(button, /Sign in for restock alert/);
});

test('restock alert proxy authenticates GET, subscribe and unsubscribe requests', () => {
  const route = read('src/app/api/products/[id]/back-in-stock/route.ts');
  assert.match(route, /nexa_session/);
  assert.match(route, /Authorization/);
  assert.match(route, /export async function GET/);
  assert.match(route, /export async function POST/);
  assert.match(route, /export async function DELETE/);
  assert.match(route, /\/api\/v1\/products/);
});
