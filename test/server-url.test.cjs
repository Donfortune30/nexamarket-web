const assert = require('node:assert/strict');
const { test } = require('node:test');
const { parseRequestUrl } = require('../server-url.cjs');

test('request URL parser preserves path, encoded values, and repeated query keys', () => {
  const parsed = parseRequestUrl('/products/search?q=desk%20lamp&tag=home&tag=sale');

  assert.equal(parsed.pathname, '/products/search');
  assert.equal(parsed.path, '/products/search?q=desk%20lamp&tag=home&tag=sale');
  assert.equal(parsed.query.q, 'desk lamp');
  assert.deepEqual(parsed.query.tag, ['home', 'sale']);
  assert.equal(parsed.search, '?q=desk%20lamp&tag=home&tag=sale');
});

test('request URL parser defaults an empty request target to the root path', () => {
  const parsed = parseRequestUrl('');

  assert.equal(parsed.pathname, '/');
  assert.equal(parsed.path, '/');
  assert.equal(Object.keys(parsed.query).length, 0);
});
