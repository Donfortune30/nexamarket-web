const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const nav = fs.readFileSync(path.join(__dirname, '..', 'src/app/components/global-mobile-nav.tsx'), 'utf8');

test('vendor mobile navigation remains vendor-specific outside /vendor routes', () => {
  assert.match(nav, /const items=role==='VENDOR'\?vendorItems:customerItems;/);
  assert.doesNotMatch(nav, /role==='VENDOR'&&pathname\.startsWith\('\/vendor'\)/);
  assert.match(nav, /const vendorItems=\[.*href:'\/account'/);
  assert.match(nav, /const customerItems=\[.*href:'\/wishlist'/);
});
