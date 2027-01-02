const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const sourcePath = path.join(__dirname, "..", "app", "build", "page.tsx");
const source = fs.readFileSync(sourcePath, "utf8");

test("Build Studio preview keeps scripts inside a sandbox without same-origin access", () => {
  assert.match(source, /<iframe[^>]*sandbox="allow-scripts"/);
  assert.doesNotMatch(source, /<iframe[^>]*sandbox="[^"]*allow-same-origin/);
});

test("Build Studio preview blocks network, forms, plugins and remote resources by default", () => {
  assert.match(source, /default-src \\'none\\'/);
  assert.match(source, /connect-src \\'none\\'/);
  assert.match(source, /form-action \\'none\\'/);
  assert.match(source, /object-src \\'none\\'/);
  assert.match(source, /base-uri \\'none\\'/);
});

test("preview messages are accepted only from the active preview frame", () => {
  assert.match(source, /event\.source !== frame\.contentWindow/);
  assert.match(source, /data\.channel !== 'dia4ai-preview'/);
  assert.match(source, /data\.type === 'error' && typeof data\.message === 'string'/);
});

test("error handlers are injected before user HTML scripts and success is reported only without earlier errors", () => {
  assert.match(source, /window\.addEventListener\("error"/);
  assert.match(source, /window\.addEventListener\("unhandledrejection"/);
  assert.match(source, /previewPolicy \+ previewErrorBootstrap/);
  assert.match(source, /if \(!window\.__diaPreviewHasError\) parent\.postMessage\(\{ channel: "dia4ai-preview", type: "ready" \}/);
  assert.match(source, /setPreviewStatus\('Preview loaded successfully\./);
});
