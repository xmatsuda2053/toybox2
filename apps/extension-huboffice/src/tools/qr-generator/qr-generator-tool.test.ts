import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { QrGeneratorTool } from "./qr-generator-tool";

/**
 * テスト仕様: QrGeneratorTool コンポーネント・共通ツールヘルパー仕様 (qr-generator-tool.test.ts)
 *
 * 1. QR生成 UI 描画と入力適用（QrGeneratorTool）
 *    - 1-1. applyExternalInput により選択テキストが入力欄に反映され、プレビューおよび S/M/L 出力行が描画されること
 *    - 1-2. emitToast 呼び出しにより huboffice-toast カスタムイベントが発火すること
 *
 * 2. ツール共通ホストヘルパー分離（REF-234）
 *    - 2-1. tools/shared/tool-host.utils.ts が存在し、外部リクエスト同期およびトースト通知ヘルパーを提供すること
 *    - 2-2. 3 ツール（qr-generator / table-converter / wareki-converter）が共通ツールホストヘルパーを利用していること
 */

describe("QrGeneratorTool コンポーネント仕様", () => {
  it("1-1. applyExternalInput でテキスト反映時に QR プレビューと S/M/L エクスポート行が描画されること", () => {
    const tool = new QrGeneratorTool();
    tool.applyExternalInput("  https://example.com/hello  ");

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("wa-qr-code");
    expect(htmlStr).toContain("https://example.com/hello");
    expect(htmlStr).toContain("256 × 256 px");
  });

  it("1-2. emitToast 呼び出し時に huboffice-toast カスタムイベントが配送されること", () => {
    const tool = new QrGeneratorTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-toast", handler);

    (tool as unknown as { emitToast: (message: string) => void }).emitToast(
      "QR画像を保存しました",
    );

    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "QR画像を保存しました",
    });
  });

  it("2-1 / 2-2. tools/shared/tool-host.utils.ts が存在し、全ツールで外部リクエスト同期とイベント配送が共通化されていること", () => {
    const helperPath = path.resolve(__dirname, "../shared/tool-host.utils.ts");
    expect(fs.existsSync(helperPath)).toBe(true);

    const qrSource = fs.readFileSync(
      path.resolve(__dirname, "qr-generator-tool.ts"),
      "utf-8",
    );
    const tableSource = fs.readFileSync(
      path.resolve(__dirname, "../table-converter/table-converter-tool.ts"),
      "utf-8",
    );
    const warekiSource = fs.readFileSync(
      path.resolve(__dirname, "../wareki-converter/wareki-converter-tool.ts"),
      "utf-8",
    );

    expect(qrSource).toContain("tool-host.utils");
    expect(tableSource).toContain("tool-host.utils");
    expect(warekiSource).toContain("tool-host.utils");
  });
});
