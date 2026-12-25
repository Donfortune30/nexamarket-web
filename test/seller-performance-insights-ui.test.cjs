const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'src/app/vendor/page.tsx'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'src/app/globals.css'), 'utf8');

test('seller dashboard renders performance score, fulfilment, returns and ratings', () => {
  assert.match(page, /Seller performance/);
  assert.match(page, /performanceInsights\.score/);
  assert.match(page, /fulfilmentRatePercent/);
  assert.match(page, /returnRatePercent/);
  assert.match(page, /averageRating/);
  assert.match(page, /scoreNote/);
  assert.match(styles, /\.vendor-performance-insights/);
  assert.match(styles, /\.vendor-performance-grid/);
  assert.match(styles, /@media\(max-width:640px\)/);
});
