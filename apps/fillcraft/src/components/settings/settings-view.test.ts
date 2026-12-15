import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { FillCraftState, LayoutState } from "../../types/view/ui.types";
import { SettingsView } from "./settings-view";

/**
 * テスト仕様一覧:
 * 1. ヘッダーに「ワークスペースへ戻る」アイコンボタン（#btn-settings-back, trigger="hover"）が描画されること
 * 2. タグ設定タブ（settingsTab="tags"）でタグ追加フォーム・既存タグ一覧（色選択・削除、手動上下移動ボタンなし）を描画すること
 * 3. リストセット設定タブ（settingsTab="listSets"）でリストセット追加フォーム・選択肢編集UIを描画すること
 * 4. タグ設定画面の色確認サンプル（.settings-view__tag-sample）が文字なし・固定幅要素として新規タグ追加フォームおよび登録済みタグ一覧の両方に描画されること
 */

describe("SettingsView Component", () => {
  let view: SettingsView;
  let mockFillCraft: {
    state: FillCraftState;
    createTag: ReturnType<typeof vi.fn>;
    updateTag: ReturnType<typeof vi.fn>;
    deleteTag: ReturnType<typeof vi.fn>;
    createListSet: ReturnType<typeof vi.fn>;
    updateListSet: ReturnType<typeof vi.fn>;
    deleteListSet: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };
  let mockLayout: {
    state: LayoutState;
    openWorkspace: ReturnType<typeof vi.fn>;
    openSettings: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    const now = new Date();
    mockFillCraft = {
      state: {
        templates: [],
        filteredTemplates: [],
        tags: [
          {
            id: 1,
            name: "重要",
            colorVariant: "danger",
            order: 1,
            createdAt: now,
            updatedAt: now,
          },
        ],
        listSets: [
          {
            id: 2,
            name: "優先度",
            options: ["高", "中", "低"],
            createdAt: now,
            updatedAt: now,
          },
        ],
        selectedTemplateId: null,
        selectedTagIds: [],
        uncategorizedOnly: false,
        searchKeyword: "",
        paramValues: {},
        activeParamName: null,
        outputSegments: [],
        outputPlainText: "",
        outputMetrics: { charCount: 0, lineCount: 0 },
      },
      createTag: vi.fn().mockResolvedValue(2),
      updateTag: vi.fn().mockResolvedValue(undefined),
      deleteTag: vi.fn().mockResolvedValue(undefined),
      createListSet: vi.fn().mockResolvedValue(3),
      updateListSet: vi.fn().mockResolvedValue(undefined),
      deleteListSet: vi.fn().mockResolvedValue(undefined),
      subscribe: vi.fn(() => () => {}),
    };
    mockLayout = {
      state: {
        activeView: "settings",
        templateMode: "create",
        settingsTab: "tags",
        guideTab: "text",
        transferMode: null,
        isSearchDialogOpen: false,
        isShortcutHelpOpen: false,
        isTransferDialogOpen: false,
      },
      openWorkspace: vi.fn(),
      openSettings: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };

    view = new SettingsView();
    view.fillCraftController = mockFillCraft as unknown as FillCraftController;
    view.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("タグ設定タブで戻るボタン（hoverツールチップ付き）・タグ追加UI・タグ一覧を描画すること", () => {
    const htmlStr = flattenTemplate(view.render());
    expect(htmlStr).toContain('id="btn-settings-back"');
    expect(htmlStr).toContain('for="btn-settings-back" trigger="hover"');
    expect(htmlStr).toContain("<wa-tab-group");
    expect(htmlStr).toContain('placement="start"');
    expect(htmlStr).toContain("タグ設定");
    expect(htmlStr).toContain("リストセット設定");
    expect(htmlStr).toContain("settings-view__card--create");
    expect(htmlStr).toContain("登録済みタグ一覧");
    expect(htmlStr).toContain("settings-view__delete-btn");
    expect(htmlStr).toContain("重要");
    expect(htmlStr).toContain("fillcraft-tag--danger");
    const tagsPanelMatch = htmlStr.match(
      /<wa-tab-panel[^>]*name="tags"[^>]*>([\s\S]*?)<\/wa-tab-panel>/,
    );
    const tagsPanelHtml = tagsPanelMatch?.[1] ?? "";
    expect(tagsPanelHtml).toContain("重要");
    expect(tagsPanelHtml).not.toContain('aria-label="上へ移動"');
    expect(tagsPanelHtml).not.toContain('aria-label="下へ移動"');
  });

  it("リストセット設定タブでリストセット一覧と選択肢編集UIを描画すること", () => {
    mockLayout.state.settingsTab = "listSets";
    const htmlStr = flattenTemplate(view.render());
    expect(htmlStr).toContain("settings-view__card--create");
    expect(htmlStr).toContain("settings-view__listset-item");
    expect(htmlStr).not.toContain("settings-view__option-add");
    expect(htmlStr).toContain("登録済みリストセット一覧");
    expect(htmlStr).toContain("settings-view__delete-btn");
    expect(htmlStr).toContain("優先度");
    expect(htmlStr).toContain("高");
    expect(htmlStr).toContain("リストセットを追加");
    expect(htmlStr).not.toContain("初期項目を追加");
  });

  it("新規タグ追加フォームおよび登録済みタグ一覧に文字なしの固定幅カラーサンプルを描画すること", () => {
    const htmlStr = flattenTemplate(view.render());

    const createCardMatch = htmlStr.match(
      /<div class="settings-view__card settings-view__card--create">([\s\S]*?)<\/div>\s*<div class="settings-view__card">/,
    );
    const createCardHtml = createCardMatch?.[1] ?? "";
    expect(createCardHtml).toContain(
      'class="settings-view__tag-sample fillcraft-tag fillcraft-tag--brand"',
    );
    expect(createCardHtml).toMatch(
      /<span[^>]*class="settings-view__tag-sample fillcraft-tag fillcraft-tag--brand"[^>]*>\s*<\/span>/,
    );

    const listMatch = htmlStr.match(
      /<div class="settings-view__list">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/wa-tab-panel>/,
    );
    const listHtml = listMatch?.[1] ?? "";
    expect(listHtml).not.toContain("<wa-tag");
    expect(listHtml).toMatch(
      /<span[^>]*class="settings-view__tag-sample fillcraft-tag fillcraft-tag--danger"[^>]*>\s*<\/span>/,
    );

    (view as unknown as { draftTagColor: string }).draftTagColor = "success";
    const updatedHtml = flattenTemplate(view.render());
    expect(updatedHtml).toContain(
      'class="settings-view__tag-sample fillcraft-tag fillcraft-tag--success"',
    );

    const scss = fs.readFileSync(
      path.resolve(__dirname, "settings-view.scss"),
      "utf-8",
    );
    expect(scss).toMatch(
      /\.settings-view__tag-sample\s*\{[^}]*width:\s*\d+px;[^}]*font-size:\s*var\(--wa-font-size-s\);[^}]*height:\s*var\(--wa-form-control-height\);[^}]*flex-shrink:\s*0;/s,
    );
  });
});
