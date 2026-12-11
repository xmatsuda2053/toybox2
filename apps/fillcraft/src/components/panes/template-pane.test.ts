import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import * as clipboardService from "../../services/clipboard.service";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { TemplateRecord } from "../../db/models/index";
import type { FillCraftState, LayoutState } from "../../types/view/ui.types";
import { TemplatePane } from "./template-pane";

/**
 * テスト仕様一覧:
 * 1. 作成モード:
 *    - ヘッダーにアイコンのみの「編集モードへ」ボタン（#btn-toggle-template-mode, trigger="hover"）が配置され、「クリップボードにコピー」ボタン（#btn-copy-output）は配置されないこと
 *    - リセットボタンおよび旧アクションバーは TemplatePane 内に配置されないこと
 *    - 出力セグメントの isActive / isEmpty に応じたハイライトクラスが付与されること
 * 2. 編集モード:
 *    - ヘッダーにアイコンのみの「作成モードへ」戻るボタン（#btn-toggle-template-mode, trigger="hover"）が配置され、コピーボタンが非表示になること
 *    - タイトル入力、複数タグ選択（multiple, with-clear）、本文エディタ（wa-textarea, .template-pane__editor-textarea, resize="none", 固定 rows="12" なし）が描画されること
 */

describe("TemplatePane Component", () => {
  let pane: TemplatePane;
  let mockFillCraft: {
    state: FillCraftState;
    selectedTemplate: TemplateRecord | undefined;
    updateTemplateDraft: ReturnType<typeof vi.fn>;
    setActiveParamName: ReturnType<typeof vi.fn>;
    resetParamValues: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };
  let mockLayout: {
    state: LayoutState;
    toggleTemplateMode: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    const now = new Date();
    const template: TemplateRecord = {
      id: 1,
      title: "定例案内",
      content: "{{宛先}}様、{{日時}}より開始します。",
      tagIds: [1],
      parameters: [],
      createdAt: now,
      updatedAt: now,
    };
    mockFillCraft = {
      selectedTemplate: template,
      state: {
        templates: [template],
        filteredTemplates: [template],
        tags: [
          {
            id: 1,
            name: "社内",
            colorVariant: "brand",
            order: 1,
            createdAt: now,
            updatedAt: now,
          },
        ],
        listSets: [],
        selectedTemplateId: 1,
        selectedTagIds: [],
        uncategorizedOnly: false,
        searchKeyword: "",
        paramValues: { 宛先: "田中" },
        activeParamName: "宛先",
        outputSegments: [
          {
            text: "田中",
            isParameter: true,
            paramName: "宛先",
            isActive: true,
            isEmpty: false,
          },
          { text: "様、", isParameter: false },
          {
            text: "{{日時}}",
            isParameter: true,
            paramName: "日時",
            isActive: false,
            isEmpty: true,
          },
          { text: "より開始します。", isParameter: false },
        ],
        outputPlainText: "田中様、{{日時}}より開始します。",
        outputMetrics: { charCount: 18, lineCount: 1 },
      },
      updateTemplateDraft: vi.fn().mockResolvedValue(undefined),
      setActiveParamName: vi.fn(),
      resetParamValues: vi.fn(),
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
      toggleTemplateMode: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };

    pane = new TemplatePane();
    pane.fillCraftController = mockFillCraft as unknown as FillCraftController;
    pane.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("作成モード時にヘッダーへアイコンのみの編集モード切替ボタン（hoverツールチップ付き）とハイライト付き出力を描画し、コピーボタンを表示しないこと", async () => {
    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).not.toContain('id="btn-copy-output"');
    expect(htmlStr).toContain('id="btn-toggle-template-mode"');
    expect(htmlStr).toContain('for="btn-toggle-template-mode" trigger="hover"');
    expect(htmlStr).toContain("編集モードへ");
    expect(htmlStr).toContain("pen-to-square-solid-full");
    expect(htmlStr).toContain("template-pane__header-icon");
    expect(htmlStr).not.toContain('id="btn-reset-params"');
    expect(htmlStr).not.toContain("template-pane__actions");
    expect(htmlStr).toContain("template-pane__token--active");
    expect(htmlStr).toContain("template-pane__token--empty");
    expect(htmlStr).toContain("><span");
    expect(htmlStr).not.toMatch(
      /class="template-pane__preview"[\s\S]*?>\s+<span/,
    );
    expect(htmlStr).toContain("田中");
    expect(htmlStr).toContain("{{日時}}");

    const dispatched: Array<CustomEvent<{ paramName: string }>> = [];
    pane.addEventListener("fillcraft-focus-param", (e) => {
      dispatched.push(e as CustomEvent<{ paramName: string }>);
    });
    pane.handleTokenClick("日時");
    expect(mockFillCraft.setActiveParamName).toHaveBeenCalledWith("日時");
    expect(dispatched).toHaveLength(1);
    expect(dispatched[0]?.detail).toEqual({ paramName: "日時" });

    const copySpy = vi
      .spyOn(clipboardService, "copyTextToClipboard")
      .mockResolvedValue(true);
    await pane.handlePreviewClick();
    expect(copySpy).toHaveBeenCalledWith("田中様、{{日時}}より開始します。");
    copySpy.mockRestore();
  });

  it("編集モード時にタイトル・複数タグ選択・本文テキストエリアを描画し、コピーボタンを非表示にすること", () => {
    mockLayout.state.templateMode = "edit";
    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).not.toContain('id="btn-copy-output"');
    expect(htmlStr).toContain('id="btn-toggle-template-mode"');
    expect(htmlStr).toContain('for="btn-toggle-template-mode" trigger="hover"');
    expect(htmlStr).toContain("作成モードへ");
    expect(htmlStr).toContain('id="template-edit-title"');
    expect(htmlStr).toContain('id="template-edit-tags"');
    expect(htmlStr).toContain("multiple");
    expect(htmlStr).toContain("with-clear");
    expect(htmlStr).toContain('id="template-edit-content"');
    expect(htmlStr).toMatch(
      /<wa-textarea[^>]*(?:id="template-edit-content"[^>]*class="template-pane__editor-textarea"|class="template-pane__editor-textarea"[^>]*id="template-edit-content")/,
    );
    const textareaTagMatch = htmlStr.match(
      /<wa-textarea[^>]*id="template-edit-content"[^>]*>/,
    );
    expect(textareaTagMatch).not.toBeNull();
    expect(textareaTagMatch?.[0]).toContain('resize="none"');
    expect(textareaTagMatch?.[0]).not.toContain('rows="12"');
    expect(htmlStr).toContain("template-pane__editor-field");

    pane.handleToggleMode();
    expect(mockFillCraft.resetParamValues).toHaveBeenCalledTimes(1);
    expect(mockLayout.toggleTemplateMode).toHaveBeenCalledTimes(1);
  });
});
