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

  it("1-3. emitToast 呼び出しで huboffice-toast イベントが配送されること", () => {
    const tool = new TableConverterTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-toast", handler);

    (tool as unknown as { emitToast: (message: string) => void }).emitToast(
      "コピーしました",
    );

    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "コピーしました",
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
});
