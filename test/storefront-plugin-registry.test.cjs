const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const route = fs.readFileSync('src/app/api/storefront/plugins/route.ts', 'utf8');

test('storefront plugin registry proxy uses API base URL and returns no-store metadata', () => {
  assert.match(route, /\/api\/v1\/storefront\/plugins/);
  assert.match(route, /getApiBaseUrl\(\)/);
  assert.match(route, /cache: 'no-store'/);
  assert.match(route, /AbortSignal\.timeout\(6000\)/);
  assert.match(route, /Array\.isArray\(\(data as \{ plugins\?: unknown \}\)\.plugins\)/);
  assert.match(route, /plugins: \[\]/);
});
