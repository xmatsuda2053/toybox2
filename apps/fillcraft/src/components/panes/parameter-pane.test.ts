import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { TemplateRecord } from "../../db/models/index";
import type { FillCraftState, LayoutState } from "../../types/view/ui.types";
import { ParameterPane } from "./parameter-pane";
import { shouldBlurParamOnFocusOut } from "./parameter-pane.templates";

/**
 * テスト仕様一覧:
 * 1. 作成モード（templateMode="create"）:
 *    - ペインヘッダーにラベルなしの「パラメータ入力値をリセット」アイコンボタン（#btn-reset-params, trigger="hover"）が描画され、押下で resetParamValues が呼ばれること
 *    - 5種類のパラメータ（1行/複数行 text, radio, select, date, datetime）が .parameter-pane__card カードレイアウト（ヘッダーに {{}} なしのパラメータ名）で描画され、重複ラベルを排除し aria-label が付与されること
 *    - activeParamName と一致するパラメータカードに .parameter-pane__card--active が付与され、カード内フォーカス遷移では編集中状態が解除されないこと
 *    - parameter-pane.scss にカード共通のホバー（--fillcraft-border-hover）および編集中・フォーカス中（:focus-within / .parameter-pane__card--active）強調スタイルが定義されていること
 *    - date には <datepicker-input>、datetime には enable-time 付き <datepicker-input> を再利用し、右隣に現在日付／現在日時リセットボタン（trigger="hover"ツールチップ付き）を描画すること
 *    - 箇条書き有効な date / datetime では複数行の入力 UI、各行のリセット・削除ボタン（1行のみ時は削除不可、trigger="hover"ツールチップ付き）、および行追加ボタンを描画し、各操作ハンドラがコントローラーを呼ぶこと
 *    - リストセット紐づけ時はセット登録項目のみ選択肢に描画し、未使用時はインライン選択肢を描画すること
 *    - 編集モード（templateMode="edit"）:
 *    - 各パラメータ属性設定カードのヘッダー（.parameter-pane__param-name）に {{}} を含まないパラメータ名のみが表示されること
 *    - 各パラメータの属性種別変更・文字列設定（1行/複数行・箇条書き・初期値）・リストセット紐づけ／変更／解除・日付初期値切替 UI を描画すること
 *    - date / datetime の属性設定が「初期値」「出力形式」「出力オプション」の3つのサブカード（.parameter-pane__group）にグルーピングされ、「曜日を含める」「箇条書き」「範囲指定」スイッチ（compact 選択時は「曜日を含める」無効化）、範囲指定有効時の日数・時間数値入力欄（.parameter-pane__sub-option）、および出力形式ラジオボタン（西暦／和暦／西暦8桁またはタイムスタンプ、初期値 western）を描画し、種別ラベルが「日付」「日時」であること
 *    - 文字列パラメータ（1行／複数行）の属性設定が「入力設定」「文字種変換」「整形オプション」の3つのサブカード（.parameter-pane__group）にグルーピングされ、文字種変換ラジオボタン（デフォルト／全角変換／半角変換）および整形チェックボックス（数値カンマ区切り／自動改行／先頭半角空白＋数値入力欄）を描画すること
 *    - 各サブカードに見出し（.parameter-pane__group-title）のみが描画され（ヒント文は描画しない）、parameter-pane.scss で .parameter-pane__group にサブ背景色・境界線・theme-transition が適用されていること
 *    - 文字列整形オプションの全選択肢が .parameter-pane__checkbox-row で統一され、parameter-pane.scss で行高と共通数値入力欄（.parameter-pane__number-input）の高さが 28px に統一されていること
 *    - 文字列整形オプションの数値入力欄の水平位置を揃えるため、単位ラベルに .parameter-pane__unit--fixed が付与され、parameter-pane.scss で固定最小幅が定義されていること
 *    - リストセット選択ダイアログで単一セットを選択して確定すると listSetId が紐づき、解除操作でクリアされること
 */

