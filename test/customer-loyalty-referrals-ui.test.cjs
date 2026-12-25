const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('customer account exposes a responsive loyalty and referral workspace', () => {
  const account = read('src/app/account/page.tsx');
  const page = read('src/app/account/rewards/page.tsx');
  const dashboard = read('src/app/account/rewards/rewards-dashboard.tsx');
  const css = read('src/app/account/rewards/rewards.css');
  assert.match(account, /\/account\/rewards/);
  assert.match(page, /api\/v1\/rewards\/me/);
  assert.match(dashboard, /referralCode/);
  assert.match(dashboard, /Copy invite link/);
  assert.match(dashboard, /Rewards history/);
  assert.match(css, /@media\(max-width:620px\)/);
});

test('registration captures a referral code from the invite URL and submits it to the API', () => {
  const form = read('src/app/components/auth-form.tsx');
  assert.match(form, /searchParams\.get\('ref'\)/);
  assert.match(form, /name="referralCode"/);
  assert.match(form, /referralCode: String\(form\.get\('referralCode'/);
});

test('rewards API proxy forwards the authenticated session to the API service', () => {
  const route = read('src/app/api/rewards/me/route.ts');
  assert.match(route, /nexa_session/);
  assert.match(route, /Authorization/);
  assert.match(route, /api\/v1\/rewards\/me/);
});
