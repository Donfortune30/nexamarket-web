const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync('src/app/pages/[slug]/page.tsx', 'utf8');

test('published content page loads only through the public API and has SEO metadata', () => {
  assert.match(source, /\/api\/v1\/content\/pages\//);
  assert.match(source, /cache: 'no-store'/);
  assert.match(source, /generateMetadata/);
  assert.match(source, /alternates: \{ canonical:/);
  assert.match(source, /notFound\(\)/);
});

test('content is rendered as escaped React text and never injected as HTML', () => {
  assert.match(source, /paragraphs\.map\(/);
  assert.match(source, /whiteSpace: 'pre-wrap'/);
  assert.doesNotMatch(source, /dangerouslySetInnerHTML/);
});
