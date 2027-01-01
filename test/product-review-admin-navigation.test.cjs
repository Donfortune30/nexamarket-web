const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('single product review section has independent rating, form and review-card styling', () => {
  const component = read('src/app/components/product-review-section.tsx');
  const styles = read('src/app/globals.css');
  assert.match(component, /className="product-rating-summary"/);
  assert.match(component, /className="product-rating-picker"/);
  assert.match(component, /className="product-review-card"/);
  assert.match(styles, /\.product-detail\{[^}]*padding-top:[^}]*padding-bottom:/);
  assert.match(styles, /\.product-rating-summary\{[^}]*border:/);
  assert.match(styles, /\.product-rating-stars button\.is-selected/);
  assert.match(styles, /\.product-review-card\{[^}]*border:[^}]*border-radius:/);
});

test('admin payment workspaces are grouped under an expandable Payment section', () => {
  const html = read('admin-console/index.html');
  const app = read('admin-console/app.js');
  for (const page of ['payments', 'payment-gateways', 'payouts', 'ledger']) assert.match(html, new RegExp('data-page="' + page + '"'));
  assert.match(html, /id="payment-nav-toggle"[^>]*aria-controls="payment-nav-menu"/);
  assert.match(html, /id="payment-nav-menu" hidden/);
  assert.match(app, /payment:\['payments','payment-gateways','payouts','ledger'\]/);
  assert.match(app, /navGroups\.forEach\(group=>group\.toggle\.addEventListener/);
});

test('admin navigation keeps operational modules grouped and opens the active group', () => {
  const html = read('admin-console/index.html');
  const app = read('admin-console/app.js');
  for (const group of ['catalog', 'vendors', 'orders', 'support', 'growth']) {
    assert.match(html, new RegExp('id="' + group + '-nav-group"'));
    assert.match(html, new RegExp('id="' + group + '-nav-menu"'));
  }
  assert.match(app, /closeAllNavGroups\(activeGroup\)/);
  assert.match(app, /activeGroup\.menu\.hidden=false/);
});
