const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console', 'index.html'), 'utf8');

test('Admin inventory reconciliation explains missing, duplicate and quantity-mismatched reservations', () => {
  for (const issue of [
    'MISSING_STOCK_RESERVATION_MOVEMENT',
    'DUPLICATE_STOCK_RESERVATION_MOVEMENTS',
    'STOCK_RESERVATION_QUANTITY_MISMATCH',
  ]) {
    assert.ok(app.includes(issue), 'missing issue renderer for ' + issue);
  }
  assert.match(app, /Ordered:.*item\.orderedQuantity/);
  assert.match(app, /Reserved:.*item\.recordedQuantity/);
  assert.match(app, /Movement records:.*item\.movementCount/);
  assert.match(app, /inventory integrity findings on this page/);
  assert.match(html, /missing, duplicate or quantity-mismatched stock reservation records/);
  assert.match(html, /This report never changes stock or order status/);
});
