const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveKhaltiApiBaseUrl } = require("../dist/payments/khalti-config.js");

test("production requires an explicit Khalti API base URL", () => {
  assert.equal(resolveKhaltiApiBaseUrl({ NODE_ENV: "production" }), undefined);
  assert.equal(resolveKhaltiApiBaseUrl({ NODE_ENV: "production", KHALTI_API_BASE_URL: "https://khalti.com/api/v2" }), "https://khalti.com/api/v2");
  assert.equal(resolveKhaltiApiBaseUrl({ NODE_ENV: "production", KHALTI_API_BASE_URL: "https://dev.khalti.com/api/v2" }), undefined);
});

test("development defaults to the Khalti sandbox", () => {
  assert.equal(resolveKhaltiApiBaseUrl({ NODE_ENV: "development" }), "https://dev.khalti.com/api/v2");
});

test("Khalti API URL rejects untrusted hosts, insecure transport and URL decorations", () => {
  for (const value of [
    "http://khalti.com/api/v2",
    "https://evil.example/api/v2",
    "https://dev.khalti.com/other",
    "https://user:pass@khalti.com/api/v2",
    "https://khalti.com/api/v2?redirect=https://evil.example",
    "https://khalti.com/api/v2#fragment",
    "https://khalti.com:8443/api/v2",
  ]) {
    assert.equal(resolveKhaltiApiBaseUrl({ NODE_ENV: "production", KHALTI_API_BASE_URL: value }), undefined, value);
  }
});
