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
    assert.throws(() => store.createSpreadsheet({ name: "Unauthorized", ownerUserId: owner.id, workspaceId: "workspace-b", sheets: [] }), /does not have access/);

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
    assert.equal(store.updateSpreadsheetRecord(created.id, owner.id, { workspaceId: "workspace-b" }), undefined);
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
  assert.equal(formula.evaluateFormulaCell([["=Z99"]], 0, 0), "#REF!");
  assert.equal(formula.evaluateFormulaCell([["=1+2*3"]], 0, 0), "7");
  assert.equal(formula.evaluateFormulaCell([["=(1+2)*3"]], 0, 0), "9");
  assert.equal(formula.evaluateFormulaCell([["=-2^2"]], 0, 0), "#ERROR!");
});


test("formula parser handles all required functions, strings, empty cells and range errors", () => {
  const formula = require("../dist/spreadsheet/formula.js");
  const sheet = [
    ["2", "4", "text", "", "=SUM(A1:B1)", "=AVERAGE(A1:B1)", "=MIN(A1:B1)", "=MAX(A1:B1)", "=COUNT(A1:D1)", "=COUNTA(A1:D1)"],
    ["=IF(A1>1,\"greater, yes\",\"no\")", "=ROUND(12.345,2)", "=ABS(-9)", "=IF(FALSE,7,1)"],
  ];
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 4), "6");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 5), "3");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 6), "2");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 7), "4");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 8), "2");
  assert.equal(formula.evaluateFormulaCell(sheet, 0, 9), "3");
  assert.equal(formula.evaluateFormulaCell(sheet, 1, 0), "greater, yes");
  assert.equal(formula.evaluateFormulaCell(sheet, 1, 1), "12.35");
  assert.equal(formula.evaluateFormulaCell(sheet, 1, 2), "9");
  assert.equal(formula.evaluateFormulaCell(sheet, 1, 3), "1");
  assert.equal(formula.evaluateFormulaCell([["=SUM(A1:B2)"]], 0, 0), "#CYCLE!");
  assert.equal(formula.evaluateFormulaCell([["=SUM(A1:B1)"]], 0, 0), "#CYCLE!");
  assert.equal(formula.evaluateFormulaCell([["=SUM(A99:B99)"]], 0, 0), "#REF!");
  assert.equal(formula.evaluateFormulaCell([["=1+("]], 0, 0), "#ERROR!");
  assert.equal(formula.evaluateFormulaCell([["=IF(1=1,\"yes\",\"no\")"]], 0, 0), "yes");
});
