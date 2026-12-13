import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { TableConverterTool } from "./table-converter-tool";

/**
 * テスト仕様: TableConverterTool コンポーネント・分割・SCSS 仕様 (table-converter-tool.test.ts)
 *
 * 1. Markdown ⇔ Excel (TSV) UI 連携（TableConverterTool）
 *    - 1-1. applyExternalInput に Markdown テーブルを渡すと TSV と簡易プレビューテーブルが描画されること
 *    - 1-2. 空文字列入力時にプレビューとエラーがリセットされること
 *    - 1-3. emitToast により huboffice-toast カスタムイベントが発火すること
 *
 * 2. ユーティリティ分割と共通 Mixin 規約（REF-234, SCSS-028）
 *    - 2-1. table-converter.utils.ts の責務がサブモジュール分割（400行以内）されていること
 *    - 2-2. table-converter-tool.scss が共通方向表示 Mixin（@include tool-direction-indicator）を利用していること
 *
 * 3. 大画面向けレスポンシブ2ペイン・プレビューカード化仕様 (#740)
 *    - 3-1. テキストエリア(size="m")・ボタン(size="s")のサイズアップとプレビュー領域のキーボードスクロール対応(role="region", tabindex="0")が備わっていること
 *    - 3-2. 最大幅1200px・ラベル(--wa-font-size-m)・レスポンシブ高さ(clamp/dvh)・プレビューカード化(@include surface-card)・スティッキーヘッダーが定義されていること
 *    - 3-3. table-converter-tool.scss にカラー直値・!important・@extend が含まれないこと
 *    - 3-4. TSV 入力・編集時に出力される Markdown テーブルが自動的に列幅整形（padColumns: true）されること
 *    - 3-5. プレビュー上でセル値（ヘッダ含む）の編集・行追加/削除・列追加/削除・空テーブル作成ができ、TSV と整形済み Markdown が即時同期されること
 */

