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
 *
 * 3. 大画面向け左右均衡・3列出力カードレイアウト仕様 (#740)
 *    - 3-1. 入力テキストエリアに .qr-tool__textarea クラスが付与され、大画面での伸縮・最大幅 1200px・見出し/ラベルサイズ(--wa-font-size-m)・出力 3 列グリッドが定義されていること
 *    - 3-2. qr-generator-tool.scss にカラー直値・!important・@extend が含まれないこと
 *    - 3-3. 未入力時に生成前後でサイズが変わらないよう wa-skeleton を用いたプレビュー・出力枠のスケルトンが描画されること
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

  it("1-2. emitToast 呼び出し時に huboffice-toast カスタムイベントが variant 付きで配送されること", () => {
    const tool = new QrGeneratorTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-toast", handler);

    (
      tool as unknown as {
        emitToast: (message: string, variant?: string) => void;
      }
    ).emitToast("QR画像を保存しました", "success");

    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "QR画像を保存しました",
      variant: "success",
    });

    const warnHandler = vi.fn();
    tool.addEventListener("huboffice-toast", warnHandler);
    void (
      tool as unknown as {
        handleDownload: (preset: {
          id: string;
          label: string;
          size: number;
          description: string;
        }) => Promise<void>;
      }
    ).handleDownload({ id: "s", label: "S", size: 128, description: "test" });

    expect(warnHandler).toHaveBeenCalledTimes(1);
    expect((warnHandler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "QRコードの生成を待ってから再度お試しください。",
      variant: "warning",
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

  it("3-1. 大画面向け最大幅1200px・ラベルサイズ(--wa-font-size-m)・左右高さ揃え・出力3列グリッドが定義されていること", () => {
    const tool = new QrGeneratorTool();
    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("qr-tool__textarea");
    expect(htmlStr).toContain('size="m"');

    const scssPath = path.resolve(__dirname, "qr-generator-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");

    expect(scssContent).toContain("max-width: 1200px");
    expect(scssContent).toContain("align-items: stretch");
    expect(scssContent).toContain("repeat(3, minmax(0, 1fr))");
    expect(scssContent).toMatch(
      /\.qr-tool__export-section\s*\{[^}]*@include\s+surface-card/,
    );
    expect(scssContent).toMatch(
      /\.qr-tool__label\s*\{[^}]*font-size:\s*var\(--wa-font-size-m\)/,
    );
    expect(scssContent).toMatch(
      /\.qr-tool__section-heading\s*\{[^}]*font-size:\s*var\(--wa-font-size-m\)/,
    );
    expect(scssContent).toMatch(
      /\.qr-tool__textarea::part\(textarea-wrapper\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
    );
    expect(scssContent).toMatch(
      /\.qr-tool__textarea::part\(textarea\)\s*\{[^}]*word-break:\s*break-all/,
    );
  });

  it("3-2. qr-generator-tool.scss にカラー直値・!important・@extend が含まれないこと", () => {
    const scssPath = path.resolve(__dirname, "qr-generator-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    expect(scssContent).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(scssContent).not.toMatch(/\brgba?\(/i);
    expect(scssContent).not.toMatch(/!important/i);
    expect(scssContent).not.toMatch(/@extend\b/);
  });

  it("3-3. 未入力時に生成前後でサイズが変わらないよう wa-skeleton によるプレビュー枠と出力枠が表示されること", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "qr-generator-tool.ts"),
      "utf-8",
    );
    expect(source).toContain(
      "@awesome.me/webawesome/dist/components/skeleton/skeleton.js",
    );

    const tool = new QrGeneratorTool();
    const emptyHtml = flattenTemplate(tool.render());
    expect(emptyHtml).toContain("<wa-skeleton");
    expect(emptyHtml).toContain("qr-tool__preview-card");
    expect(emptyHtml).toContain("qr-tool__export-section");
    expect(emptyHtml).toContain("qr-tool__size-row--skeleton");
    expect(emptyHtml).not.toContain("<wa-qr-code");
  });
});