function createSampleTemplate(): TemplateRecord {
  const now = new Date();
  return {
    id: 1,
    title: "総合テスト定型文",
    content: "{{件名}} {{詳細}} {{区分}} {{優先度}} {{日付}} {{日時}}",
    tagIds: [],
    parameters: [
      {
        name: "件名",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "定期連絡",
      },
      {
        name: "詳細",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
      },
      {
        name: "区分",
        type: "radio",
        inlineOptions: ["通常", "至急"],
        defaultValue: "通常",
      },
      {
        name: "優先度",
        type: "select",
        listSetId: 5,
        inlineOptions: ["最優先"],
        defaultValue: "中",
      },
      {
        name: "日付",
        type: "date",
        dateDefaultMode: "today",
      },
      {
        name: "日時",
        type: "datetime",
        dateDefaultMode: "empty",
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

describe("ParameterPane Component", () => {
  let pane: ParameterPane;
  let mockFillCraft: {
    state: FillCraftState;
    selectedTemplate: TemplateRecord | undefined;
    setParamValue: ReturnType<typeof vi.fn>;
    setActiveParamName: ReturnType<typeof vi.fn>;
    resetParamValues: ReturnType<typeof vi.fn>;
    resetDateParamToNow: ReturnType<typeof vi.fn>;
    addDateListItem: ReturnType<typeof vi.fn>;
    removeDateListItem: ReturnType<typeof vi.fn>;
    setDateListItemValue: ReturnType<typeof vi.fn>;
    updateTemplateDraft: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };
  let mockLayout: {
    state: LayoutState;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    const template = createSampleTemplate();
    const now = new Date();
    mockFillCraft = {
      selectedTemplate: template,
      state: {
        templates: [template],
        filteredTemplates: [template],
        tags: [],
        listSets: [
          {
            id: 5,
            name: "優先度セット",
            options: ["高", "中", "低"],
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 6,
            name: "保留セット",
            options: ["保留", "最優先"],
            createdAt: now,
            updatedAt: now,
          },
        ],
        selectedTemplateId: 1,
        selectedTagIds: [],
        uncategorizedOnly: false,
        searchKeyword: "",
        paramValues: { 件名: "定期連絡", 区分: "通常", 優先度: "中" },
        activeParamName: null,
        outputSegments: [],
        outputPlainText: "",
        outputMetrics: { charCount: 0, lineCount: 0 },
      },
      setParamValue: vi.fn(),
      setActiveParamName: vi.fn(),
      resetParamValues: vi.fn(),
      resetDateParamToNow: vi.fn(),
      addDateListItem: vi.fn(),
      removeDateListItem: vi.fn(),
      setDateListItemValue: vi.fn(),
      updateTemplateDraft: vi.fn().mockResolvedValue(undefined),
      subscribe: vi.fn(() => () => {}),
    };
    mockLayout = {
      state: {
        activeView: "workspace",
        templateMode: "create",
        settingsTab: "tags",
        guideTab: "text",
        transferMode: null,
        isSearchDialogOpen: false,
        isShortcutHelpOpen: false,
        isTransferDialogOpen: false,
      },
      subscribe: vi.fn(() => () => {}),
    };

    pane = new ParameterPane();
    pane.fillCraftController = mockFillCraft as unknown as FillCraftController;
    pane.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("作成モードで5属性の入力UIとヘッダーのリセットアイコンボタン（hoverツールチップ付き）を描画すること", () => {
    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain("パラメータ入力");
    expect(htmlStr).toContain('id="btn-reset-params"');
    expect(htmlStr).toContain('for="btn-reset-params" trigger="hover"');
    expect(htmlStr).toContain("parameter-pane__header-icon");
    expect(htmlStr).toContain("<wa-input");
    expect(htmlStr).toContain("<wa-textarea");
    expect(htmlStr).toContain("<wa-radio-group");
    expect(htmlStr).toContain("通常");
    expect(htmlStr).toContain("<wa-select");
    expect(htmlStr).toContain("高");
    const selectMatch = htmlStr.match(
      /<wa-select[^>]*aria-label="優先度"[^>]*>([\s\S]*?)<\/wa-select>/,
    );
    expect(selectMatch?.[1] ?? "").not.toContain("最優先");
    expect(htmlStr).toContain("<datepicker-input");
    expect(htmlStr).toContain('data-param-name="件名"');
    expect(htmlStr).toContain('data-param-name="日時"');
    expect(htmlStr).toContain("enable-time");
    expect(htmlStr).toContain("parameter-pane__date-row");
    expect(htmlStr).toContain('id="btn-reset-date-日付"');
    expect(htmlStr).toContain('for="btn-reset-date-日付" trigger="hover"');
    expect(htmlStr).toContain('id="btn-reset-date-日時"');
    expect(htmlStr).toContain('for="btn-reset-date-日時" trigger="hover"');

    pane.handleResetParams();
    expect(mockFillCraft.resetParamValues).toHaveBeenCalledTimes(1);
    pane.handleResetDateParam("日時");
    expect(mockFillCraft.resetDateParamToNow).toHaveBeenCalledWith("日時");

    const focusSpy = vi.fn();
    const scrollSpy = vi.fn();
    const dateFocusSpy = vi.fn();
    Object.defineProperty(pane, "renderRoot", {
      value: {
        querySelectorAll: () => [
          {
            tagName: "WA-INPUT",
            getAttribute: (attr: string) =>
              attr === "data-param-name" ? "件名" : null,
            scrollIntoView: scrollSpy,
            focus: focusSpy,
          },
          {
            tagName: "DATEPICKER-INPUT",
            getAttribute: (attr: string) =>
              attr === "data-param-name" ? "日時" : null,
            scrollIntoView: scrollSpy,
            focus: vi.fn(),
            shadowRoot: {
              querySelector: () => ({ focus: dateFocusSpy }),
            },
          },
        ],
      },
      configurable: true,
    });
    pane.focusParameter("件名");
    expect(focusSpy).toHaveBeenCalledTimes(1);
    pane.focusParameter("日時");
    expect(dateFocusSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledTimes(2);
  });

  it("編集モードで各パラメータの属性設定UI（インライン編集・リストセット紐づけ表示・当日/空欄選択）を描画し、リセットボタンを表示しないこと", () => {
    mockLayout.state.templateMode = "edit";
    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain("パラメータ属性設定");
    expect(htmlStr).not.toContain('id="btn-reset-params"');
    expect(htmlStr).toContain("箇条書き");
    expect(htmlStr).not.toContain("（・自動付与）");
    expect(htmlStr).toContain("parameter-pane__switches");
    expect(htmlStr).toContain("parameter-pane__default-input");
    expect(htmlStr).toContain("parameter-pane__options-section");
    expect(htmlStr).toContain("選択肢を追加");
    expect(htmlStr).toContain('id="btn-add-inline-opt-区分"');
    expect(htmlStr).toContain('for="btn-add-inline-opt-区分" trigger="hover"');
    expect(htmlStr).toContain("plus-solid-full");
    expect(htmlStr).toContain('id="btn-open-listset-区分"');
    expect(htmlStr).toContain('for="btn-open-listset-区分" trigger="hover"');
    expect(htmlStr).toContain("list-ul-solid-full");
    expect(htmlStr).toContain("inline-opt-input-区分");
    expect(htmlStr).toContain("parameter-pane__options-list");
    expect(htmlStr).toContain("parameter-pane__delete-btn");
    expect(htmlStr).not.toContain("inline-opt-input-優先度");
    expect(htmlStr).not.toContain('id="btn-add-inline-opt-優先度"');
    expect(htmlStr).toContain("parameter-pane__listset-box");
    expect(htmlStr).toContain('id="btn-change-listset-優先度"');
    expect(htmlStr).toContain('id="btn-unbind-listset-優先度"');
    expect(htmlStr).toContain("parameter-pane__option-item--readonly");
    expect(htmlStr).toContain("優先度セット");
    expect(htmlStr).toContain("高 / 中 / 低");
    expect(htmlStr).toContain("初期選択値");
    expect(htmlStr).not.toContain("選択肢の定義方法");
    expect(htmlStr).toContain("当日");
    expect(htmlStr).toContain("空欄");
    expect(htmlStr).toContain("出力形式");
    expect(htmlStr).toContain('aria-label="日付 の出力形式"');
    expect(htmlStr).toContain('aria-label="日時 の出力形式"');
    expect(htmlStr).toContain("西暦");
    expect(htmlStr).toContain("和暦");
    expect(htmlStr).toContain("西暦8桁");
    expect(htmlStr).toContain("タイムスタンプ");
  });

  it("リストセット選択ダイアログはラジオボタン単一選択を描画し、確定で listSetId 紐づけ、解除でリセットされること", async () => {
    mockLayout.state.templateMode = "edit";
    pane.handleOpenListSetDialog("優先度");
    const dialogHtml = flattenTemplate(pane.render());
    const dialogMatch = dialogHtml.match(
      /<wa-dialog[^>]*label="リストセット呼び出し"[^>]*>([\s\S]*?)<\/wa-dialog>/,
    );
    const dialogBody = dialogMatch?.[1] ?? "";
    expect(dialogBody).toContain("<wa-radio-group");
    expect(dialogBody).toContain("<wa-radio");
    expect(dialogBody).not.toContain("<wa-checkbox");

    (
      pane as unknown as { handleSelectListSet: (id: number) => void }
    ).handleSelectListSet(6);
    await (
      pane as unknown as { handleConfirmListSetBind: () => Promise<void> }
    ).handleConfirmListSetBind();

    expect(mockFillCraft.updateTemplateDraft).toHaveBeenCalledTimes(1);
    const updatedParams = mockFillCraft.updateTemplateDraft.mock.calls[0]?.[0]
      .parameters as TemplateRecord["parameters"];
    const bound = updatedParams.find((p) => p.name === "優先度");
    expect(bound).toEqual({
      name: "優先度",
      type: "select",
      listSetId: 6,
      inlineOptions: [],
      defaultValue: "",
    });

    mockFillCraft.updateTemplateDraft.mockClear();
    await (
      pane as unknown as {
        handleUnbindListSet: (name: string) => Promise<void>;
      }
    ).handleUnbindListSet("優先度");
    const unboundParams = mockFillCraft.updateTemplateDraft.mock.calls[0]?.[0]
      .parameters as TemplateRecord["parameters"];
    const unbound = unboundParams.find((p) => p.name === "優先度");
    expect(unbound).toEqual({
      name: "優先度",
      type: "select",
      listSetId: undefined,
      inlineOptions: [],
      defaultValue: "",
    });
  });

  it("編集モードでインライン選択肢が空の場合はリストコンテナを描画しないこと", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "選択",
        type: "select",
        inlineOptions: [],
        defaultValue: "",
      },
    ];
    mockFillCraft.selectedTemplate = template;
    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).not.toContain("parameter-pane__options-list");
    expect(htmlStr).toContain("parameter-pane__default-input");
  });

  it("編集モードで文字列パラメータ（1行／複数行）に文字種変換ラジオボタンと整形チェックボックス・桁数入力欄を描画すること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "件名",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "default",
        commaSeparated: false,
        autoWrapEnabled: false,
        leadingSpaceEnabled: false,
      },
      {
        name: "詳細",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        textCaseMode: "fullwidth",
        commaSeparated: true,
        autoWrapEnabled: true,
        autoWrapLength: 20,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain("デフォルト");
    expect(htmlStr).toContain("全角変換");
    expect(htmlStr).toContain("半角変換");
    expect(htmlStr).toContain("数値をカンマ区切りに変換");
    expect(htmlStr).toContain("指定文字数で自動改行");
    expect(htmlStr).toContain("先頭に指定桁数の半角空白設定");
    expect(htmlStr).toContain('aria-label="件名 の文字種変換"');
    expect(htmlStr).toContain('aria-label="詳細 の自動改行文字数"');
    expect(htmlStr).toContain('aria-label="詳細 の先頭半角空白桁数"');
    expect(htmlStr).not.toContain('aria-label="件名 の自動改行文字数"');
    expect(htmlStr).not.toContain('aria-label="件名 の先頭半角空白桁数"');
  });

  it("編集モードの文字列整形オプション3項目がすべて .parameter-pane__checkbox-row に配置され、共通数値入力欄の高さが28pxに統一されていること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "本文",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "default",
        commaSeparated: false,
        autoWrapEnabled: false,
        leadingSpaceEnabled: false,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    const rowMatches = htmlStr.match(/class="parameter-pane__checkbox-row"/g);
    expect(rowMatches).toHaveLength(3);
    expect(htmlStr).toMatch(
      /class="parameter-pane__checkbox-row"[\s\S]*?数値をカンマ区切りに変換/,
    );

    const scss = fs.readFileSync(
      path.resolve(__dirname, "parameter-pane.scss"),
      "utf-8",
    );
    expect(scss).toMatch(
      /\.parameter-pane__checkbox-row\s*\{[^}]*min-height:\s*28px;/,
    );
    expect(scss).toMatch(
      /\.parameter-pane__number-input\s*\{[^}]*--wa-form-control-height:\s*28px;/,
    );
  });

  it("編集モードの文字列整形オプションで数値入力欄の単位ラベルに .parameter-pane__unit--fixed が付与され、水平位置が揃うこと", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "本文",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "default",
        commaSeparated: false,
        autoWrapEnabled: true,
        autoWrapLength: 20,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain(
      '<span class="parameter-pane__unit parameter-pane__unit--fixed">文字</span>',
    );
    expect(htmlStr).toContain(
      '<span class="parameter-pane__unit parameter-pane__unit--fixed">桁</span>',
    );

    const scss = fs.readFileSync(
      path.resolve(__dirname, "parameter-pane.scss"),
      "utf-8",
    );
    expect(scss).toMatch(
      /\.parameter-pane__unit--fixed\s*\{[^}]*min-width:\s*2\.5em;[^}]*white-space:\s*nowrap;/,
    );
  });

  it("編集モードで date / datetime パラメータに箇条書きスイッチを描画すること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "候補日",
        type: "date",
        dateDefaultMode: "today",
        bulleted: true,
      },
      {
        name: "候補日時",
        type: "datetime",
        dateDefaultMode: "empty",
        bulleted: false,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain('aria-label="候補日 の箇条書き"');
    expect(htmlStr).toContain('aria-label="候補日時 の箇条書き"');
    expect(htmlStr).toContain('aria-label="候補日 の範囲指定"');
    expect(htmlStr).toContain('aria-label="候補日時 の範囲指定"');
    expect(htmlStr).toContain("<wa-switch");
  });

  it("編集モードで範囲指定が有効な date には日数入力欄のみ、datetime には日数・時間入力欄を描画し、無効時は描画しないこと", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "作業日",
        type: "date",
        dateDefaultMode: "today",
        rangeEnabled: true,
        rangeDays: 2,
      },
      {
        name: "作業日時",
        type: "datetime",
        dateDefaultMode: "today",
        rangeEnabled: true,
        rangeDays: 1,
        rangeHours: 3,
      },
      {
        name: "単発日時",
        type: "datetime",
        dateDefaultMode: "empty",
        rangeEnabled: false,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain('aria-label="作業日 の範囲指定"');
    expect(htmlStr).toContain('aria-label="作業日 の範囲日数"');
    expect(htmlStr).not.toContain('aria-label="作業日 の範囲時間"');
    expect(htmlStr).toContain('aria-label="作業日時 の範囲指定"');
    expect(htmlStr).toContain('aria-label="作業日時 の範囲日数"');
    expect(htmlStr).toContain('aria-label="作業日時 の範囲時間"');
    expect(htmlStr).not.toContain('aria-label="単発日時 の範囲日数"');
    expect(htmlStr).not.toContain('aria-label="単発日時 の範囲時間"');
  });

  it("作成モードで箇条書き有効な date / datetime に複数行入力UI・行追加・個別リセット・行削除を描画し、ハンドラが動作すること", () => {
    mockLayout.state.templateMode = "create";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "候補日",
        type: "date",
        dateDefaultMode: "today",
        bulleted: true,
      },
      {
        name: "候補日時",
        type: "datetime",
        dateDefaultMode: "empty",
        bulleted: true,
      },
    ];
    mockFillCraft.selectedTemplate = template;
    mockFillCraft.state.paramValues = {
      候補日: "2026-12-09\n2026-12-10",
      候補日時: "2026-12-09 10:00",
    };

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain('id="btn-add-date-row-候補日"');
    expect(htmlStr).toContain('id="btn-reset-date-候補日-0"');
    expect(htmlStr).toContain('for="btn-reset-date-候補日-0" trigger="hover"');
    expect(htmlStr).toContain('id="btn-remove-date-候補日-0"');
    expect(htmlStr).toContain('for="btn-remove-date-候補日-0" trigger="hover"');
    expect(htmlStr).toContain('id="btn-reset-date-候補日-1"');
    expect(htmlStr).toContain('id="btn-remove-date-候補日-1"');
    expect(htmlStr).toContain('id="btn-remove-date-候補日時-0"');

    pane.handleAddDateItem("候補日");
    expect(mockFillCraft.addDateListItem).toHaveBeenCalledWith("候補日");

    pane.handleChangeDateItemValue("候補日", 1, "2026-12-11");
    expect(mockFillCraft.setDateListItemValue).toHaveBeenCalledWith(
      "候補日",
      1,
      "2026-12-11",
    );

    pane.handleRemoveDateItem("候補日", 0);
    expect(mockFillCraft.removeDateListItem).toHaveBeenCalledWith("候補日", 0);

    pane.handleResetDateParam("候補日時", 0);
    expect(mockFillCraft.resetDateParamToNow).toHaveBeenCalledWith(
      "候補日時",
      undefined,
      0,
    );
  });

  it("編集モードで文字列パラメータが「入力設定」「文字種変換」「整形オプション」の3つのサブカード（見出し付き・ヒントなし）にグルーピングされること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "本文",
        type: "text",
        multiline: true,
        bulleted: false,
        defaultValue: "サンプル",
        textCaseMode: "default",
        commaSeparated: false,
        autoWrapEnabled: false,
        leadingSpaceEnabled: false,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    const groupTitles = Array.from(
      htmlStr.matchAll(
        /<span[^>]*class="parameter-pane__group-title"[^>]*>\s*([^<]+?)\s*<\/span\s*>/g,
      ),
    ).map((m) => m[1]);
    expect(groupTitles).toEqual(["入力設定", "文字種変換", "整形オプション"]);

    expect(htmlStr).toContain('<section class="parameter-pane__group"');
    expect(htmlStr).not.toContain("parameter-pane__group-desc");
    expect(htmlStr).not.toContain("parameter-pane__option-hint");
    expect(htmlStr).toContain('aria-label="本文 の文字種変換"');
    expect(htmlStr).not.toContain('label="文字種変換"');
  });

  it("編集モードで日付・日時パラメータが「初期値」「出力形式」「出力オプション」の3つのサブカードにグルーピングされ、範囲指定入力が .parameter-pane__sub-option 内に配置されること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "作業日時",
        type: "datetime",
        dateDefaultMode: "today",
        bulleted: true,
        rangeEnabled: true,
        rangeDays: 1,
        rangeHours: 2,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    const groupTitles = Array.from(
      htmlStr.matchAll(
        /<span[^>]*class="parameter-pane__group-title"[^>]*>\s*([^<]+?)\s*<\/span\s*>/g,
      ),
    ).map((m) => m[1]);
    expect(groupTitles).toEqual(["初期値", "出力形式", "出力オプション"]);

    expect(htmlStr).toContain('aria-label="作業日時 の作成画面の初期値"');
    expect(htmlStr).not.toContain('label="作成画面の初期値"');
    expect(htmlStr).toContain('aria-label="作業日時 の出力形式"');
    expect(htmlStr).not.toContain("parameter-pane__group-desc");
    expect(htmlStr).not.toContain("parameter-pane__option-hint");
    expect(htmlStr).toContain('class="parameter-pane__option-block"');
    expect(htmlStr).toMatch(
      /class="parameter-pane__sub-option"[\s\S]*?aria-label="作業日時 の範囲日数"/,
    );
  });

  it("parameter-pane.scss にサブカードグルーピング用のセマンティックトークン・theme-transition が定義されていること", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "parameter-pane.scss"),
      "utf-8",
    );
    expect(scss).toMatch(
      /\.parameter-pane__group\s*\{[^}]*background-color:\s*var\(--fillcraft-surface-subtle\);/,
    );
    expect(scss).toMatch(
      /\.parameter-pane__group\s*\{[^}]*@include theme-transition;/,
    );
    expect(scss).toContain(".parameter-pane__group-title");
    expect(scss).not.toContain(".parameter-pane__group-desc");
    expect(scss).not.toContain(".parameter-pane__option-hint");
    expect(scss).toContain(".parameter-pane__sub-option");
    expect(scss).not.toContain("!important");
    expect(scss).not.toContain("@extend");
  });

  it("作成モードで全パラメータがカードレイアウト（{{}}なしパラメータ名ヘッダー）で描画され、重複labelを持たずaria-labelが付与されること", () => {
    const htmlStr = flattenTemplate(pane.render());
    const cardMatches = htmlStr.match(/class="parameter-pane__card"/g);
    expect(cardMatches).toHaveLength(6);

    const headerNames = Array.from(
      htmlStr.matchAll(
        /<span[^>]*class="parameter-pane__param-name"[^>]*>\s*([^<]+?)\s*<\/span\s*>/g,
      ),
    ).map((m) => m[1]);
    expect(headerNames).toEqual([
      "件名",
      "詳細",
      "区分",
      "優先度",
      "日付",
      "日時",
    ]);

    expect(htmlStr).toContain('aria-label="件名"');
    expect(htmlStr).toContain('aria-label="詳細"');
    expect(htmlStr).toContain('aria-label="区分"');
    expect(htmlStr).toContain('aria-label="優先度"');
    expect(htmlStr).not.toMatch(/(?:^|\s)label="件名"/);
    expect(htmlStr).not.toMatch(/(?:^|\s)label="詳細"/);
    expect(htmlStr).not.toMatch(/(?:^|\s)label="区分"/);
    expect(htmlStr).not.toMatch(/(?:^|\s)label="優先度"/);
    expect(htmlStr).not.toContain('class="parameter-pane__label"');
  });

  it("編集モードで全パラメータ属性設定カードのヘッダーに {{}} を含まないパラメータ名のみが表示されること", () => {
    mockLayout.state.templateMode = "edit";
    const htmlStr = flattenTemplate(pane.render());
    const headerNames = Array.from(
      htmlStr.matchAll(
        /<span[^>]*class="parameter-pane__param-name"[^>]*>\s*([^<]+?)\s*<\/span\s*>/g,
      ),
    ).map((m) => m[1]);
    expect(headerNames).toEqual([
      "件名",
      "詳細",
      "区分",
      "優先度",
      "日付",
      "日時",
    ]);
  });

  it("作成モードで activeParamName と一致するカードに .parameter-pane__card--active が付与されること", () => {
    mockFillCraft.state.activeParamName = "詳細";
    const htmlStr = flattenTemplate(pane.render());
    const activeCards = htmlStr.match(/parameter-pane__card--active/g);
    expect(activeCards).toHaveLength(1);
    expect(htmlStr).toMatch(
      /parameter-pane__card--active[\s\S]*?class="parameter-pane__param-name"[^>]*>\s*詳細\s*<\/span/,
    );
  });

  it("カード内の別要素への focusout では解除せず、カード外への focusout のみ解除と判定すること", () => {
    const insideChild = { id: "reset-btn" } as unknown as EventTarget;
    const outsideNode = { id: "other-card" } as unknown as EventTarget;
    const cardEl = {
      contains: (node: unknown) => node === insideChild,
    } as unknown as EventTarget;

    expect(shouldBlurParamOnFocusOut(cardEl, insideChild)).toBe(false);
    expect(shouldBlurParamOnFocusOut(cardEl, outsideNode)).toBe(true);
    expect(shouldBlurParamOnFocusOut(cardEl, null)).toBe(true);
  });

  it("parameter-pane.scss にカード共通のホバーおよびフォーカス・編集中強調スタイルが定義されていること", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "parameter-pane.scss"),
      "utf-8",
    );
    expect(scss).toContain("--fillcraft-transition-card");
    expect(scss).toContain("var(--fillcraft-border-hover)");
    expect(scss).toContain("&:focus-within");
    expect(scss).toContain("&.parameter-pane__card--active");
    expect(scss).toContain("var(--fillcraft-highlight-active-border)");
    expect(scss).toContain("var(--fillcraft-card-focus-ring)");
    expect(scss).toContain("var(--fillcraft-highlight-active-color)");
  });

  it("作成モードで fiscalYear パラメータが前後5年・昇順・with-clear付きリストボックス（設定形式・全角反映ラベル）で描画されること", () => {
    const now = new Date();
    const currentYear =
      now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear();
    const template = createSampleTemplate();
    template.content = "{{対象年度}}";
    template.parameters = [
      {
        name: "対象年度",
        type: "fiscalYear",
        fiscalYearOutputFormat: "japaneseShort",
        fullwidth: true,
      },
    ];
    mockFillCraft.selectedTemplate = template;
    mockFillCraft.state.paramValues = { 対象年度: String(currentYear) };

    const htmlStr = flattenTemplate(pane.render());
    const selectMatch = htmlStr.match(
      /<wa-select[^>]*data-param-name="対象年度"[^>]*>([\s\S]*?)<\/wa-select>/,
    );
    expect(selectMatch).not.toBeNull();
    expect(selectMatch?.[0]).toContain("with-clear");

    const options = Array.from(
      (selectMatch?.[1] ?? "").matchAll(
        /<wa-option[^>]*value="(\d+)"[^>]*>\s*([^<]+?)\s*<\/wa-option>/g,
      ),
    );
    expect(options).toHaveLength(11);
    expect(Number(options[0]?.[1])).toBe(currentYear - 5);
    expect(Number(options[10]?.[1])).toBe(currentYear + 5);
    expect(options[5]?.[2]).toMatch(/^[ＭＴＳＨＲ][０-９]+年度$/);
  });

  it("編集モードで fiscalYear パラメータの属性選択肢および「出力形式」「出力オプション（全角変換）」サブカードが描画されること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.content = "{{対象年度}}";
    template.parameters = [
      {
        name: "対象年度",
        type: "fiscalYear",
        fiscalYearOutputFormat: "japanese",
        fullwidth: true,
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain('<wa-option value="fiscalYear"');
    expect(htmlStr).toContain("年度");
    expect(htmlStr).toContain('aria-label="対象年度 の出力形式"');
    expect(htmlStr).toContain("西暦");
    expect(htmlStr).toContain("和暦");
    expect(htmlStr).toContain("和暦略称");
    expect(htmlStr).toContain('aria-label="対象年度 の全角変換"');
    expect(htmlStr).toContain("全角変換");
  });

  it("編集モードで属性種別ラベルが「日付」「日時」となり、「曜日を含める」スイッチのオン/オフおよび compact 時の無効化が制御されること", () => {
    mockLayout.state.templateMode = "edit";
    const template = createSampleTemplate();
    template.parameters = [
      {
        name: "日付A",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
      },
      {
        name: "日時B",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "japanese",
        includeWeekday: false,
      },
      {
        name: "日時C",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "compact",
      },
    ];
    mockFillCraft.selectedTemplate = template;

    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toMatch(
      /<wa-option value="date"[^>]*>\s*日付\s*<\/wa-option\s*>/,
    );
    expect(htmlStr).toMatch(
      /<wa-option value="datetime"[^>]*>\s*日時\s*<\/wa-option\s*>/,
    );
    expect(htmlStr).not.toContain("日付（曜日含む）");
    expect(htmlStr).not.toContain("日時（曜日含む）");

    const switchA = htmlStr.match(
      /<wa-switch\b[^>]*aria-label="日付A の曜日を含める"[\s\S]*?<\/wa-switch\s*>/,
    )?.[0];
    const switchB = htmlStr.match(
      /<wa-switch\b[^>]*aria-label="日時B の曜日を含める"[\s\S]*?<\/wa-switch\s*>/,
    )?.[0];
    const switchC = htmlStr.match(
      /<wa-switch\b[^>]*aria-label="日時C の曜日を含める"[\s\S]*?<\/wa-switch\s*>/,
    )?.[0];
    expect(switchA).toBeDefined();
    expect(switchA).toContain("checked");
    expect(switchA).not.toContain("disabled");
    expect(switchB).toBeDefined();
    expect(switchB).not.toContain("checked");
    expect(switchB).not.toContain("disabled");
    expect(switchC).toBeDefined();
    expect(switchC).toContain("disabled");
  });
});
