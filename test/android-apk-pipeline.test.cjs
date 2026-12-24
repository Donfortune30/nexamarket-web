const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

test('Android app remains a native WebView app and identifies NexaMarket', () => {
  const activity = fs.readFileSync(path.join(root, 'android/app/src/main/java/com/nexamarket/app/MainActivity.java'), 'utf8');
  const manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  assert.match(activity, /new WebView\(this\)/);
  assert.match(activity, /webView\.loadUrl\(HOME\)/);
  assert.match(activity, /webView\.canGoBack\(\)/);
  assert.match(activity, /Color\.rgb\(40,85,166\)/);
  assert.match(manifest, /android:label="@string\/app_name"/);
});

test('Android APK release pipeline rebuilds after storefront changes and publishes integrity metadata', () => {
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/android-debug-apk.yml'), 'utf8');
  assert.match(workflow, /'src\/\*\*'/);
  assert.match(workflow, /'public\/\*\*'/);
  assert.match(workflow, /:app:assembleDebug/);
  assert.ok(workflow.includes('cd release && sha256sum nexamarket-app-debug.apk > SHA256SUMS.txt'));
  assert.match(workflow, /name: nexamarket-app-debug-v1\.0\.1/);
  assert.match(workflow, /release\/BUILD-INFO\.txt/);
});
