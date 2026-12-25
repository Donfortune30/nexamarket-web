const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('product detail presents a gallery, seller details, quantity and checkout actions', () => {
  const page = read('src/app/products/[id]/page.tsx');
  const panel = read('src/app/components/product-purchase-panel.tsx');
  const styles = read('src/app/globals.css');
  assert.match(page, /ProductPurchasePanel/);
  assert.match(page, /Sold by/);
  assert.match(page, /Product details/);
  assert.match(panel, /nexa-product-gallery/);
  assert.match(panel, /nexa-gallery-count/);
  assert.match(panel, /nexa-product-thumbnails/);
  assert.match(panel, /Quantity/);
  assert.match(panel, /Buy now/);
  assert.match(panel, /Add to cart/);
  assert.match(panel, /add\(product, safeQuantity\)/);
  assert.match(panel, /router\.push\('\/checkout'\)/);
  assert.match(styles, /\.nexa-product-detail/);
  assert.match(styles, /\.nexa-purchase-actions/);
  assert.match(styles, /@media\(max-width:760px\)/);
});
