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


test("TikTok submission stays processing until the platform confirms publication", async (t) => {
  const previousDir = process.env.SOCIAL_DATA_DIR;
  const previousEnabled = process.env.SOCIAL_AUTOPILOT_ENABLED;
  const previousTikTokToken = process.env.TIKTOK_ACCESS_TOKEN;
  const previousFetch = global.fetch;
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "dia-social-tiktok-"));
  process.env.SOCIAL_DATA_DIR = dataDir;
  process.env.SOCIAL_AUTOPILOT_ENABLED = "true";
  process.env.TIKTOK_ACCESS_TOKEN = "test-token";
  global.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ data: { publish_id: "publish-123" }, error: { code: "ok" } }),
  });
  const modulePath = require.resolve("../dist/services/social-autopilot.service.js");
  delete require.cache[modulePath];
  t.after(async () => {
    global.fetch = previousFetch;
    if (previousDir === undefined) delete process.env.SOCIAL_DATA_DIR; else process.env.SOCIAL_DATA_DIR = previousDir;
    if (previousEnabled === undefined) delete process.env.SOCIAL_AUTOPILOT_ENABLED; else process.env.SOCIAL_AUTOPILOT_ENABLED = previousEnabled;
    if (previousTikTokToken === undefined) delete process.env.TIKTOK_ACCESS_TOKEN; else process.env.TIKTOK_ACCESS_TOKEN = previousTikTokToken;
    delete require.cache[modulePath];
    await fs.rm(dataDir, { recursive: true, force: true });
  });
  const { enqueuePosts, publishDuePosts, listPosts, getSocialStatus } = require(modulePath);
  await enqueuePosts("user-a", [{
    platform: "tiktok",
    text: "A scheduled video",
    mediaUrl: "https://media.example.test/video.mp4",
    scheduledAt: new Date(Date.now() - 1000).toISOString(),
  }]);
  const result = await publishDuePosts();
  assert.deepEqual(result, { attempted: 1, published: 0, processing: 1 });
  const [post] = await listPosts("user-a");
  assert.equal(post.status, "processing");
  assert.equal(post.externalId, "publish-123");
  assert.equal(getSocialStatus().platforms.youtube.supported, false);
});
