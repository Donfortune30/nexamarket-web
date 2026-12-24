const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

test('storefront primary actions use royal blue with white text', () => {
  const css = fs.readFileSync(path.join(root, 'src/app/globals.css'), 'utf8');
  assert.match(css, /--nexa-primary:#2855A6/);
  assert.match(css, /\.add-to-cart-button[\s\S]*?background-color:var\(--nexa-primary\);color:#fff/);
  assert.match(css, /\.auth-form button[\s\S]*?background-color:var\(--nexa-primary\);color:#fff/);
});

test('Admin Console primary actions use royal blue with white text', () => {
  const css = fs.readFileSync(path.join(root, 'admin-console/styles.css'), 'utf8');
  assert.match(css, /--blue:#2855A6;--blue2:#1F4387/);
  assert.match(css, /\.primary-button,\.action-button:not\(\.danger\)\{background:#2855A6;color:#fff\}/);
});