describe("TableConverterTool コンポーネント仕様", () => {
  it("1-1. applyExternalInput で Markdown テーブルが TSV およびプレビュー表へ変換描画されること", () => {
    const tool = new TableConverterTool();
    tool.applyExternalInput("| 名前 | 部署 |\n| --- | --- |\n| 佐藤 | 企画 |");

    expect(tool.tsvText).toContain("名前\t部署");
    expect(tool.previewTable).not.toBeNull();
    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("佐藤");
    expect(htmlStr).toContain("企画");
  });

  it("1-2. 不正入力後に空文字を与えるとエラーとプレビューが初期化されること", () => {
    const tool = new TableConverterTool();
    tool.applyExternalInput("");
    expect(tool.tsvText).toBe("");
    expect(tool.previewTable).toBeNull();
    expect(tool.errorMessage).toBe("");
  });

  it("1-3. emitToast および整形操作で variant 付き huboffice-toast イベントが配送されること", () => {
    const tool = new TableConverterTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-toast", handler);

    (
      tool as unknown as {
        emitToast: (message: string, variant?: string) => void;
      }
    ).emitToast("コピーしました", "success");

    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "コピーしました",
      variant: "success",
    });

    tool.applyExternalInput("| A | B |\n| --- | --- |\n| 1 | 2 |");
    tool.formatMarkdown();
    expect(handler).toHaveBeenCalledTimes(2);
    expect((handler.mock.calls[1][0] as CustomEvent).detail).toEqual({
      message: "Markdownテーブルを整形しました。",
      variant: "success",
    });
  });

  it("2-1. table-converter.utils.ts が責務分割され 400 行以内に収まっていること", () => {
    const utilsPath = path.resolve(__dirname, "table-converter.utils.ts");
    const lineCount = fs.readFileSync(utilsPath, "utf-8").split("\n").length;
    expect(lineCount).toBeLessThanOrEqual(400);
  });

  it("2-2. table-converter-tool.scss が共通方向表示 Mixin (@include tool-direction-indicator) を利用していること", () => {
    const scssPath = path.resolve(__dirname, "table-converter-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    expect(scssContent).toContain("@include tool-direction-indicator");
  });

  it("3-1. 大画面向けにコントロールサイズアップとプレビュー領域のアクセシビリティ対応が備わっていること", () => {
    const tool = new TableConverterTool();
    tool.applyExternalInput("| A | B |\n| --- | --- |\n| 1 | 2 |");
    const htmlStr = flattenTemplate(tool.render());

    expect(htmlStr).toContain('size="m"');
    expect(htmlStr).toContain('size="s"');
    expect(htmlStr).toContain('role="region"');
    expect(htmlStr).toContain('tabindex="0"');
  });

  it("3-2. 最大幅1200px・ラベルサイズアップ・レスポンシブ高さ・プレビューカード化・スティッキーヘッダーが定義されていること", () => {
    const scssPath = path.resolve(__dirname, "table-converter-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");

    expect(scssContent).toContain("max-width: 1200px");
    expect(scssContent).toContain("dvh");
    expect(scssContent).toContain("position: sticky");
    expect(scssContent).toMatch(
      /\.table-tool__preview\s*\{[^}]*@include\s+surface-card/,
    );
    expect(scssContent).toMatch(
      /\.table-tool__label\s*\{[^}]*font-size:\s*var\(--wa-font-size-m\)/,
    );
    expect(scssContent).toMatch(
      /\.table-tool__textarea::part\(textarea-wrapper\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
    );
  });

  it("3-3. table-converter-tool.scss にカラー直値・!important・@extend が含まれないこと", () => {
    const scssPath = path.resolve(__dirname, "table-converter-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    expect(scssContent).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(scssContent).not.toMatch(/\brgba?\(/i);
    expect(scssContent).not.toMatch(/!important/i);
    expect(scssContent).not.toMatch(/@extend\b/);
  });

  it("3-4. TSV 入力時に生成される Markdown テーブルが自動的に列幅整形されること", () => {
    const tool = new TableConverterTool();
    (
      tool as unknown as { handleTsvInput: (raw: string) => void }
    ).handleTsvInput("A\tLongHeader\n100\tX");

    expect(tool.markdownText).toBe(
      "| A   | LongHeader |\n| --- | ---------- |\n| 100 | X          |",
    );
  });

  it("3-5. プレビュー上でセル編集・行列追加/削除・空表作成ができ、TSV と整形済み Markdown が即時同期されること", () => {
    const tool = new TableConverterTool();
    const emptyHtml = flattenTemplate(tool.render());
    expect(emptyHtml).toContain("table-create-empty-btn");

    const editable = tool as unknown as {
      startEmptyTable: () => void;
      handlePreviewHeaderInput: (colIndex: number, value: string) => void;
      handlePreviewCellInput: (
        rowIndex: number,
        colIndex: number,
        value: string,
      ) => void;
      handleAddRow: () => void;
      handleRemoveRow: (rowIndex: number) => void;
      handleAddColumn: () => void;
      handleRemoveColumn: (colIndex: number) => void;
    };

    editable.startEmptyTable();
    expect(tool.previewTable?.headers).toEqual(["列1", "列2"]);

    const previewHtml = flattenTemplate(tool.render());
    expect(previewHtml).toContain("table-tool__cell-input");
    expect(previewHtml).toContain('id="table-add-row-btn"');
    expect(previewHtml).toContain('id="table-add-col-btn"');

    editable.handlePreviewHeaderInput(0, "項目");
    editable.handlePreviewCellInput(0, 0, "りんご");
    editable.handlePreviewCellInput(0, 1, "120");
    expect(tool.tsvText).toBe("項目\t列2\nりんご\t120");
    expect(tool.markdownText).toContain("りんご");

    editable.handleAddRow();
    expect(tool.previewTable?.rows).toHaveLength(2);
    editable.handleAddColumn();
    expect(tool.previewTable?.headers).toHaveLength(3);

    editable.handleRemoveRow(1);
    expect(tool.previewTable?.rows).toHaveLength(1);
    editable.handleRemoveColumn(2);
    expect(tool.previewTable?.headers).toHaveLength(2);
  });
});
