import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { WarekiConverterTool } from "./wareki-converter-tool";

/**
 * テスト仕様: WarekiConverterTool コンポーネント・分割・SCSS 仕様 (wareki-converter-tool.test.ts)
 *
 * 1. 入力・変換状態管理（WarekiConverterTool）
 *    - 1-1. applyExternalInput で有効な西暦・和暦日付を受け取ると seirekiValue / warekiInput / 変換結果が同期されること
 *    - 1-2. applyExternalInput に不正な文字列を渡すとエラーメッセージが設定され結果がクリアされること
 *    - 1-3. 変換結果がある状態でコピーボタンを押下すると huboffice-copy-request イベントが発火すること
 *
 * 2. ユーティリティ分割と共通 Mixin 規約（REF-234, SCSS-028）
 *    - 2-1. wareki-converter.utils.ts の責務がサブモジュールへ整理されていること（500行以内）
 *    - 2-2. wareki-converter-tool.scss で共通方向表示 Mixin（@include tool-direction-indicator;）が利用されていること
 */

describe("WarekiConverterTool コンポーネント仕様", () => {
  it("1-1. applyExternalInput で和暦・西暦の外部入力が変換結果と各フィールドに反映されること", () => {
    const tool = new WarekiConverterTool();
    tool.applyExternalInput("令和6年5月1日");

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("2024年5月1日");
    expect(htmlStr).toContain("令和6年");
  });

  it("1-2. 不正な日付入力時にエラーアラートが描画されること", () => {
    const tool = new WarekiConverterTool();
    tool.applyExternalInput("not-a-valid-date");

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain('variant="danger"');
  });

  it("1-3. emitCopy 呼び出し時に huboffice-copy-request カスタムイベントが配送されること", () => {
    const tool = new WarekiConverterTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-copy-request", handler);

    (
      tool as unknown as { emitCopy: (label: string, value: string) => void }
    ).emitCopy("和暦", "令和6年5月1日");

    expect(handler).toHaveBeenCalledTimes(1);
    const detail = (handler.mock.calls[0][0] as CustomEvent).detail;
    expect(detail).toEqual({ label: "和暦", value: "令和6年5月1日" });
  });

  it("2-1. wareki-converter.utils.ts が肥大化解消のためにサブモジュール分割（500行以内）されていること", () => {
    const utilsPath = path.resolve(__dirname, "wareki-converter.utils.ts");
    const lineCount = fs.readFileSync(utilsPath, "utf-8").split("\n").length;
    expect(lineCount).toBeLessThanOrEqual(500);
  });

  it("2-2. wareki-converter-tool.scss が共通方向表示 Mixin (@include tool-direction-indicator) を利用していること", () => {
    const scssPath = path.resolve(__dirname, "wareki-converter-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    expect(scssContent).toContain("@include tool-direction-indicator");
  });
});
