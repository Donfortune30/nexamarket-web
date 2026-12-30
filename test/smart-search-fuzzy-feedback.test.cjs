const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync('src/app/products/product-catalog.tsx', 'utf8');

test('catalogue explains when fuzzy search fallback results are shown', () => {
  assert.match(source, /searchMode\?: 'EXACT' \| 'FUZZY_FALLBACK'/);
  assert.match(source, /setSearchMode\(data\.searchMode === 'FUZZY_FALLBACK' \? 'FUZZY_FALLBACK' : 'EXACT'\)/);
  assert.match(source, /No exact matches found\. Showing the closest product matches instead\./);
  assert.match(source, /role="status"/);
});
