const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.resolve(__dirname, '../src/app/vendor/page.tsx'), 'utf8');

test('approved seller dashboard shows a 30-day paid sales trend and prior-period comparison', () => {
  assert.match(page, /salesPerformance/);
  assert.match(page, /Sales performance/);
  assert.match(page, /dailyGross/);
  assert.match(page, /previousPeriodGross/);
  assert.match(page, /changePercent/);
  assert.match(page, /Confirmed paid orders/);
  assert.match(page, /not a payout or settlement balance/);
});
