import { describe, it, expect, vi, beforeEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import { flattenTemplate } from "@shared/utils";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { LayoutState } from "../../types/view/ui.types";
import { GuideView } from "./guide-view";

/**
 * テスト仕様一覧:
 * 1. ヘッダーに「パラメータ属性説明」タイトルと「ワークスペースへ戻る」ボタン（#btn-guide-back, trigger="hover"）が描画されること
 * 2. 左タブ（placement="start"）で「文字列」「選択肢」「日付」「日時」「年度」の5タブが描画されること
 * 3. 各タブで機能概要・目的・Before/After 具体例・インタラクティブプレビュー領域が描画され、日付・日時タブでは「曜日を含める」スイッチが描画（compact 時は無効化）されること
 * 4. 戻る操作で layoutUiController.openWorkspace() が呼び出されること
 * 5. guide-view.scss にカラー直値・!important・@extend が含まれず、theme-transition が適用されていること
 */

describe("GuideView Component", () => {
  let view: GuideView;
  let mockLayout: {
    state: LayoutState;
    openWorkspace: ReturnType<typeof vi.fn>;
    openGuide: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockLayout = {
      state: {
        activeView: "guide",
        templateMode: "create",
        settingsTab: "tags",
        guideTab: "text",
        transferMode: null,
        isSearchDialogOpen: false,
        isShortcutHelpOpen: false,
        isTransferDialogOpen: false,
      },
      openWorkspace: vi.fn(),
      openGuide: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };

    view = new GuideView();
    view.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("ヘッダー・戻るボタン・4つの左タブと文字列タブの具体例・インタラクティブプレビューを描画すること", () => {
    const htmlStr = flattenTemplate(view.render());
    expect(htmlStr).toContain("パラメータ属性説明");
    expect(htmlStr).toContain('id="btn-guide-back"');
    expect(htmlStr).toContain('for="btn-guide-back" trigger="hover"');
    expect(htmlStr).toContain("<wa-tab-group");
    expect(htmlStr).toContain('placement="start"');
    expect(htmlStr).toContain('panel="text"');
    expect(htmlStr).toContain('panel="choice"');
    expect(htmlStr).toContain('panel="date"');
    expect(htmlStr).toContain('panel="datetime"');
    expect(htmlStr).toContain('panel="fiscalYear"');
    expect(htmlStr).toContain("guide-view__example");
    expect(htmlStr).toContain("guide-view__preview");
    expect(htmlStr).toContain("文字種変換");
    expect(htmlStr).toContain("整形オプション");
    expect(htmlStr).toContain("<wa-textarea");
  });

  it("文字列プレビューで複数行入力をオフにすると入力欄と出力欄が wa-input に切り替わり、自動改行時は出力欄が wa-textarea になること", () => {
    view.updateTextPreview({ multiline: false, bulleted: false });
    const singleLineHtml = flattenTemplate(view.render());
    const textPanelMatch = singleLineHtml.match(
      /<wa-tab-panel[^>]*name="text"[^>]*>([\s\S]*?)<\/wa-tab-panel>/,
    );
    const textPanelHtml = textPanelMatch?.[1] ?? "";
    expect(textPanelHtml).toMatch(/<wa-input\s+label="入力サンプル"/);
    expect(textPanelHtml).toMatch(
      /<wa-input\s+class="guide-view__output-control"/,
    );
    expect(textPanelHtml).not.toMatch(/<wa-textarea\s+label="入力サンプル"/);

    view.updateTextPreview({
      multiline: false,
      autoWrapEnabled: true,
      autoWrapLength: 5,
    });
    const wrappedHtml = flattenTemplate(view.render());
    const wrappedPanelMatch = wrappedHtml.match(
      /<wa-tab-panel[^>]*name="text"[^>]*>([\s\S]*?)<\/wa-tab-panel>/,
    );
    const wrappedPanelHtml = wrappedPanelMatch?.[1] ?? "";
    expect(wrappedPanelHtml).toMatch(/<wa-input\s+label="入力サンプル"/);
    expect(wrappedPanelHtml).toMatch(
      /<wa-textarea\s+class="guide-view__output-control"/,
    );
  });

  it("選択肢・日付・日時タブ選択時に対応する属性説明とインタラクティブプレビューを描画すること", () => {
    mockLayout.state.guideTab = "choice";
    const choiceHtml = flattenTemplate(view.render());
    expect(choiceHtml).toContain("ラジオボタン");
    expect(choiceHtml).toContain("ドロップダウンリスト");
    expect(choiceHtml).toContain("リストセット");
    expect(choiceHtml).toContain('id="guide-choice-opt-input"');
    expect(choiceHtml).toContain('id="btn-guide-add-choice-opt"');
    expect(choiceHtml).toContain(
      'for="btn-guide-add-choice-opt" trigger="hover"',
    );
    expect(choiceHtml).toContain('label="初期選択値"');
    expect(choiceHtml).toContain('aria-label="上へ移動"');
    expect(choiceHtml).toContain('aria-label="下へ移動"');
    expect(choiceHtml).toContain("作成画面での表示イメージ");

    mockLayout.state.guideTab = "date";
    const dateHtml = flattenTemplate(view.render());
    expect(dateHtml).toContain("西暦8桁");
    expect(dateHtml).toContain("範囲指定");
    expect(dateHtml).toContain("guide-view__group");
    expect(dateHtml).toContain("guide-view__sub-option");
    expect(dateHtml).toContain("作成画面での表示イメージ");
    expect(dateHtml).toContain("<datepicker-input");
    expect(dateHtml).toContain("曜日を含める");

    mockLayout.state.guideTab = "datetime";
    const datetimeHtml = flattenTemplate(view.render());
    expect(datetimeHtml).toContain("タイムスタンプ");
    expect(datetimeHtml).toContain("経過時間");
    expect(datetimeHtml).toContain("guide-view__sub-option");
    expect(datetimeHtml).toContain("作成画面での表示イメージ");
    expect(datetimeHtml).toContain("曜日を含める");

    view.updateDatePreview("datetime", { dateOutputFormat: "compact" });
    const compactDatetimeHtml = flattenTemplate(view.render());
    const datetimePanelHtml =
      compactDatetimeHtml.match(
        /<wa-tab-panel[^>]*name="datetime"[^>]*>([\s\S]*?)<\/wa-tab-panel/,
      )?.[1] ?? "";
    const weekdaySwitchMatch = datetimePanelHtml.match(
      /<wa-switch\b(?:(?!<\/wa-switch)[\s\S])*?曜日を含める[\s\S]*?<\/wa-switch\s*>/,
    );
    expect(weekdaySwitchMatch).not.toBeNull();
    expect(weekdaySwitchMatch?.[0]).toContain("disabled");

    mockLayout.state.guideTab = "fiscalYear";
    const fiscalYearHtml = flattenTemplate(view.render());
    expect(fiscalYearHtml).toContain("和暦略称");
    expect(fiscalYearHtml).toContain("全角変換");
    expect(fiscalYearHtml).toContain("4/1");
    expect(fiscalYearHtml).toContain("作成画面での表示イメージ");
    expect(fiscalYearHtml).toContain("<wa-select");
  });

  it("戻るボタンハンドラでワークスペースへ戻ること", () => {
    view.handleBackToWorkspace();
    expect(mockLayout.openWorkspace).toHaveBeenCalledTimes(1);
  });

  it("guide-view.scss がトークンと既存 Mixin を使用し、直値・!important・@extend を含まないこと", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "guide-view.scss"),
      "utf-8",
    );
    expect(scss).toContain("@include theme-transition");
    expect(scss).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(scss).not.toMatch(/\brgba?\s*\(/);
    expect(scss).not.toContain("!important");
    expect(scss).not.toContain("@extend");
  });
});
