const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

test("Social Autopilot queues and lists posts only for their owner", async () => {
  const previousDir = process.env.SOCIAL_DATA_DIR;
  const previousEnabled = process.env.SOCIAL_AUTOPILOT_ENABLED;
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "dia-social-owner-"));
  process.env.SOCIAL_DATA_DIR = dataDir;
  process.env.SOCIAL_AUTOPILOT_ENABLED = "false";
  const modulePath = require.resolve("../dist/services/social-autopilot.service.js");
  delete require.cache[modulePath];
  try {
    const { enqueuePosts, listPosts } = require(modulePath);
    const [createdA, createdB] = await Promise.all([
      enqueuePosts("user-a", [{
        platform: "facebook",
        text: "Private post A",
        scheduledAt: new Date(Date.now() + 60_000).toISOString(),
      }]),
      enqueuePosts("user-b", [{
        platform: "facebook",
        text: "Private post B",
        scheduledAt: new Date(Date.now() + 60_000).toISOString(),
      }]),
    ]);
    const [postA] = createdA;
    const [postB] = createdB;

    assert.equal(createdA.length, 1);
    assert.equal(createdB.length, 1);
    assert.equal(postA.userId, "user-a");
    assert.equal(postB.userId, "user-b");
    assert.deepEqual((await listPosts("user-a")).map((post) => post.text), ["Private post A"]);
    assert.deepEqual((await listPosts("user-b")).map((post) => post.text), ["Private post B"]);
    assert.deepEqual(await listPosts("user-c"), []);
    await assert.rejects(() => enqueuePosts("", []), /valid owner/);
  } finally {
    delete require.cache[modulePath];
    if (previousDir === undefined) delete process.env.SOCIAL_DATA_DIR;
    else process.env.SOCIAL_DATA_DIR = previousDir;
    if (previousEnabled === undefined) delete process.env.SOCIAL_AUTOPILOT_ENABLED;
    else process.env.SOCIAL_AUTOPILOT_ENABLED = previousEnabled;
    await fs.rm(dataDir, { recursive: true, force: true });
  }
});

test("legacy ownerless Social Autopilot entries are not returned to any user", async () => {
  const previousDir = process.env.SOCIAL_DATA_DIR;
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "dia-social-legacy-"));
  process.env.SOCIAL_DATA_DIR = dataDir;
  const modulePath = require.resolve("../dist/services/social-autopilot.service.js");
  delete require.cache[modulePath];
  try {
    await fs.writeFile(path.join(dataDir, "social-autopilot.json"), JSON.stringify([
      { id: "legacy-1", platform: "facebook", text: "Legacy post", scheduledAt: new Date().toISOString(), status: "queued" },
    ]));
    const { listPosts } = require(modulePath);
    assert.deepEqual(await listPosts("user-a"), []);
  } finally {
    delete require.cache[modulePath];
    if (previousDir === undefined) delete process.env.SOCIAL_DATA_DIR;
    else process.env.SOCIAL_DATA_DIR = previousDir;
    await fs.rm(dataDir, { recursive: true, force: true });
  }
});
