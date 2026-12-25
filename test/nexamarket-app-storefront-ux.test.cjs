const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('customer cart navigation displays the live item count', () => {
  const nav = read('src/app/components/global-mobile-nav.tsx');
  assert.match(nav, /useCart\(\)/);
  assert.match(nav, /cart-count-badge/);
  assert.match(nav, /count>0/);
  assert.match(nav, /desktop-cart-shortcut/);
});

test('cart has a clear checkout action when it contains items', () => {
  const cart = read('src/app/cart/page.tsx');
  assert.match(cart, /Proceed to Checkout/);
  assert.match(cart, /href="\/checkout"/);
  assert.match(cart, /items\.length === 0/);
});

test('checkout allows a saved address or a new address with radio controls', () => {
  const checkout = read('src/app/checkout/page.tsx');
  assert.match(checkout, /saved-address-options/);
  assert.match(checkout, /type="radio" name="deliveryAddress"/);
  assert.match(checkout, /Use a new address/);
  assert.match(checkout, /minDeliveryDays/);
  assert.match(checkout, /maxDeliveryDays/);
});

test('admin notices float and support navigation has a clear selected state', () => {
  const styles = read('admin-console/styles.css');
  const app = read('admin-console/app.js');
  assert.match(styles, /\.global-message\{position:fixed/);
  assert.match(styles, /admin-message-fade/);
  assert.match(styles, /\.nav-group-toggle\{color:#e5edf8;font-weight:800/);
  assert.match(app, /group\.toggle\.classList\.toggle\('is-active',opening\)/);\n  assert.match(app, /const activeGroup=navGroups\.find/);
});

test('Android project builds a standalone NexaMarket WebView APK', () => {
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  const activity = read('android/app/src/main/java/com/nexamarket/app/MainActivity.java');
  const workflow = read('.github/workflows/android-debug-apk.yml');
  assert.match(manifest, /android:label="@string\/app_name"/);
  assert.match(activity, /WebView/);
  assert.match(activity, /nexamarket-web\.onrender\.com/);
  assert.match(activity, /webView\.goBack\(\)/);
  assert.match(workflow, /:app:assembleDebug/);
  assert.match(workflow, /app-debug\.apk/);
});
