import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { TextEditorTool } from "./text-editor-tool";

/**
 * テスト仕様: TextEditorTool コンポーネント・UI規約仕様 (text-editor-tool.test.ts)
 *
 * - 仕様1: 入力欄と出力欄の 2 つの wa-textarea、処理選択 UI (wa-select)、変換実行ボタン、コピーボタン、クリアボタンを描画すること
 * - 仕様2: 入力テキストをセットして executeTransform を実行すると Excel方眼紙TSV 変換結果が出力欄状態に反映されること
 * - 仕様3: resetAll により入力テキスト・出力テキスト・サマリー状態が初期化されること
 * - 仕様4: emitToast により huboffice-toast カスタムイベントが発火すること
 * - 仕様5: テンプレート内の全 wa-tooltip に trigger="hover" が指定され、非推奨サイズ属性が使われていないこと
 * - 仕様6: text-editor-tool.scss にカラー直値・!important・@extend が含まれないこと
 * - 仕様7: 大画面向けに上部コントロールバー＋左右50:50の2ペインエディタ・サイズアップ・レスポンシブ高さ(clamp/dvh)が実装されていること (#740)
 * - 仕様8: 入力欄と出力欄の間に共通方向インジケーター（@include tool-direction-indicator / .text-editor-tool__direction）が描画されること (#740)
 */
describe("TextEditorTool コンポーネント仕様", () => {
  it("入力欄と出力欄の2つの wa-textarea、処理選択 UI、実行・コピー・クリアボタンを描画すること", () => {
    const tool = new TextEditorTool();
    const htmlStr = flattenTemplate(tool.render());

    const textareaCount = (htmlStr.match(/<wa-textarea\b/g) ?? []).length;
    expect(textareaCount).toBe(2);
    expect(htmlStr).toContain("<wa-select");
    expect(htmlStr).toContain("Excel方眼紙TSV");
    expect(htmlStr).toContain("変換実行");
    expect(htmlStr).toContain('name="copy-solid-full"');
    expect(htmlStr).toContain('name="trash-solid-full"');
  });

  it("入力テキストをセットして executeTransform を実行すると変換結果が outputText に反映されること", () => {
    const tool = new TextEditorTool();
    tool.inputText = "\t\t項目1\t\t値1\t\n\t\t\n\t項目2\t\t\t値2";
    tool.executeTransform();

    expect(tool.outputText).toBe("項目1\t値1\n項目2\t値2");
    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("2行");
  });

  it("resetAll を実行すると入力欄と出力欄が初期化されること", () => {
    const tool = new TextEditorTool();
    tool.inputText = "A\t\tB";
    tool.executeTransform();
    expect(tool.outputText).toBe("A\tB");

    tool.resetAll();
    expect(tool.inputText).toBe("");
    expect(tool.outputText).toBe("");
  });

  it("emitToast および変換実行で variant 付き huboffice-toast カスタムイベントが配送されること", () => {
    const tool = new TextEditorTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-toast", handler);

    (
      tool as unknown as {
        emitToast: (message: string, variant?: string) => void;
      }
    ).emitToast("変換しました", "success");

    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "変換しました",
      variant: "success",
    });

    tool.inputText = "A\t\tB";
    tool.executeTransform();
    expect(handler).toHaveBeenCalledTimes(2);
    expect((handler.mock.calls[1][0] as CustomEvent).detail).toEqual({
      message: "テキストを変換しました。",
      variant: "success",
    });
  });

  it("テンプレート内の全 wa-tooltip に trigger='hover' が明示指定され、非推奨サイズ属性がないこと", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "text-editor-tool.ts"),
      "utf-8",
    );
    const matches = source.match(/<wa-tooltip\b[^>]*>/g) ?? [];
    expect(matches.length).toBeGreaterThan(0);
    for (const tag of matches) {
      expect(tag).toContain('trigger="hover"');
    }
    expect(source).not.toMatch(/size\s*=\s*["'](?:small|medium|large)["']/);
  });

  it("text-editor-tool.scss にカラー直値・!important・@extend が含まれないこと", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "text-editor-tool.scss"),
      "utf-8",
    );
    expect(scss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(scss).not.toMatch(/\brgba?\(/i);
    expect(scss).not.toMatch(/!important/i);
    expect(scss).not.toMatch(/@extend\b/);
  });

  it("大画面向けに上部コントロールバーと左右2ペイン(.text-editor-tool__panes)・レスポンシブ高さ・サイズアップが定義されていること", () => {
    const tool = new TextEditorTool();
    const htmlStr = flattenTemplate(tool.render());

    expect(htmlStr).toContain("text-editor-tool__panes");
    expect(htmlStr).toContain('size="m"');
    expect(htmlStr).toContain('size="s"');

    const scss = fs.readFileSync(
      path.resolve(__dirname, "text-editor-tool.scss"),
      "utf-8",
    );
    expect(scss).toContain("max-width: 1200px");
    expect(scss).toContain("dvh");
    expect(scss).toMatch(
      /@container\s*\([^)]*inline-size[^)]*\)[\s\S]*\.text-editor-tool__panes[\s\S]*minmax\(0,\s*1fr\)/,
    );
    expect(scss).toMatch(
      /@container\s*\([^)]*inline-size[^)]*\)[\s\S]*\.text-editor-tool__controls/,
    );
    expect(scss).toMatch(
      /\.text-editor-tool__label\s*\{[^}]*font-size:\s*var\(--wa-font-size-m\)/,
    );
    expect(scss).toMatch(
      /\.text-editor-tool__textarea::part\(textarea-wrapper\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
    );
  });

  it("入力欄と出力欄の間に方向インジケーターバッジ(.text-editor-tool__direction)が配置されていること", () => {
    const tool = new TextEditorTool();
    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("text-editor-tool__direction");
    expect(htmlStr).toContain("text-editor-tool__direction-badge");

    const scss = fs.readFileSync(
      path.resolve(__dirname, "text-editor-tool.scss"),
      "utf-8",
    );
    expect(scss).toContain("@include tool-direction-indicator");
    expect(scss).toContain("minmax(0, 1fr) auto minmax(0, 1fr)");
  });
});
