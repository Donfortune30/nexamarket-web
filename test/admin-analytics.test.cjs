const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console/index.html'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'admin-console/styles.css'), 'utf8');

test('admin analytics page is navigable and requests server-side reports', () => {
  assert.match(app, /'overview','analytics','launch-readiness'/);
  assert.match(app, /if\(page==='analytics'\) loadAnalyticsReports\(\)/);
  assert.match(app, /api\('\/admin\/reports\/summary\?'/);
  assert.match(html, /id="page-analytics"/);
  assert.match(html, /data-page="analytics"/);
});

test('analytics reports expose date and ISO currency filters with CSV export', () => {
  assert.match(html, /id="analytics-from"/);
  assert.match(html, /id="analytics-to"/);
  assert.match(html, /id="analytics-currency"/);
  assert.match(html, /id="export-analytics"/);
  assert.match(app, /function analyticsCsvCell/);
  assert.match(app, /function exportAnalyticsCsv/);
});

test('analytics UI documents financial definitions and remains responsive', () => {
  assert.match(html, /Gross sales include successful payments only/);
  assert.match(styles, /@media\(max-width:900px\)\{\.analytics-grid/);
  assert.match(styles, /@media\(max-width:560px\)\{\.analytics-filters/);
});
