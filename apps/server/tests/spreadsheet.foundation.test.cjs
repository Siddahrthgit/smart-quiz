const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("spreadsheet CRUD persists and is scoped to its owner", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-spreadsheet-store-"));
  const previousDataFile = process.env.DATA_FILE;
  process.env.DATA_FILE = path.join(directory, "store.json");
  const storePath = require.resolve("../dist/data/store.js");
  delete require.cache[storePath];

  try {
    const store = require(storePath);
    const owner = store.createUser({ name: "Owner", email: "owner@example.test", password: "hash" });
    const other = store.createUser({ name: "Other", email: "other@example.test", password: "hash" });
    store.ensureWorkspaceMembership(owner.id, "workspace-a", "owner");
    store.ensureWorkspaceMembership(other.id, "workspace-b", "owner");

    const created = store.createSpreadsheet({
      name: "Ledger",
      ownerUserId: owner.id,
      workspaceId: "workspace-a",
      sheets: [{ id: "sheet-1", name: "Ledger", rows: [["Item", "Amount"], ["Rent", "1200"]] }],
    });

    assert.equal(store.getSpreadsheetByIdForUser(created.id, owner.id).name, "Ledger");
    assert.equal(store.getSpreadsheetByIdForUser(created.id, other.id), undefined);
    assert.deepEqual(store.listSpreadsheetsForUser(other.id), []);

    const updated = store.updateSpreadsheetRecord(created.id, owner.id, {
      name: "Monthly ledger",
      sheets: [{ id: "sheet-1", name: "Ledger", rows: [["Item", "Amount"], ["Rent", "1250"]] }],
    });
    assert.equal(updated.version, 2);
    assert.equal(store.getSpreadsheetVersions(created.id, owner.id).length, 2);

    const duplicate = store.duplicateSpreadsheet(created.id, owner.id);
    assert.equal(duplicate.name, "Monthly ledger Copy");
    assert.equal(store.deleteSpreadsheet(duplicate.id, owner.id), true);
    assert.equal(store.getSpreadsheetByIdForUser(duplicate.id, owner.id), undefined);

    delete require.cache[storePath];
    const reloaded = require(storePath);
    assert.equal(reloaded.getSpreadsheetByIdForUser(created.id, owner.id).sheets[0].rows[1][1], "1250");
    assert.equal(reloaded.getSpreadsheetByIdForUser(created.id, other.id), undefined);
  } finally {
    delete require.cache[storePath];
    if (previousDataFile === undefined) delete process.env.DATA_FILE;
    else process.env.DATA_FILE = previousDataFile;
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("spreadsheet formula engine evaluates common calculations and recalculates dependencies", () => {
  const formulaPath = require.resolve("../dist/spreadsheet/formula.js");
  const formula = require(formulaPath);
  const sheet = [["5", "3", "=A1+B1", "=A1*B1", "=SUM(A1:B1)", "=IF(A1>4,\"High\",\"Low\")"]];

  assert.equal(formula.evaluateFormulaCell(sheet, 0, 2), "8");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 3), "15");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 4), "8");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 5), "High");
  sheet[0][0] = "7";
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 2), "10");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 5), "High");
});

test("formula engine returns useful invalid-input and circular-reference errors", () => {
  const formula = require("../dist/spreadsheet/formula.js");
  assert.equal(formula.evaluateFormulaCell([["=1/0"]], 0, 0), "#DIV/0!");
  assert.equal(formula.evaluateFormulaCell([["=BOGUS(1)"]], 0, 0), "#NAME?");
  assert.equal(formula.evaluateFormulaCell([["=B1"]], 0, 0), "#REF!");
  assert.equal(formula.evaluateFormulaCell([["=1+"]], 0, 0), "#ERROR!");
  assert.equal(formula.evaluateFormulaCell([["=A1"]], 0, 0), "#CYCLE!");
});
