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
 *
 * 3. 大画面向け上下段・グルーピンググリッドレイアウト仕様 (#740)
 *    - 3-1. 変換結果が西暦・和暦のグループ見出しと拡張パターンを含めて描画されること
 *    - 3-2. 最大幅1200px・上下段構成（入力横並び・水平揃えバッジ・結果グループ2列カード）とラベルサイズ(--wa-font-size-s)が定義されていること
 *    - 3-3. wareki-converter-tool.scss にカラー直値・!important・@extend が含まれないこと
 *
 * 4. 未変換時の出力パターンスケルトン表示仕様 (#758)
 *    - 4-1. 初期状態（未入力時）において、ヒント文とともに西暦（8件）・和暦（9件）のグループ見出し・各フォーマットラベル・値/アイコン領域の wa-skeleton が描画され、コピーボタンが描画されないこと
 *    - 4-2. 不正な日付入力（エラー状態）でも、エラー通知の下にヒント文と変換結果のスケルトン表示が維持されること
 *    - 4-3. 有効な日付を入力すると、ヒント文を維持したままスケルトン表示から通常の変換結果（コピー可能なボタン一覧）へ切り替わること
 *    - 4-4. wareki-converter-tool.ts で skeleton.js がインポートされ、wareki-converter-tool.scss にスケルトン用スタイルが定義されていること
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

  it("3-1. 変換結果が西暦・和暦でグルーピングされ、拡張変換パターンが描画されること", () => {
    const tool = new WarekiConverterTool();
    tool.applyExternalInput("2026-04-01");

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("wareki-tool__groups");
    expect(htmlStr).toContain("wareki-tool__group");
    expect(htmlStr).toContain("20260401");
    expect(htmlStr).toContain("R080401");
    expect(htmlStr).toContain("令8.4.1");
  });

  it("3-2. 最大幅1200px・上下段構成（入力横並び・水平揃えバッジ・結果グループ2列カード）が定義されていること", () => {
    const scssPath = path.resolve(__dirname, "wareki-converter-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");

    expect(scssContent).toContain("max-width: 1200px");
    expect(scssContent).toMatch(
      /\.wareki-tool__group\s*\{[^}]*@include\s+surface-card/,
    );
    expect(scssContent).toMatch(
      /@container\s*\([^)]*inline-size[^)]*\)[\s\S]*\.wareki-tool__inputs/,
    );
    expect(scssContent).toMatch(
      /@container\s*\([^)]*inline-size[^)]*\)[\s\S]*\.wareki-tool__groups/,
    );
    expect(scssContent).toContain("repeat(2, minmax(0, 1fr))");
    expect(scssContent).toMatch(
      /\.wareki-tool__label\s*\{[^}]*font-size:\s*var\(--wa-font-size-s\)/,
    );
    expect(scssContent).toMatch(
      /\.wareki-tool__copy-label\s*\{[^}]*font-size:\s*var\(--wa-font-size-s\)/,
    );
    expect(scssContent).toContain("align-items: end");
    expect(scssContent).toContain("var(--wa-form-control-height)");
  });

  it("3-3. wareki-converter-tool.scss にカラー直値・!important・@extend が含まれないこと", () => {
    const scssPath = path.resolve(__dirname, "wareki-converter-tool.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    expect(scssContent).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(scssContent).not.toMatch(/\brgba?\(/i);
    expect(scssContent).not.toMatch(/!important/i);
    expect(scssContent).not.toMatch(/@extend\b/);
  });

  it("4-1. 初期状態（未入力時）において、ヒント文とともに西暦（8件）・和暦（9件）のグループ・全パターンラベル・wa-skeleton が描画され、コピーボタンが描画されないこと", () => {
    const tool = new WarekiConverterTool();
    const emptyHtml = flattenTemplate(tool.render());

    expect(emptyHtml).toContain("wareki-tool__hint");
    expect(emptyHtml).toContain("wareki-tool__results");
    expect(emptyHtml).toContain("wareki-tool__groups");
    expect(emptyHtml).toContain("wareki-tool__copy-row--skeleton");
    expect(emptyHtml).toContain("<wa-skeleton");
    expect(emptyHtml).toContain('effect="none"');
    expect(emptyHtml).not.toContain("<button");

    expect(emptyHtml).toContain("西暦");
    expect(emptyHtml).toContain("8件");
    expect(emptyHtml).toContain("和暦");
    expect(emptyHtml).toContain("9件");

    const expectedLabels = [
      "スラッシュ（0埋め）",
      "スラッシュ（0なし）",
      "ハイフン（ISO）",
      "ドット",
      "8桁数値",
      "日本語（曜日あり）",
      "日本語（曜日なし）",
      "年度",
      "日本語（0埋め）",
      "英字略記（ドット）",
      "英字（スラッシュ）",
      "英字（ハイフン）",
      "英字6桁",
      "漢字1文字略記",
    ];
    for (const label of expectedLabels) {
      expect(emptyHtml).toContain(label);
    }
  });

  it("4-2. 不正な日付入力（エラー状態）でも、エラー通知の下にヒント文と変換結果のスケルトン表示が維持されること", () => {
    const tool = new WarekiConverterTool();
    tool.applyExternalInput("not-a-valid-date");

    const errorHtml = flattenTemplate(tool.render());
    expect(errorHtml).toContain('variant="danger"');
    expect(errorHtml).toContain("wareki-tool__hint");
    expect(errorHtml).toContain("wareki-tool__copy-row--skeleton");
    expect(errorHtml).toContain("<wa-skeleton");
    expect(errorHtml).not.toContain("<button");
  });

  it("4-3. 有効な日付を入力すると、ヒント文を維持したままスケルトン表示から通常の変換結果（コピー可能なボタン一覧）へ切り替わること", () => {
    const tool = new WarekiConverterTool();
    tool.applyExternalInput("2026-04-01");

    const resultHtml = flattenTemplate(tool.render());
    expect(resultHtml).not.toContain("<wa-skeleton");
    expect(resultHtml).not.toContain("wareki-tool__copy-row--skeleton");
    expect(resultHtml).toContain("wareki-tool__hint");
    expect(resultHtml).toContain("<button");
    expect(resultHtml).toContain("2026/04/01");
    expect(resultHtml).toContain("R080401");
  });

  it("4-4. wareki-converter-tool.ts で skeleton.js がインポートされ、wareki-converter-tool.scss にスケルトン用スタイルが定義されていること", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "wareki-converter-tool.ts"),
      "utf-8",
    );
    expect(source).toContain(
      "@awesome.me/webawesome/dist/components/skeleton/skeleton.js",
    );

    const scss = fs.readFileSync(
      path.resolve(__dirname, "wareki-converter-tool.scss"),
      "utf-8",
    );
    expect(scss).toMatch(
      /\.wareki-tool__copy-row\s*\{[^}]*box-sizing:\s*border-box/s,
    );
    expect(scss).toContain(".wareki-tool__copy-row--skeleton");
    expect(scss).toContain(".wareki-tool__skeleton-value");
    expect(scss).toContain(".wareki-tool__skeleton-icon");
  });
});
