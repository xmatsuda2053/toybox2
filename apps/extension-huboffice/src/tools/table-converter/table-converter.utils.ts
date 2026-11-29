/**
 * テーブル列のアライメント種別
 */
export type TableAlignment = "left" | "center" | "right";

/**
 * Markdown / Excel(TSV) 間で共通利用するテーブル中間表現
 */
export interface TableData {
  readonly headers: string[];
  readonly alignments: TableAlignment[];
  readonly rows: string[][];
}

/**
 * 変換・パース結果型
 */
export type TableConversionResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

export interface ParseTsvOptions {
  /** 先頭行をヘッダー行として扱うか（既定: true。false の場合は空ヘッダー行を自動挿入） */
  readonly firstRowAsHeader?: boolean;
}

export interface FormatMarkdownOptions {
  /** 各列を最大表示幅に合わせてスペース整形するか（既定: true） */
  readonly padColumns?: boolean;
}

export interface ConvertTsvToMarkdownOptions
  extends ParseTsvOptions, FormatMarkdownOptions {}

export interface MarkdownToTsvResult {
  readonly table: TableData;
  readonly tsv: string;
}

export interface TsvToMarkdownResult {
  readonly table: TableData;
  readonly markdown: string;
}

const BR_TAG_PATTERN = /<br\s*\/?>/gi;
const SEPARATOR_CELL_PATTERN = /^:?-{1,}:?$/;
const MIN_COLUMN_WIDTH = 3;

function isWideCodePoint(codePoint: number): boolean {
  return (
    codePoint >= 0x1100 &&
    (codePoint <= 0x115f ||
      codePoint === 0x2329 ||
      codePoint === 0x232a ||
      (codePoint >= 0x2e80 && codePoint <= 0x3247 && codePoint !== 0x303f) ||
      (codePoint >= 0x3250 && codePoint <= 0x4dbf) ||
      (codePoint >= 0x4e00 && codePoint <= 0xa4c6) ||
      (codePoint >= 0xa960 && codePoint <= 0xa97c) ||
      (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
      (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
      (codePoint >= 0xfe10 && codePoint <= 0xfe19) ||
      (codePoint >= 0xfe30 && codePoint <= 0xfe6b) ||
      (codePoint >= 0xff01 && codePoint <= 0xff60) ||
      (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
      (codePoint >= 0x1f300 && codePoint <= 0x1faff) ||
      (codePoint >= 0x20000 && codePoint <= 0x3fffd))
  );
}

/**
 * 全角文字を幅2・半角文字を幅1として文字列の表示幅を算出する
 */
export function getDisplayWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    const codePoint = ch.codePointAt(0);
    if (codePoint === undefined) {
      continue;
    }
    width += isWideCodePoint(codePoint) ? 2 : 1;
  }
  return width;
}

function unescapeMarkdownCell(rawCell: string): string {
  return rawCell.trim().replace(/\\\|/g, "|").replace(BR_TAG_PATTERN, "\n");
}

function escapeMarkdownCell(cell: string): string {
  return cell.replace(/\r\n|\r|\n/g, "<br>").replace(/\|/g, "\\|");
}

function splitMarkdownRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) {
    trimmed = trimmed.slice(1);
  }
  if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) {
    trimmed = trimmed.slice(0, -1);
  }

  const cells: string[] = [];
  let current = "";

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === "\\" && trimmed[i + 1] === "|") {
      current += "\\|";
      i++;
      continue;
    }
    if (ch === "|") {
      cells.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current);
  return cells;
}

function parseAlignmentCell(rawCell: string): TableAlignment | null {
  const token = rawCell.trim();
  if (!SEPARATOR_CELL_PATTERN.test(token)) {
    return null;
  }
  const startsColon = token.startsWith(":");
  const endsColon = token.endsWith(":");
  if (startsColon && endsColon) {
    return "center";
  }
  if (endsColon) {
    return "right";
  }
  return "left";
}

function parseAlignmentRow(line: string): TableAlignment[] | null {
  if (!line.includes("|") && !line.includes("-")) {
    return null;
  }
  const cells = splitMarkdownRow(line);
  if (cells.length === 0) {
    return null;
  }

  const alignments: TableAlignment[] = [];
  for (const cell of cells) {
    const parsed = parseAlignmentCell(cell);
    if (!parsed) {
      return null;
    }
    alignments.push(parsed);
  }
  return alignments;
}

function padRowCells(row: readonly string[], columnCount: number): string[] {
  const result = row.slice(0, columnCount);
  while (result.length < columnCount) {
    result.push("");
  }
  return result;
}

function padAlignments(
  alignments: readonly TableAlignment[],
  columnCount: number,
): TableAlignment[] {
  const result = alignments.slice(0, columnCount);
  while (result.length < columnCount) {
    result.push("left");
  }
  return result;
}

