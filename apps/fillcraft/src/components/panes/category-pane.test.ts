import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { FillCraftState } from "../../types/view/ui.types";
import { CategoryPane } from "./category-pane";

/**
 * テスト仕様一覧:
 * 1. ヘッダーにタイトルと新規作成ボタン（#btn-template-create, trigger="hover"）が描画されること
 * 2. タグフィルタに <wa-select id="category-tag-filter" multiple with-clear> が使用され、「未分類」および登録済みタグが <wa-option> として描画されること
 * 3. filteredTemplates の一覧が描画され、各テンプレートのタグバッジ・選択状態・編集ボタン（削除ボタンの左）と削除ボタンが表示されること
 * 4. 新規作成ボタンおよび一覧の編集ボタン押下で編集モードへ遷移し、アイテム行クリックで作成モードへ切り替えて選択すること
 * 5. タグ選択・未分類選択・クリア操作で setTagFilter が正しく呼び出されること
 */

function createMockState(
  overrides: Partial<FillCraftState> = {},
): FillCraftState {
  const now = new Date();
  return {
    templates: [
      {
        id: 1,
        title: "お詫びメール",
        content: "内容",
        tagIds: [10],
        parameters: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
    filteredTemplates: [
      {
        id: 1,
        title: "お詫びメール",
        content: "内容",
        tagIds: [10],
        parameters: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
    tags: [
      {
        id: 10,
        name: "顧客対応",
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
    paramValues: {},
    activeParamName: null,
    outputSegments: [],
    outputPlainText: "",
    outputMetrics: { charCount: 0, lineCount: 0 },
    ...overrides,
  };
}

describe("CategoryPane Component", () => {
  let pane: CategoryPane;
  let mockFillCraft: {
    state: FillCraftState;
    selectTemplate: ReturnType<typeof vi.fn>;
    createTemplate: ReturnType<typeof vi.fn>;
    deleteTemplate: ReturnType<typeof vi.fn>;
    setTagFilter: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };
  let mockLayout: {
    setTemplateMode: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockFillCraft = {
      state: createMockState(),
      selectTemplate: vi.fn(),
      createTemplate: vi.fn().mockResolvedValue(2),
      deleteTemplate: vi.fn().mockResolvedValue(undefined),
      setTagFilter: vi.fn().mockResolvedValue(undefined),
      subscribe: vi.fn(() => () => {}),
    };
    mockLayout = {
      setTemplateMode: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };
    pane = new CategoryPane();
    pane.fillCraftController = mockFillCraft as unknown as FillCraftController;
    pane.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("タグフィルタ用 wa-select (multiple, with-clear) と定型文一覧・新規作成ボタンを描画すること", () => {
    const htmlStr = flattenTemplate(pane.render());
    expect(htmlStr).toContain('id="btn-template-create"');
    expect(htmlStr).toContain('for="btn-template-create" trigger="hover"');
    expect(htmlStr).toContain("<wa-select");
    expect(htmlStr).toContain('id="category-tag-filter"');
    expect(htmlStr).toContain("multiple");
    expect(htmlStr).toContain("with-clear");
    expect(htmlStr).toContain('value="__uncategorized__"');
    expect(htmlStr).toContain("未分類");
    expect(htmlStr).toContain("顧客対応");
    expect(htmlStr).toContain("お詫びメール");
    expect(htmlStr).toContain("category-pane__item--active");
    expect(htmlStr).toContain('id="btn-edit-template-1"');
    expect(htmlStr).toContain('for="btn-edit-template-1" trigger="hover"');
    expect(htmlStr).toContain('id="btn-delete-template-1"');
    expect(htmlStr).toContain('for="btn-delete-template-1" trigger="hover"');
    expect(htmlStr.indexOf('id="btn-edit-template-1"')).toBeLessThan(
      htmlStr.indexOf('id="btn-delete-template-1"'),
    );
  });

  it("一覧の編集ボタン押下で編集モードへ、行クリックで作成モードへ切り替えること", () => {
    const stopPropagation = vi.fn();
    pane.handleEditTemplate({ stopPropagation } as unknown as Event, 1);
    expect(stopPropagation).toHaveBeenCalledTimes(1);
    expect(mockLayout.setTemplateMode).toHaveBeenCalledWith("edit");

    pane.handleSelectTemplate(1);
    expect(mockFillCraft.selectTemplate).toHaveBeenCalledWith(1);
    expect(mockLayout.setTemplateMode).toHaveBeenCalledWith("create");
  });

  it("新規作成時にテンプレートを作成し、編集モードへ切り替えること", async () => {
    await pane.handleCreateTemplate();
    expect(mockFillCraft.createTemplate).toHaveBeenCalledTimes(1);
    expect(mockLayout.setTemplateMode).toHaveBeenCalledWith("edit");
  });

  it("タグ複数選択・未分類選択・クリア操作で setTagFilter を呼び出すこと", async () => {
    await pane.handleTagFilterChange(["10"]);
    expect(mockFillCraft.setTagFilter).toHaveBeenCalledWith([10], false);

    await pane.handleTagFilterChange(["__uncategorized__"]);
    expect(mockFillCraft.setTagFilter).toHaveBeenCalledWith([], true);

    await pane.handleClearTagFilter();
    expect(mockFillCraft.setTagFilter).toHaveBeenCalledWith([], false);
  });
});
