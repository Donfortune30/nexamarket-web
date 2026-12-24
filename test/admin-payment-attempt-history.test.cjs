const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Admin order oversight displays safe payment attempt history', () => {
  const app = fs.readFileSync(path.join(__dirname, '../admin-console/app.js'), 'utf8');
  assert.match(app, /const attempts=order\.payment\?\.attempts\|\|\[\]/);
  assert.match(app, /Payment attempts \('.*attempts\.length/);
  assert.match(app, /attempt\.providerRef/);
  assert.match(app, /attempt\.providerChannel/);
  assert.match(app, /attempt\.verifiedAt/);
  assert.match(app, /attemptHistory\+casesPanel/);
});