function hasValidFlattenedGaps(
  segments: readonly string[],
  columnCount: number,
): boolean {
  const step = columnCount + 1;
  if ((segments.length + 1) % step !== 0) {
    return false;
  }
  for (let gapIdx = columnCount; gapIdx < segments.length; gapIdx += step) {
    if (segments[gapIdx].trim().length > 0) {
      return false;
    }
  }
  return true;
}

function detectFlattenedColumnCount(
  segments: readonly string[],
): number | null {
  const maxColumns = Math.floor((segments.length - 1) / 2);
  for (let colCount = 1; colCount <= maxColumns; colCount++) {
    if (!hasValidFlattenedGaps(segments, colCount)) {
      continue;
    }
    const sepCells = segments.slice(colCount + 1, colCount * 2 + 1);
    if (sepCells.every((cell) => parseAlignmentCell(cell) !== null)) {
      return colCount;
    }
  }
  return null;
}

/**
 * Chrome 右クリック選択（info.selectionText）等で改行がスペースへ潰れた
 * 1 行の Markdown パイプテーブルを、区切り行の列数構造から複数行へ復元する
 */
export function restoreFlattenedMarkdownTable(raw: string): string {
  const trimmed = raw.trim();
  if (
    !trimmed ||
    /[\r\n]/.test(trimmed) ||
    !trimmed.startsWith("|") ||
    !trimmed.endsWith("|") ||
    trimmed.endsWith("\\|")
  ) {
    return raw;
  }

  const segments = splitMarkdownRow(trimmed);
  if (segments.length < 3) {
    return raw;
  }

  const columnCount = detectFlattenedColumnCount(segments);
  if (columnCount === null) {
    return raw;
  }

  const step = columnCount + 1;
  const restoredLines: string[] = [];
  for (let start = 0; start < segments.length; start += step) {
    const rowCells = segments.slice(start, start + columnCount);
    restoredLines.push(`|${rowCells.join("|")}|`);
  }
  return restoredLines.join("\n");
}

/**
 * Markdown 形式（GFM パイプテーブル）を TableData へパースする
 */
export function parseMarkdownTable(
  raw: string,
): TableConversionResult<TableData> {
  const normalized = restoreFlattenedMarkdownTable(raw).replace(/\r\n?/g, "\n");
  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    return {
      ok: false,
      error:
        "Markdown テーブルの形式として解釈できません（ヘッダー行と区切り行が必要です）。",
    };
  }

  const alignments = parseAlignmentRow(lines[1]);
  if (!alignments || !lines[0].includes("|")) {
    return {
      ok: false,
      error:
        "有効な Markdown テーブルの区切り行（| --- | ...）が見つかりません。",
    };
  }

  const rawHeader = splitMarkdownRow(lines[0]).map(unescapeMarkdownCell);
  const rawBodyRows = lines
    .slice(2)
    .map((line) => splitMarkdownRow(line).map(unescapeMarkdownCell));

  const columnCount = Math.max(
    rawHeader.length,
    alignments.length,
    ...rawBodyRows.map((row) => row.length),
  );

  return {
    ok: true,
    value: {
      headers: padRowCells(rawHeader, columnCount),
      alignments: padAlignments(alignments, columnCount),
      rows: rawBodyRows.map((row) => padRowCells(row, columnCount)),
    },
  };
}

