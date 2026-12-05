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
