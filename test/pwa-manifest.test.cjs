const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = fs.readFileSync(path.join(root, 'src/app/manifest.ts'), 'utf8');
const icon = fs.readFileSync(path.join(root, 'public/nexamarket-icon.svg'), 'utf8');
const layout = fs.readFileSync(path.join(root, 'src/app/layout.tsx'), 'utf8');
const prompt = fs.readFileSync(path.join(root, 'src/app/components/app-install-prompt.tsx'), 'utf8');

test('marketplace has a standalone install manifest and branded scalable icon', () => {
  assert.match(manifest, /display:\s*'standalone'/);
  assert.match(manifest, /start_url:\s*'\/'/);
  assert.match(manifest, /src:\s*'\/nexamarket-icon\.svg'/);
  assert.match(icon, /<svg[\s\S]*viewBox="0 0 512 512"/);
  assert.match(layout, /manifest:\s*'\/manifest\.webmanifest'/);
  assert.match(layout, /<AppInstallPrompt\s*\/>/);
});

test('install prompt supports browser installation and iOS home-screen guidance', () => {
  assert.match(prompt, /beforeinstallprompt/);
  assert.match(prompt, /appinstalled/);
  assert.match(prompt, /Add to Home Screen/);
  assert.match(prompt, /display-mode:\s*standalone/);
});