function escapeTsvCell(cell: string): string {
  const normalized = cell.replace(/\r\n?/g, "\n");
  if (!/[\t\n"]/.test(normalized)) {
    return normalized;
  }
  return `"${normalized.replace(/"/g, '""')}"`;
}

/**
 * TableData を Excel 貼り付け互換の TSV 文字列へ変換する
 */
export function formatTableToTsv(table: TableData): string {
  const allRows: readonly (readonly string[])[] = [
    table.headers,
    ...table.rows,
  ];
  return allRows.map((row) => row.map(escapeTsvCell).join("\t")).join("\n");
}

interface TsvParseState {
  rows: string[][];
  currentRow: string[];
  currentCell: string;
  inQuotes: boolean;
}

function consumeQuotedChar(
  state: TsvParseState,
  text: string,
  index: number,
): number {
  const ch = text[index];
  if (ch === '"') {
    if (text[index + 1] === '"') {
      state.currentCell += '"';
      return index + 1;
    }
    state.inQuotes = false;
    return index;
  }
  state.currentCell += ch;
  return index;
}

function consumePlainChar(state: TsvParseState, ch: string): void {
  if (ch === '"' && state.currentCell.length === 0) {
    state.inQuotes = true;
    return;
  }
  if (ch === "\t") {
    state.currentRow.push(state.currentCell);
    state.currentCell = "";
    return;
  }
  if (ch === "\n") {
    state.currentRow.push(state.currentCell);
    state.rows.push(state.currentRow);
    state.currentRow = [];
    state.currentCell = "";
    return;
  }
  state.currentCell += ch;
}

function parseTsvRecords(rawText: string): TableConversionResult<string[][]> {
  const text = rawText.replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  const state: TsvParseState = {
    rows: [],
    currentRow: [],
    currentCell: "",
    inQuotes: false,
  };

  for (let i = 0; i < text.length; i++) {
    if (state.inQuotes) {
      i = consumeQuotedChar(state, text, i);
    } else {
      consumePlainChar(state, text[i]);
    }
  }

  if (state.inQuotes) {
    return {
      ok: false,
      error: 'TSV 内のダブルクォート（"）が閉じられていません。',
    };
  }

  state.currentRow.push(state.currentCell);
  state.rows.push(state.currentRow);
  return { ok: true, value: state.rows };
}

/**
 * Excel 形式の TSV 文字列を TableData へパースする
 */
export function parseTsvTable(
  raw: string,
  options: ParseTsvOptions = {},
): TableConversionResult<TableData> {
  if (!raw.trim()) {
    return {
      ok: false,
      error: "変換する Excel（TSV）データを入力してください。",
    };
  }

  const parsed = parseTsvRecords(raw);
  if (!parsed.ok) {
    return parsed;
  }

  const records = parsed.value;
  const columnCount = Math.max(1, ...records.map((row) => row.length));
  const normalizedRows = records.map((row) => padRowCells(row, columnCount));
  const alignments = Array.from<TableAlignment>({ length: columnCount }).fill(
    "left",
  );
  const firstRowAsHeader = options.firstRowAsHeader ?? true;

  if (!firstRowAsHeader) {
    return {
      ok: true,
      value: {
        headers: Array.from<string>({ length: columnCount }).fill(""),
        alignments,
        rows: normalizedRows,
      },
    };
  }

  const [headers, ...rows] = normalizedRows;
  return {
    ok: true,
    value: {
      headers,
      alignments,
      rows,
    },
  };
}

function buildSeparatorCell(
  alignment: TableAlignment,
  width: number,
  padColumns: boolean,
): string {
  if (!padColumns) {
    if (alignment === "center") {
      return ":---:";
    }
    if (alignment === "right") {
      return "---:";
    }
    return "---";
  }

  const targetWidth = Math.max(MIN_COLUMN_WIDTH, width);
  if (alignment === "center") {
    return `:${"-".repeat(targetWidth - 2)}:`;
  }
  if (alignment === "right") {
    return `${"-".repeat(targetWidth - 1)}:`;
  }
  return "-".repeat(targetWidth);
}

function padCellText(cell: string, targetWidth: number): string {
  const padding = Math.max(0, targetWidth - getDisplayWidth(cell));
  return `${cell}${" ".repeat(padding)}`;
}

function computeColumnWidths(
  escapedHeaders: readonly string[],
  escapedRows: readonly (readonly string[])[],
): number[] {
  return escapedHeaders.map((header, colIdx) => {
    let maxWidth = Math.max(MIN_COLUMN_WIDTH, getDisplayWidth(header));
    for (const row of escapedRows) {
      maxWidth = Math.max(maxWidth, getDisplayWidth(row[colIdx] ?? ""));
    }
    return maxWidth;
  });
}

/**
 * TableData を GFM パイプテーブル形式の Markdown 文字列へ変換する
 */
export function formatTableToMarkdown(
  table: TableData,
  options: FormatMarkdownOptions = {},
): string {
  const padColumns = options.padColumns ?? true;
  const escapedHeaders = table.headers.map(escapeMarkdownCell);
  const escapedRows = table.rows.map((row) => row.map(escapeMarkdownCell));
  const widths = computeColumnWidths(escapedHeaders, escapedRows);

  const formatRow = (cells: readonly string[]): string => {
    const formatted = cells.map((cell, colIdx) =>
      padColumns ? padCellText(cell, widths[colIdx]) : cell,
    );
    return `| ${formatted.join(" | ")} |`;
  };

  const separatorCells = table.alignments.map((alignment, colIdx) =>
    buildSeparatorCell(alignment, widths[colIdx], padColumns),
  );
  const separatorLine = `| ${separatorCells.join(" | ")} |`;

  return [
    formatRow(escapedHeaders),
    separatorLine,
    ...escapedRows.map(formatRow),
  ].join("\n");
}

/**
 * Markdown テーブルを Excel (TSV) 形式へ変換する
 */
export function convertMarkdownToTsv(
  rawMarkdown: string,
): TableConversionResult<MarkdownToTsvResult> {
  const parsed = parseMarkdownTable(rawMarkdown);
  if (!parsed.ok) {
    return parsed;
  }
  return {
    ok: true,
    value: {
      table: parsed.value,
      tsv: formatTableToTsv(parsed.value),
    },
  };
}

/**
 * Excel (TSV) テキストを Markdown テーブルへ変換する
 */
export function convertTsvToMarkdown(
  rawTsv: string,
  options: ConvertTsvToMarkdownOptions = {},
): TableConversionResult<TsvToMarkdownResult> {
  const parsed = parseTsvTable(rawTsv, options);
  if (!parsed.ok) {
    return parsed;
  }
  return {
    ok: true,
    value: {
      table: parsed.value,
      markdown: formatTableToMarkdown(parsed.value, options),
    },
  };
}
