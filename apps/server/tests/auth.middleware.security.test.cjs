const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

function responseRecorder() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
}

test("requireAuth rejects signed JWTs without a stable user id", () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-at-least-32-bytes-for-auth-tests";
  const middlewarePath = require.resolve("../dist/middleware/auth.middleware.js");
  delete require.cache[middlewarePath];
  try {
    const { requireAuth } = require(middlewarePath);
    for (const payload of ["legacy-string-subject", { email: "no-id@example.test" }, { id: "" }]) {
      const req = { headers: { authorization: `Bearer ${jwt.sign(payload, process.env.JWT_SECRET)}` } };
      const res = responseRecorder();
      let nextCalled = false;
      requireAuth(req, res, () => { nextCalled = true; });
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, { message: "Invalid token" });
      assert.equal(nextCalled, false);
    }
  } finally {
    delete require.cache[middlewarePath];
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("requireAuth accepts a signed JWT with a non-empty user id", () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-at-least-32-bytes-for-auth-tests";
  const middlewarePath = require.resolve("../dist/middleware/auth.middleware.js");
  delete require.cache[middlewarePath];
  try {
    const { requireAuth } = require(middlewarePath);
    const token = jwt.sign({ id: "user-a", email: "a@example.test" }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = responseRecorder();
    let nextCalled = false;
    requireAuth(req, res, () => { nextCalled = true; });
    assert.equal(nextCalled, true);
    assert.equal(req.user.id, "user-a");
  } finally {
    delete require.cache[middlewarePath];
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});
