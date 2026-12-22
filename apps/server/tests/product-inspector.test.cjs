const test = require("node:test");
const assert = require("node:assert/strict");

const { inspectProduct } = require("../dist/shop/product-inspector.js");

const product = {
  name: "Verified engineering workbook",
  category: "Engineering",
  description: "A downloadable workbook with documented compatibility.",
  productType: "download",
  compatibility: ["Excel", "Windows"],
  limitations: ["Requires Excel desktop"],
  licenseSummary: "Personal use",
  sampleAvailable: true,
};

test("Product Inspector never returns strong_fit when customer requirements are under-specified", () => {
  const result = inspectProduct({ product });
  assert.notEqual(result.verdict, "strong_fit");
  assert.ok(result.missingRequirementFields.length >= 3);
  assert.ok(result.missingRequirementFields.includes("workload"));
  assert.ok(result.missingRequirementFields.includes("environment"));
  assert.ok(result.missingRequirementFields.includes("budget"));
});

test("Product Inspector requires at least three meaningful requirements for strong_fit", () => {
  const result = inspectProduct({
    product,
    usage: {
      workload: "Excel quantity takeoff",
      environment: "Windows desktop",
    },
  });
  assert.notEqual(result.verdict, "strong_fit");
  assert.equal(result.missingRequirementFields.length, 3);
});

test("Product Inspector can assess a sufficiently specified request", () => {
  const result = inspectProduct({
    product,
    usage: {
      workload: "Excel quantity takeoff",
      environment: "Windows desktop",
      frequency: "Daily",
      budget: 5000,
      mustHave: ["Excel"],
    },
  });
  assert.deepEqual(result.missingRequirementFields, []);
  assert.equal(result.verdict, "strong_fit");
});
