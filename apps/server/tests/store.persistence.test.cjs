const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("application records survive reloading the store module", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-store-test-"));
  const dataFile = path.join(directory, "store.json");
  process.env.DATA_FILE = dataFile;

  const modulePath = require.resolve("../dist/data/store.js");
  delete require.cache[modulePath];
  const store = require(modulePath);

  const user = store.createUser({
    name: "Persistence Test",
    email: "persist@example.test",
    password: "hashed-password",
  });
  const attempt = store.createAttempt({
    userId: user.id,
    quizId: "quiz_1",
    score: 1,
    totalQuestions: 1,
    percentage: 100,
    passed: true,
  });
  const document = store.createUploadedDocument({
    filename: "fixture.pdf",
    originalName: "fixture.pdf",
    mimeType: "application/pdf",
    size: 123,
    url: "/uploads/fixture.pdf",
    ownerUserId: user.id,
  });

  delete require.cache[modulePath];
  const reloaded = require(modulePath);

  assert.equal(reloaded.findUserByEmail("PERSIST@example.test")?.id, user.id);
  assert.equal(reloaded.attempts.find((item) => item.id === attempt.id)?.percentage, 100);
  assert.equal(reloaded.getUploadedDocumentById(document.id)?.originalName, "fixture.pdf");
  assert.equal(reloaded.getUploadedDocumentById(document.id)?.ownerUserId, user.id);
  assert.equal(reloaded.getUploadedDocumentByIdForUser(document.id, user.id)?.id, document.id);
  assert.equal(reloaded.getUploadedDocumentByIdForUser(document.id, "another-user"), undefined);

  delete require.cache[modulePath];
  delete process.env.DATA_FILE;
  fs.rmSync(directory, { recursive: true, force: true });
  t.after(() => {
    delete require.cache[modulePath];
    delete process.env.DATA_FILE;
    fs.rmSync(directory, { recursive: true, force: true });
  });
});
