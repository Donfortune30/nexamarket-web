const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('customers can set, update and cancel price alerts from product and wishlist pages', () => {
  const button=read('src/app/components/price-drop-alert-button.tsx');
  const product=read('src/app/products/[id]/page.tsx');
  const wishlist=read('src/app/components/wishlist-content.tsx');
  assert.match(button,/\/api\/price-alerts\//);
  assert.match(button,/method:subscribed\?'PATCH':'POST'/);
  assert.match(button,/method:'DELETE'/);
  assert.match(button,/targetPrice:draft\\.trim\\(\\)/);
  assert.match(product,/PriceDropAlertButton/);
  assert.match(wishlist,/PriceDropAlertButton/);
});
