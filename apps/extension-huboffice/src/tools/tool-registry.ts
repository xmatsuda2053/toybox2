import type { ToolDefinition } from "../models/huboffice.model";

/**
 * HubOffice ツールレジストリ
 * 新規ツールを追加する際はここへ 1 エントリ登録し、huboffice-app.ts のツール描画へ接続する
 */
export const TOOL_REGISTRY: readonly ToolDefinition[] = [
  {
    id: "wareki-converter",
    name: "西暦・和暦変換",
    description: "西暦日付と和暦（明治〜令和）を相互変換しワンクリックコピー",
    keywords: [
      "和暦",
      "西暦",
      "元号",
      "令和",
      "平成",
      "昭和",
      "大正",
      "明治",
      "日付",
      "年度",
      "wareki",
    ],
    icon: "calendar-solid-full",
  },
  {
    id: "qr-generator",
    name: "QR・バーコード生成",
    description:
      "入力テキストからQRコード・CODE128バーコードを生成しPNG保存・コピー",
    keywords: [
      "qr",
      "qrcode",
      "バーコード",
      "barcode",
      "code128",
      "画像",
      "png",
      "url",
    ],
    icon: "qrcode-solid-full",
  },
  {
    id: "qr-reader",
    name: "QRコード読取",
    description: "画像ファイルやクリップボードからQRコードを読み取り・ログ保存",
    keywords: [
      "qr",
      "qrcode",
      "読取",
      "読み取り",
      "スキャン",
      "デコード",
      "画像",
      "クリップボード",
      "ログ",
    ],
    icon: "magnifying-glass-solid-full",
  },
  {
    id: "table-converter",
    name: "Excel表・Markdown相互変換",
    description: "Excel用TSVとMarkdownテーブルを相互変換・プレビュー",
    keywords: [
      "markdown",
      "md",
      "excel",
      "tsv",
      "table",
      "表",
      "テーブル",
      "エクセル",
      "マークダウン",
      "タブ区切り",
    ],
    icon: "table-solid-full",
  },
  {
    id: "text-editor",
    name: "テキスト編集",
    description: "特化型のテキスト編集・整形（Excel方眼紙TSVのシンプル化など）",
    keywords: [
      "text",
      "テキスト",
      "編集",
      "整形",
      "excel",
      "方眼紙",
      "tsv",
      "tab",
      "タブ",
      "空白行",
      "空行",
      "削除",
    ],
    icon: "pen-to-square-solid-full",
  },
] as const;

/**
 * ID からツール定義を取得する
 */
export function findToolById(id: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((tool) => tool.id === id);
}
