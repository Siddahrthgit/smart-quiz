const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("marketplace migration seeds extensible categories and custom requests are private", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-marketplace-test-"));
  const previous = process.env.DATA_FILE;
  process.env.DATA_FILE = path.join(directory, "store.sqlite");
  const storePath = require.resolve("../dist/data/store.js");
  const repositoryPath = require.resolve("../dist/services/project-marketplace.repository.js");
  delete require.cache[storePath];
  delete require.cache[repositoryPath];
  const store = require(storePath);
  const repository = require(repositoryPath);
  const owner = store.createUser({ name: "Project Owner", email: "owner@market.test", password: "hashed" });
  const other = store.createUser({ name: "Other User", email: "other@market.test", password: "hashed" });

  const categories = repository.listMarketplaceCategories();
  assert.ok(categories.some((item) => item.slug === "mep"));
  assert.ok(categories.some((item) => item.slug === "other-field"));

  const request = repository.createCustomProjectRequest({
    requesterUserId: owner.id, workspaceId: owner.id, title: "Custom robotics prototype",
    field: "Robotics", brief: "Design a small educational robotics prototype.",
    deliverables: ["CAD model", "Bill of materials"], preferredFormats: ["STEP", "PDF"],
  });
  assert.equal(request.status, "submitted");
  assert.equal(repository.getCustomProjectRequest(request.id, owner.id).title, "Custom robotics prototype");
  assert.equal(repository.getCustomProjectRequest(request.id, other.id), undefined);
  assert.equal(repository.listCustomProjectRequests(owner.id).length, 1);
  assert.equal(repository.listCustomProjectRequests(other.id).length, 0);

  const migrationRows = store.getDatabase().prepare("SELECT version FROM schema_migrations ORDER BY version").all();
  assert.deepEqual(migrationRows.map((row) => row.version), [1, 2]);

  delete require.cache[repositoryPath];
  delete require.cache[storePath];
  if (previous === undefined) delete process.env.DATA_FILE; else process.env.DATA_FILE = previous;
  fs.rmSync(directory, { recursive: true, force: true });
  t.after(() => {
    delete require.cache[repositoryPath];
    delete require.cache[storePath];
    if (previous === undefined) delete process.env.DATA_FILE; else process.env.DATA_FILE = previous;
    fs.rmSync(directory, { recursive: true, force: true });
  });
});
