const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('storefront pages publish canonical social metadata and verified seller structured data', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src/app/stores/[slug]/page.tsx'), 'utf8');
  assert.ok(source.includes('export async function generateMetadata'));
  assert.ok(source.includes('alternates: { canonical }'));
  assert.ok(source.includes('openGraph:'));
  assert.ok(source.includes('twitter:'));
  assert.ok(source.includes("'@type': 'Organization'"));
  assert.ok(source.includes("'@type': 'AggregateRating'"));
  assert.ok(source.includes('reputation.verifiedReviewCount > 0'));
  assert.ok(source.includes("robots: { index: false, follow: false }"));
});
