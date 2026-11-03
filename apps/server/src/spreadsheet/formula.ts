type CellPosition = { row: number; col: number };
type RangeValue = { kind: "range"; start: CellPosition; end: CellPosition };
type FormulaValue = number | string | boolean | RangeValue;
type Sheet = string[][];

const ERRORS = new Set(["#REF!", "#CYCLE!", "#DIV/0!", "#VALUE!", "#NAME?", "#ERROR!"]);
class FormulaError extends Error {}
type Token = { type: "number" | "string" | "identifier" | "operator" | "punctuation" | "eof"; value: string };

function columnLabel(index: number): string {
  let value = index + 1, label = "";
  while (value > 0) { const n = (value - 1) % 26; label = String.fromCharCode(65 + n) + label; value = Math.floor((value - 1) / 26); }
  return label;
}
function parseReference(value: string): CellPosition | null {
  const match = /^\$?([A-Za-z]+)\$?([1-9]\d*)$/.exec(value);
  if (!match) return null;
  let col = 0;
  for (const ch of match[1].toUpperCase()) col = col * 26 + ch.charCodeAt(0) - 64;
  return { row: Number(match[2]) - 1, col: col - 1 };
}
function error(code: string): never { throw new FormulaError(code); }
function toNumber(value: FormulaValue): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string") {
    if (!value.trim()) return 0;
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return error("#VALUE!");
}
function text(value: FormulaValue): string {
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  return error("#VALUE!");
}
function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '"') {
      i++; let value = "", closed = false;
      while (i < source.length) {
        if (source[i] === '"' && source[i + 1] === '"') { value += '"'; i += 2; continue; }
        if (source[i] === '"') { i++; closed = true; break; }
        value += source[i++];
      }
      if (!closed) error("#ERROR!");
      tokens.push({ type: "string", value }); continue;
    }
    const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(source.slice(i));
    if (number) { tokens.push({ type: "number", value: number[0] }); i += number[0].length; continue; }
    const identifier = /^\$?[A-Za-z]+\$?\d+|^[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(i));
    if (identifier) { tokens.push({ type: "identifier", value: identifier[0] }); i += identifier[0].length; continue; }
    const op = /^(<=|>=|<>|[+\-*/=<>])/.exec(source.slice(i));
    if (op) { tokens.push({ type: "operator", value: op[0] }); i += op[0].length; continue; }
    if ("(),:".includes(ch)) { tokens.push({ type: "punctuation", value: ch }); i++; continue; }
    error("#ERROR!");
  }
  tokens.push({ type: "eof", value: "" });
  return tokens;
}
class Parser {
  private index = 0;
  constructor(private readonly tokens: Token[], private readonly sheet: Sheet, private readonly stack: Set<string>) {}
  private peek() { return this.tokens[this.index]; }
  private take() { return this.tokens[this.index++]; }
  private accept(value: string) { if (this.peek().value === value) { this.take(); return true; } return false; }
  private expect(value: string) { if (!this.accept(value)) error("#ERROR!"); }
  parse(): FormulaValue { const value = this.comparison(); if (this.peek().type !== "eof") error("#ERROR!"); return value; }
  private comparison(): FormulaValue {
    let left = this.additive();
    while (["=", "<>", "<", ">", "<=", ">="].includes(this.peek().value)) {
      const op = this.take().value, right = this.additive();
      const a = this.scalar(left), b = this.scalar(right);
      if (op === "=") left = a === b;
      else if (op === "<>") left = a !== b;
      else if (op === "<") left = a < b;
      else if (op === ">") left = a > b;
      else if (op === "<=") left = a <= b;
      else left = a >= b;
    }
    return left;
  }
  private additive(): FormulaValue {
    let left = this.multiplicative();
    while (this.peek().value === "+" || this.peek().value === "-") {
      const op = this.take().value, right = this.multiplicative();
      left = op === "+" ? toNumber(left) + toNumber(right) : toNumber(left) - toNumber(right);
    }
    return left;
  }
  private multiplicative(): FormulaValue {
    let left = this.unary();
    while (this.peek().value === "*" || this.peek().value === "/") {
      const op = this.take().value, right = this.unary(), a = toNumber(left), b = toNumber(right);
      if (op === "/" && b === 0) error("#DIV/0!");
      left = op === "*" ? a * b : a / b;
    }
    return left;
  }
  private unary(): FormulaValue {
    if (this.accept("+")) return toNumber(this.unary());
    if (this.accept("-")) return -toNumber(this.unary());
    return this.primary();
  }
  private primary(): FormulaValue {
    const token = this.take();
    if (token.type === "number") return Number(token.value);
    if (token.type === "string") return token.value;
    if (token.value === "(") { const value = this.comparison(); this.expect(")"); return value; }
    if (token.type === "identifier") {
      if (token.value.toUpperCase() === "TRUE") return true;
      if (token.value.toUpperCase() === "FALSE") return false;
      if (this.accept("(")) {
        const args: (FormulaValue | RangeValue)[] = [];
        if (!this.accept(")")) {
          do { args.push(this.argument()); } while (this.accept(","));
          this.expect(")");
        }
        return this.call(token.value.toUpperCase(), args);
      }
      const start = parseReference(token.value);
      if (!start) error("#NAME?");
      if (this.accept(":")) {
        const endToken = this.take(), end = endToken.type === "identifier" ? parseReference(endToken.value) : null;
        if (!end) error("#REF!");
        return { kind: "range", start, end };
      }
      return this.cell(start);
    }
    error("#ERROR!");
  }
  private argument(): FormulaValue | RangeValue {
    return this.comparison();
  }
  private scalar(value: FormulaValue): number | string | boolean {
    if (typeof value === "object") error("#VALUE!");
    return value;
  }
  private cell(pos: CellPosition): FormulaValue {
    const address = columnLabel(pos.col) + (pos.row + 1);
    if (this.stack.has(address)) error("#CYCLE!");
    if (pos.row >= this.sheet.length || pos.col >= (this.sheet[pos.row]?.length ?? 0)) error("#REF!");
    const raw = this.sheet[pos.row][pos.col] ?? "";
    if (!raw.trim()) return "";
    if (!raw.trim().startsWith("=")) return raw;
    const next = new Set(this.stack); next.add(address);
    return evaluateFormulaExpression(raw.trim().slice(1), this.sheet, next);
  }
  private expand(args: (FormulaValue | RangeValue)[]): FormulaValue[] {
    return args.flatMap(arg => {
      if (typeof arg !== "object" || !("kind" in arg)) return [arg];
      const out: FormulaValue[] = [];
      const r0 = Math.min(arg.start.row, arg.end.row), r1 = Math.max(arg.start.row, arg.end.row);
      const c0 = Math.min(arg.start.col, arg.end.col), c1 = Math.max(arg.start.col, arg.end.col);
      if ((r1 - r0 + 1) * (c1 - c0 + 1) > 10000) error("#VALUE!");
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) out.push(this.cell({ row: r, col: c }));
      return out;
    });
  }
  private call(name: string, args: (FormulaValue | RangeValue)[]): FormulaValue {
    if (name === "IF") {
      if (args.length !== 3) error("#ERROR!");
      const condition = args[0] as FormulaValue;
      const truth = typeof condition === "boolean" ? condition : toNumber(condition) !== 0;
      return args[truth ? 1 : 2] as FormulaValue;
    }
    const values = this.expand(args);
    const numeric = values.filter(v => typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)))).map(toNumber);
    switch (name) {
      case "SUM": return numeric.reduce((a, b) => a + b, 0);
      case "AVERAGE": return numeric.length ? numeric.reduce((a, b) => a + b, 0) / numeric.length : 0;
      case "MIN": return numeric.length ? Math.min(...numeric) : 0;
      case "MAX": return numeric.length ? Math.max(...numeric) : 0;
      case "COUNT": return values.filter(v => typeof v === "number" || (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)))).length;
      case "COUNTA": return values.filter(v => v !== "").length;
      case "ROUND": {
        if (args.length < 1 || args.length > 2) error("#ERROR!");
        const n = toNumber(args[0] as FormulaValue), digits = args.length === 2 ? toNumber(args[1] as FormulaValue) : 0;
        if (digits < -10 || digits > 10) error("#VALUE!");
        const factor = 10 ** Math.trunc(digits);
        return Math.round((n + Number.EPSILON) * factor) / factor;
      }
      case "ABS": if (args.length !== 1) error("#ERROR!"); return Math.abs(toNumber(args[0] as FormulaValue));
      default: return error("#NAME?");
    }
  }
}
export function evaluateFormulaExpression(expression: string, sheet: Sheet, stack: Set<string> = new Set()): FormulaValue {
  if (expression.length > 4096) error("#VALUE!");
  return new Parser(tokenize(expression), sheet, stack).parse();
}
export function evaluateFormulaCell(sheet: Sheet, row: number, col: number, stack = new Set<string>()): string {
  const raw = sheet[row]?.[col] ?? "";
  if (!raw.trim() || !raw.trim().startsWith("=")) return raw;
  try {
    const address = columnLabel(col) + (row + 1), next = new Set(stack); next.add(address);
    const value = evaluateFormulaExpression(raw.trim().slice(1), sheet, next);
    if (typeof value === "object") return "#VALUE!";
    return text(value);
  } catch (e) {
    const message = e instanceof Error ? e.message : "#ERROR!";
    return ERRORS.has(message) ? message : "#ERROR!";
  }
}
export function evaluateSpreadsheet(sheet: Sheet): string[][] {
  return sheet.map((row, r) => row.map((_, c) => evaluateFormulaCell(sheet, r, c)));
}
export function safeFormulaEvaluator(raw: string, sheet: Sheet, row: number, col: number): string {
  return !raw || typeof raw !== "string" || !raw.trim().startsWith("=") ? raw : evaluateFormulaCell(sheet, row, col);
}
export function buildBlankSheet(rows = 12, columns = 8): string[][] {
  const safeRows = Math.max(1, Math.min(200, Math.trunc(rows)));
  const safeColumns = Math.max(1, Math.min(100, Math.trunc(columns)));
  return Array.from({ length: safeRows }, () => Array.from({ length: safeColumns }, () => ""));
}
export function isFormulaError(value: string): boolean { return ERRORS.has(value); }
export function explainFormulaError(value: string): string {
  const messages: Record<string, string> = {
    "#CYCLE!": "Circular reference detected.", "#REF!": "The referenced cell or range does not exist.",
    "#DIV/0!": "Division by zero is not allowed.", "#VALUE!": "The formula contains values that cannot be used together.",
    "#NAME?": "The formula contains an unknown function or name.", "#ERROR!": "The formula syntax is invalid.",
  };
  return messages[value] ?? "Formula validation failed.";
}
export function getFormulaErrorMessage(value: string): string { return explainFormulaError(value); }
export function normalizeFormulaToken(input: string): string { return input.trim(); }
export function parseFormulaCellReference(reference: string): CellPosition | null { return parseReference(reference); }
