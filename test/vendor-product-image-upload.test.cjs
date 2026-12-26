const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const manager = fs.readFileSync(
  path.resolve(__dirname, '../src/app/vendor/products/vendor-products-manager.tsx'),
  'utf8',
);

test('seller photo uploads enforce the 3-to-6 photo limit', () => {
  assert.match(manager, /files\.length < 3 \|\| files\.length > 6/);
  assert.match(manager, /Add at least 3 and no more than 6 product photos/);
});

test('all selected photos are validated before any signed upload URL is requested', () => {
  const validator = manager.indexOf('files.some(imageFile => !allowedImageTypes.includes(imageFile.type))');
  const sizeCheck = manager.indexOf('files.some(imageFile => imageFile.size <= 0 || imageFile.size > maxImageSize)');
  const signedUrlRequest = manager.indexOf("fetch('/api/vendor/product-image-upload'");
  assert.ok(validator >= 0 && sizeCheck > validator, 'type and size checks should both exist');
  assert.ok(signedUrlRequest > sizeCheck, 'signed URL requests must happen after all local validation');
  assert.match(manager, /image\/jpeg/);
  assert.match(manager, /image\/png/);
  assert.match(manager, /image\/webp/);
  assert.match(manager, /image\/avif/);
  assert.match(manager, /5 \* 1024 \* 1024/);
});

test('create and replace-photo flows share the same upload validation', () => {
  assert.match(manager, /payload\.images = await uploadProductImages\(files\)/);
  assert.match(manager, /if \(files\.length\) payload\.images = await uploadProductImages\(files\)/);
});
