const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console/index.html'), 'utf8');

test('legacy non-NGN shipping rates are converted to NGN when edited, not resubmitted in their old currency', () => {
  assert.match(app, /shipping-currency'\)\.value='NGN'/);
  assert.match(app, /currency:\$\('shipping-currency'\)\.value/);
  assert.match(html, /id="shipping-currency" value="NGN" readonly/);
  assert.doesNotMatch(html, /<option value="(?:USD|GBP|EUR)">/);
});
