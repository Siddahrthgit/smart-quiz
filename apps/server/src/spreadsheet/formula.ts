type FormulaValue = number | string | boolean | { kind: "range"; start: CellPosition; end: CellPosition };
type CellPosition = { row: number; col: number };
type Sheet = string[][];

const FORMULA_ERRORS = new Set(["#REF!", "#CYCLE!", "#DIV/0!", "#VALUE!", "#NAME?", "#ERROR!"]);

function columnLabel(index: number) {
  let value = index + 1;
  let label = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    value = Math.floor((value - 1) / 26);
  }
  return label;
}

function parseReference(reference: string): CellPosition | null {
  const trimmed = reference.trim().replace(/\$/g, "");
  if (!trimmed) return null;
  const match = /^([A-Za-z]+)([1-9]\d*)$/.exec(trimmed);
  if (!match) return null;
  let col = 0;
  for (const character of match[1].toUpperCase()) col = col * 26 + (character.charCodeAt(0) - 64);
  return { row: Number(match[2]) - 1, col: col - 1 };
}

function toNumber(value: FormulaValue | null | undefined): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return 0;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function coerceComparable(value: FormulaValue): number | string | boolean {
  if (typeof value === "number" || typeof value === "string" || typeof value === "boolean") return value;
  return "";
}

function asText(value: FormulaValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : String(value);
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return "";
}

function readCellValue(sheet: Sheet, row: number, col: number) {
  const cell = sheet[row]?.[col] ?? "";
  return typeof cell === "string" ? cell : "";
}

function resolveCellValue(sheet: Sheet, row: number, col: number, stack: Set<string>): FormulaValue {
  const address = `${columnLabel(col)}${row + 1}`;
  if (stack.has(address)) return "#CYCLE!";
  const raw = readCellValue(sheet, row, col);
  if (!raw.trim()) return "";
  if (!raw.trim().startsWith("=")) return raw;
  const next = new Set(stack).add(address);
  try {
    return evaluateFormulaExpression(raw.slice(1).trim(), sheet, next);
  } catch (error) {
    const message = error instanceof Error ? error.message : "#ERROR!";
    return FORMULA_ERRORS.has(message) ? message : "#ERROR!";
  }
}

function splitTopLevel(input: string, separator: string[]): string[] {
  const outputs: string[] = [];
  let current = "";
  let depth = 0;
  let quote: string | null = null;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (quote) {
      current += character;
      if (character === quote) quote = null;
      continue;
    }
    if (character === '"') {
      quote = character;
      current += character;
      continue;
    }
    if (character === "(") depth += 1;
    if (character === ")") depth = Math.max(0, depth - 1);
    const match = separator.find((token) => input.slice(index, index + token.length) === token && depth === 0);
    if (match && depth === 0) {
      outputs.push(current.trim());
      current = "";
      index += match.length - 1;
      continue;
    }
    current += character;
  }
  if (current.trim()) outputs.push(current.trim());
  return outputs.filter((value) => value.length > 0);
}

function rangeFromReference(startRef: string, endRef: string): { kind: "range"; start: CellPosition; end: CellPosition } | null {
  const start = parseReference(startRef);
  const end = parseReference(endRef);
  if (!start || !end) return null;
  return { kind: "range", start, end };
}

function collectRangeValues(range: { kind: "range"; start: CellPosition; end: CellPosition }, sheet: Sheet, stack: Set<string>): FormulaValue[] {
  const minRow = Math.min(range.start.row, range.end.row);
  const maxRow = Math.max(range.start.row, range.end.row);
  const minCol = Math.min(range.start.col, range.end.col);
  const maxCol = Math.max(range.start.col, range.end.col);
  const values: FormulaValue[] = [];
  for (let row = minRow; row <= maxRow; row += 1) {
    for (let col = minCol; col <= maxCol; col += 1) {
      values.push(resolveCellValue(sheet, row, col, stack));
    }
  }
  return values;
}

function applyFunction(name: string, args: FormulaValue[], sheet: Sheet, stack: Set<string>): FormulaValue {
  const flattened = args.flatMap((arg) => {
    if (arg && typeof arg === "object" && "kind" in arg && arg.kind === "range") {
      return collectRangeValues(arg, sheet, stack);
    }
    return [arg];
  });

  switch (name.toUpperCase()) {
    case "SUM": {
      return flattened.reduce<number>((total, value) => total + (toNumber(value) ?? 0), 0);
    }
    case "AVERAGE": {
      const values = flattened.map((value) => toNumber(value)).filter((value): value is number => value !== null);
      if (values.length === 0) return 0;
      return values.reduce((total, value) => total + value, 0) / values.length;
    }
    case "MIN": {
      const values = flattened.map((value) => toNumber(value)).filter((value): value is number => value !== null);
      return values.length ? Math.min(...values) : 0;
    }
    case "MAX": {
      const values = flattened.map((value) => toNumber(value)).filter((value): value is number => value !== null);
      return values.length ? Math.max(...values) : 0;
    }
    case "COUNT": {
      return flattened.filter((value) => toNumber(value) !== null).length;
    }
    case "COUNTA": {
      return flattened.filter((value) => value !== null && value !== "" && value !== undefined).length;
    }
    case "IF": {
      if (args.length < 3) throw new Error("#ERROR!");
      const condition = coerceComparable(args[0]);
      const flag = typeof condition === "boolean" ? condition : Boolean(toNumber(condition));
      return flag ? args[1] ?? "" : args[2] ?? "";
    }
    case "ROUND": {
      if (args.length === 0) throw new Error("#ERROR!");
      const value = toNumber(args[0]);
      if (value === null) throw new Error("#VALUE!");
      const digits = args[1] !== undefined ? (toNumber(args[1]) ?? 0) : 0;
      return Number(value.toFixed(Math.max(0, Math.trunc(digits))));
    }
    case "ABS": {
      const value = toNumber(args[0]);
      if (value === null) throw new Error("#VALUE!");
      return Math.abs(value);
    }
    default:
      throw new Error("#NAME?");
  }
}

