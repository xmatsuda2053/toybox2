/**
 * テキスト編集ツールのプリセット識別子
 */
export type TextEditorPresetId = "grid-paper-tsv" | "remove-blank-lines";

/**
 * テキスト編集プリセット定義
 */
export interface TextEditorPreset {
  readonly id: TextEditorPresetId;
  readonly name: string;
  readonly description: string;
}

/**
 * テキスト変換結果および行数メタ情報
 */
export interface TextTransformResult {
  readonly outputText: string;
  readonly inputLineCount: number;
  readonly outputLineCount: number;
}

/**
 * 利用可能な特化型テキスト編集プリセット一覧
 */
export const TEXT_EDITOR_PRESETS: readonly TextEditorPreset[] = [
  {
    id: "grid-paper-tsv",
    name: "Excel方眼紙TSV → シンプルTSV",
    description:
      "連続するTabを1つのTabに集約し、行頭・行末のTabと空白行をすべて削除します。",
  },
  {
    id: "remove-blank-lines",
    name: "空白行を削除",
    description:
      "空行およびスペース（半角・全角）・タブのみで構成された行をすべて削除します。",
  },
] as const;

/**
 * プリセット ID からテキスト編集プリセット定義を取得する
 */
export function findTextEditorPreset(id: string): TextEditorPreset | undefined {
  return TEXT_EDITOR_PRESETS.find((preset) => preset.id === id);
}

function splitNormalizedLines(text: string): string[] {
  return text.replace(/\r\n?/g, "\n").split("\n");
}

/**
 * Excel方眼紙由来の TSV テキストをシンプルな TSV テキストへ整形する
 * - 改行コードを LF (\n) に正規化
 * - 各行で連続する Tab (\t+) を 1 つの Tab (\t) に集約し、行頭・行末の Tab を削除
 * - 空行および Tab・空白スペースのみで構成される行をすべて削除
 */
export function simplifyGridPaperTsv(raw: string): string {
  if (!raw) {
    return "";
  }

  const lines = splitNormalizedLines(raw);
  const resultLines: string[] = [];

  for (const line of lines) {
    const compacted = line.replace(/\t+/g, "\t").replace(/^\t+|\t+$/g, "");
    if (!/^\s*$/.test(compacted)) {
      resultLines.push(compacted);
    }
  }

  return resultLines.join("\n");
}

/**
 * 空行および半角スペース・全角スペース・タブのみで構成される空白行をすべて削除する
 * - 改行コードを LF (\n) に正規化
 * - 文字を含む行の前後スペースや行内スペースはそのまま保持する
 */
export function removeBlankLines(raw: string): string {
  if (!raw) {
    return "";
  }

  return splitNormalizedLines(raw)
    .filter((line) => !/^\s*$/.test(line))
    .join("\n");
}

const PRESET_HANDLERS: Record<TextEditorPresetId, (raw: string) => string> = {
  "grid-paper-tsv": simplifyGridPaperTsv,
  "remove-blank-lines": removeBlankLines,
};

function countLines(text: string): number {
  if (text === "") {
    return 0;
  }
  return splitNormalizedLines(text).length;
}

/**
 * 指定されたプリセットでテキスト変換を実行し、結果と前後行数を返す
 */
export function applyTextEditorPreset(
  raw: string,
  presetId: TextEditorPresetId,
): TextTransformResult {
  const handler = PRESET_HANDLERS[presetId];
  const outputText = handler(raw);

  return {
    outputText,
    inputLineCount: countLines(raw),
    outputLineCount: countLines(outputText),
  };
}
