const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

function responseRecorder() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
}

test("results list returns only attempts owned by the authenticated user", async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-results-test-"));
  const previousDataFile = process.env.DATA_FILE;
  process.env.DATA_FILE = path.join(directory, "store.json");

  const storePath = require.resolve("../dist/data/store.js");
  const controllerPath = require.resolve("../dist/controllers/result.controller.js");
  delete require.cache[storePath];
  delete require.cache[controllerPath];

  try {
    const store = require(storePath);
    const { listAttempts, getAttemptById } = require(controllerPath);
    const own = store.createAttempt({
      userId: "user-a", quizId: "quiz_1", score: 8,
      totalQuestions: 10, percentage: 80, passed: true,
    });
    store.createAttempt({
      userId: "user-b", quizId: "quiz_1", score: 2,
      totalQuestions: 10, percentage: 20, passed: false,
    });

    const listResponse = responseRecorder();
    await listAttempts({ user: { id: "user-a" } }, listResponse);
    assert.equal(listResponse.statusCode, 200);
    assert.deepEqual(listResponse.body.map((attempt) => attempt.id), [own.id]);

    const ownResponse = responseRecorder();
    await getAttemptById({ user: { id: "user-a" }, params: { attemptId: own.id } }, ownResponse);
    assert.equal(ownResponse.statusCode, 200);
    assert.equal(ownResponse.body.id, own.id);

    const foreignResponse = responseRecorder();
    await getAttemptById({ user: { id: "user-a" }, params: { attemptId: store.attempts[1].id } }, foreignResponse);
    assert.equal(foreignResponse.statusCode, 404);
    assert.deepEqual(foreignResponse.body, { message: "Attempt not found" });

    const unauthenticatedResponse = responseRecorder();
    await listAttempts({ user: undefined }, unauthenticatedResponse);
    assert.equal(unauthenticatedResponse.statusCode, 401);
  } finally {
    delete require.cache[controllerPath];
    delete require.cache[storePath];
    if (previousDataFile === undefined) delete process.env.DATA_FILE;
    else process.env.DATA_FILE = previousDataFile;
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