function parseExpression(expression: string, sheet: Sheet, stack: Set<string>): FormulaValue {
  const normalized = expression.trim();
  if (!normalized) return "";

  const functionMatch = /^([A-Za-z]+)\s*\((.*)\)$/s.exec(normalized);
  if (functionMatch) {
    const name = functionMatch[1];
    const body = functionMatch[2].trim();
    const args = body ? splitTopLevel(body, [",", "]"]) : [];
    const parsedArgs = args.map((argument) => parseExpression(argument, sheet, stack));
    return applyFunction(name, parsedArgs, sheet, stack);
  }

  if (/^\d+(\.\d+)?$/.test(normalized)) return Number(normalized);
  if (/^".*"$/.test(normalized)) return normalized.slice(1, -1);

  const comparisonMatch = /^(.*?)(<=|>=|<>|=|<|>)(.*)$/s.exec(normalized);
  if (comparisonMatch) {
    const left = parseExpression(comparisonMatch[1].trim(), sheet, stack);
    const right = parseExpression(comparisonMatch[3].trim(), sheet, stack);
    const leftComparable = coerceComparable(left);
    const rightComparable = coerceComparable(right);
    const operator = comparisonMatch[2];
    if (operator === "=") return leftComparable === rightComparable;
    if (operator === "<>") return leftComparable !== rightComparable;
    if (operator === "<") return leftComparable < rightComparable;
    if (operator === ">") return leftComparable > rightComparable;
    if (operator === "<=") return leftComparable <= rightComparable;
    if (operator === ">=") return leftComparable >= rightComparable;
    return false;
  }

  const rangeMatch = /^([A-Za-z]+\d+):([A-Za-z]+\d+)$/i.exec(normalized);
  if (rangeMatch) {
    const range = rangeFromReference(rangeMatch[1], rangeMatch[2]);
    if (!range) throw new Error("#REF!");
    return range;
  }

  const reference = parseReference(normalized);
  if (reference) {
    return resolveCellValue(sheet, reference.row, reference.col, stack);
  }

  const arithmetic = /^(.*?)(\+|-|\*|\/)(.*)$/s.exec(normalized);
  if (arithmetic) {
    const left = parseExpression(arithmetic[1].trim(), sheet, stack);
    const right = parseExpression(arithmetic[3].trim(), sheet, stack);
    const leftNumber = toNumber(left);
    const rightNumber = toNumber(right);
    if (leftNumber === null || rightNumber === null) throw new Error("#VALUE!");
    switch (arithmetic[2]) {
      case "+": return leftNumber + rightNumber;
      case "-": return leftNumber - rightNumber;
      case "*": return leftNumber * rightNumber;
      case "/":
        if (rightNumber === 0) throw new Error("#DIV/0!");
        return leftNumber / rightNumber;
      default:
        throw new Error("#ERROR!");
    }
  }

  throw new Error("#ERROR!");
}

export function evaluateFormulaExpression(expression: string, sheet: Sheet, stack: Set<string> = new Set()) {
  return parseExpression(expression, sheet, stack);
}

export function evaluateFormulaCell(sheet: Sheet, row: number, col: number, stack = new Set<string>()): string {
  const cell = readCellValue(sheet, row, col);
  if (!cell.trim()) return "";
  if (!cell.trim().startsWith("=")) return cell;
  try {
    const result = evaluateFormulaExpression(cell.slice(1).trim(), sheet, new Set(stack).add(`${columnLabel(col)}${row + 1}`));
    if (typeof result === "boolean") return result ? "TRUE" : "FALSE";
    if (typeof result === "object" && result && "kind" in result) return "#VALUE!";
    return asText(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "#ERROR!";
    return FORMULA_ERRORS.has(message) ? message : "#ERROR!";
  }
}

export function evaluateSpreadsheet(sheet: Sheet) {
  const rows = sheet.length;
  const cols = Math.max(...sheet.map((row) => row.length), 0);
  const output = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ""));
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      output[row][col] = evaluateFormulaCell(sheet, row, col, new Set());
    }
  }
  return output;
}

export function safeFormulaEvaluator(raw: string, sheet: Sheet, row: number, col: number) {
  if (!raw || typeof raw !== "string" || !raw.trim().startsWith("=")) return raw;
  return evaluateFormulaCell(sheet, row, col, new Set());
}

export function buildBlankSheet(rows = 12, columns = 8) {
  return Array.from({ length: rows }, () => Array.from({ length: columns }, () => ""));
}

export function isFormulaError(value: string) {
  return typeof value === "string" && FORMULA_ERRORS.has(value);
}

export function explainFormulaError(value: string) {
  const explanation: Record<string, string> = {
    "#CYCLE!": "Circular reference detected.",
    "#REF!": "The referenced cell or range does not exist.",
    "#DIV/0!": "Division by zero is not allowed.",
    "#VALUE!": "The formula contains values that cannot be used together.",
    "#NAME?": "The formula contains an unknown function or name.",
    "#ERROR!": "The formula syntax is invalid.",
  };
  return explanation[value] ?? "Formula validation failed.";
}

export function getFormulaErrorMessage(value: string) {
  return explainFormulaError(value);
}

export function normalizeFormulaToken(input: string) {
  return input.trim();
}

export function parseFormulaCellReference(reference: string) {
  return parseReference(reference);
}
