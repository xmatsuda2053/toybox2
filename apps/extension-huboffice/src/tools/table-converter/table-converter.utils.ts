import {
  formatTableToMarkdown,
  getDisplayWidth,
  padRowCells,
  parseMarkdownTable,
  restoreFlattenedMarkdownTable,
  type ConvertTsvToMarkdownOptions,
  type FormatMarkdownOptions,
  type MarkdownToTsvResult,
  type ParseTsvOptions,
  type TableAlignment,
  type TableConversionResult,
  type TableData,
  type TsvToMarkdownResult,
} from "./table-markdown.utils";

export {
  formatTableToMarkdown,
  getDisplayWidth,
  parseMarkdownTable,
  restoreFlattenedMarkdownTable,
  type ConvertTsvToMarkdownOptions,
  type FormatMarkdownOptions,
  type MarkdownToTsvResult,
  type ParseTsvOptions,
  type TableAlignment,
  type TableConversionResult,
  type TableData,
  type TsvToMarkdownResult,
};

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

/**
 * プレビュー編集用の初期空テーブル（2列 × 1行）を生成する
 */
export function createEmptyTable(): TableData {
  return {
    headers: ["列1", "列2"],
    alignments: ["left", "left"],
    rows: [["", ""]],
  };
}

/**
 * 指定列のヘッダーセル値をイミュータブルに更新する
 */
export function updateTableHeaderCell(
  table: TableData,
  colIndex: number,
  value: string,
): TableData {
  if (colIndex < 0 || colIndex >= table.headers.length) {
    return table;
  }
  const headers = table.headers.map((cell, idx) =>
    idx === colIndex ? value : cell,
  );
  return { ...table, headers };
}

/**
 * 指定行・指定列のボディセル値をイミュータブルに更新する
 */
export function updateTableBodyCell(
  table: TableData,
  rowIndex: number,
  colIndex: number,
  value: string,
): TableData {
  if (
    rowIndex < 0 ||
    rowIndex >= table.rows.length ||
    colIndex < 0 ||
    colIndex >= table.headers.length
  ) {
    return table;
  }
  const rows = table.rows.map((row, rIdx) =>
    rIdx === rowIndex
      ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell))
      : row,
  );
  return { ...table, rows };
}

/**
 * テーブル末尾に空行を 1 行追加する
 */
export function addTableRow(table: TableData): TableData {
  const newRow = Array.from<string>({ length: table.headers.length }).fill("");
  return {
    ...table,
    rows: [...table.rows, newRow],
  };
}

/**
 * 指定インデックスのボディ行を削除する
 */
export function removeTableRow(table: TableData, rowIndex: number): TableData {
  if (rowIndex < 0 || rowIndex >= table.rows.length) {
    return table;
  }
  return {
    ...table,
    rows: table.rows.filter((_, idx) => idx !== rowIndex),
  };
}

/**
 * テーブル右端に空列を 1 列追加する
 */
export function addTableColumn(table: TableData): TableData {
  return {
    headers: [...table.headers, ""],
    alignments: [...table.alignments, "left"],
    rows: table.rows.map((row) => [...row, ""]),
  };
}

/**
 * 指定インデックスの列を削除する（最小 1 列は維持する）
 */
export function removeTableColumn(
  table: TableData,
  colIndex: number,
): TableData {
  if (
    table.headers.length <= 1 ||
    colIndex < 0 ||
    colIndex >= table.headers.length
  ) {
    return table;
  }
  return {
    headers: table.headers.filter((_, idx) => idx !== colIndex),
    alignments: table.alignments.filter((_, idx) => idx !== colIndex),
    rows: table.rows.map((row) => row.filter((_, idx) => idx !== colIndex)),
  };
}
