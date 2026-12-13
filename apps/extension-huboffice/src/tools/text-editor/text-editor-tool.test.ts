import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { TextEditorTool } from "./text-editor-tool";

/**
 * テスト仕様: TextEditorTool コンポーネント・UI規約仕様 (text-editor-tool.test.ts)
 *
 * - 仕様1: 入力欄と出力欄の 2 つの wa-textarea、処理選択 UI (wa-select)、変換実行ボタン、コピーボタン、入力へコピーボタン、クリアボタンを描画すること
 * - 仕様2: 入力テキストをセットして executeTransform を実行すると選択中プリセット（Excel方眼紙TSV / 空白行削除）の変換結果が出力欄状態に反映されること
 * - 仕様3: copyOutputToInput により変換結果が入力欄へコピーされ、トースト通知が発火し、別の変換処理へ連続適用できること
 * - 仕様4: resetAll により入力テキスト・出力テキスト・サマリー状態が初期化されること
 * - 仕様5: emitToast により huboffice-toast カスタムイベントが発火すること
 * - 仕様6: テンプレート内の全 wa-tooltip に trigger="hover" が指定され、非推奨サイズ属性が使われていないこと
 * - 仕様7: text-editor-tool.scss にカラー直値・!important・@extend が含まれないこと
 * - 仕様8: テキストエリアが画面の高さいっぱいに伸びるよう :host〜__field まで flex 伸長レイアウトが定義されていること (#752)
 * - 仕様9: 入力欄と出力欄の間に共通方向インジケーター（@include tool-direction-indicator / .text-editor-tool__direction）が描画されること (#740)
 */
describe("TextEditorTool コンポーネント仕様", () => {
  it("入力欄と出力欄の2つの wa-textarea、処理選択 UI、実行・コピー・クリアボタンを描画すること", () => {
    const tool = new TextEditorTool();
    const htmlStr = flattenTemplate(tool.render());

    const textareaCount = (htmlStr.match(/<wa-textarea\b/g) ?? []).length;
    expect(textareaCount).toBe(2);
    expect(htmlStr).toContain("<wa-select");
    expect(htmlStr).toContain("Excel方眼紙TSV");
    expect(htmlStr).toContain("空白行を削除");
    expect(htmlStr).toContain("変換実行");
    expect(htmlStr).toMatch(/id="?text-editor-copy-to-input-btn"?/);
    expect(htmlStr).toMatch(/name="?angles-left-solid-full"?/);
    expect(htmlStr).toMatch(/name="?copy-solid-full"?/);
    expect(htmlStr).toMatch(/name="?trash-solid-full"?/);
  });

  it("入力テキストをセットして executeTransform を実行すると選択中プリセットの変換結果が outputText に反映されること", () => {
    const tool = new TextEditorTool();
    tool.inputText = "\t\t項目1\t\t値1\t\n\t\t\n\t項目2\t\t\t値2";
    tool.executeTransform();

    expect(tool.outputText).toBe("項目1\t値1\n項目2\t値2");
    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("2行");

    tool.selectedPresetId = "remove-blank-lines";
    tool.inputText = "行1\n   \n\u3000\n行2";
    tool.executeTransform();
    expect(tool.outputText).toBe("行1\n行2");
    expect(tool.inputLineCount).toBe(4);
    expect(tool.outputLineCount).toBe(2);
  });

  it("copyOutputToInput により変換結果が入力テキストへコピーされ連続変換できること", () => {
    const tool = new TextEditorTool();
    const handler = vi.fn();
    tool.addEventListener("huboffice-toast", handler);

    // 変換結果が空のときはコピーせず、ボタンも disabled であること
    const emptyHtml = flattenTemplate(tool.render());
    expect(emptyHtml).toMatch(
      /<wa-button[^>]*id="?text-editor-copy-to-input-btn"?[^>]*\bdisabled\b/,
    );
    tool.copyOutputToInput();
    expect(tool.inputText).toBe("");
    expect(handler).not.toHaveBeenCalled();

    // 変換実行後にコピーすると入力テキストへ反映され、通知イベントが発火すること
    tool.inputText = "行1\n   \n行2";
    tool.selectedPresetId = "remove-blank-lines";
    tool.executeTransform();
    expect(tool.outputText).toBe("行1\n行2");

    tool.copyOutputToInput();
    expect(tool.inputText).toBe("行1\n行2");
    expect(tool.outputText).toBe("行1\n行2");
    expect(handler).toHaveBeenCalledTimes(2);
    expect((handler.mock.calls[1][0] as CustomEvent).detail).toEqual({
      message: "変換結果を入力テキストにコピーしました。",
      variant: "success",
    });

    const filledHtml = flattenTemplate(tool.render());
    expect(filledHtml).not.toMatch(
      /<wa-button[^>]*id="?text-editor-copy-to-input-btn"?[^>]*\bdisabled\b/,
    );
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

  it("テキストエリアが画面の高さいっぱいに伸びる全高レイアウトと2ペイン構成が定義されていること", () => {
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
    expect(scss).toMatch(/:host\s*\{[^}]*display:\s*flex/s);
    expect(scss).toMatch(/:host\s*\{[^}]*flex:\s*1/s);
    expect(scss).toMatch(/\.text-editor-tool\s*\{[^}]*flex:\s*1/s);
    expect(scss).toMatch(/\.text-editor-tool__card\s*\{[^}]*flex:\s*1/s);
    expect(scss).toMatch(/\.text-editor-tool__panes\s*\{[^}]*flex:\s*1/s);
    expect(scss).toMatch(/\.text-editor-tool__field\s*\{[^}]*flex:\s*1/s);
    expect(scss).toMatch(
      /\.text-editor-tool__textarea::part\(textarea-wrapper\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
    );
    expect(scss).not.toContain("clamp(280px, 46dvh, 520px)");
    expect(scss).toMatch(
      /@container\s*\([^)]*inline-size[^)]*\)[\s\S]*\.text-editor-tool__panes[\s\S]*minmax\(0,\s*1fr\)/,
    );
    expect(scss).toMatch(
      /@container\s*\([^)]*inline-size[^)]*\)[\s\S]*\.text-editor-tool__controls/,
    );
    expect(scss).toMatch(
      /\.text-editor-tool__label\s*\{[^}]*font-size:\s*var\(--wa-font-size-m\)/,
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
