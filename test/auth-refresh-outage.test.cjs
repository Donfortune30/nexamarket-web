const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const middleware = fs.readFileSync(path.join(__dirname, '..', 'middleware.ts'), 'utf8');

test('middleware clears a session only after an explicit invalid-refresh response', () => {
  assert.match(middleware, /if \(upstream\.status === 401\)/);
  const invalidTokenBranch = middleware.slice(
    middleware.indexOf('if (upstream.status === 401)'),
    middleware.indexOf('if (!upstream.ok || !data.accessToken')
  );
  assert.match(invalidTokenBranch, /nexa_session/);
  assert.match(invalidTokenBranch, /nexa_refresh/);
});

test('transient API failures preserve existing session cookies', () => {
  const transientBranch = middleware.slice(
    middleware.indexOf('if (!upstream.ok || !data.accessToken'),
    middleware.indexOf('const response = NextResponse.next();', middleware.indexOf('if (!upstream.ok || !data.accessToken'))
  );
  assert.doesNotMatch(transientBranch, /cookies\.set/);
  assert.match(middleware, /catch \{\s*return NextResponse\.next\(\);/);
});
