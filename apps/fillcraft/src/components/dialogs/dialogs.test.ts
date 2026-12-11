import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { FillCraftState, LayoutState } from "../../types/view/ui.types";
import { GlobalSearchDialog } from "./global-search-dialog";
import { ShortcutHelpDialog } from "./shortcut-help-dialog";
import { TransferDialog } from "./transfer-dialog";

/**
 * テスト仕様一覧:
 * 1. GlobalSearchDialog:
 *    - 検索キーワードに応じた候補絞り込み（タイトル・本文・パラメータ名）と選択時遷移が行えること
 *    - @shared/components の <search-input> を再利用すること
 * 2. ShortcutHelpDialog:
 *    - ショートカットキー一覧が描画されること
 * 3. TransferDialog:
 *    - export モードで全量／1本単位の切替を描画し、import モードで洗い替え／1本単位追加を描画すること
 */

function createMockControllers() {
  const now = new Date();
  const mockFillCraft = {
    state: {
      templates: [
        {
          id: 1,
          title: "お詫びメール",
          content: "{{担当者}}より謝罪",
          tagIds: [],
          parameters: [],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 2,
          title: "定例会議案内",
          content: "議題: {{議題}}",
          tagIds: [],
          parameters: [],
          createdAt: now,
          updatedAt: now,
        },
      ],
      filteredTemplates: [],
      tags: [],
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
    } as FillCraftState,
    selectTemplate: vi.fn(),
    exportFullJson: vi.fn(() => '{"kind":"fillcraft-full","version":1}'),
    exportSingleTemplateJson: vi.fn(
      () => '{"kind":"fillcraft-template","version":1}',
    ),
    importJsonData: vi
      .fn()
      .mockResolvedValue({ kind: "full", importedCount: 1 }),
    subscribe: vi.fn(() => () => {}),
  };
  const mockLayout = {
    state: {
      activeView: "workspace",
      templateMode: "create",
      settingsTab: "tags",
      guideTab: "text",
      transferMode: "export",
      isSearchDialogOpen: true,
      isShortcutHelpOpen: true,
      isTransferDialogOpen: true,
    } as LayoutState,
    closeSearchDialog: vi.fn(),
    closeShortcutHelp: vi.fn(),
    closeTransferDialog: vi.fn(),
    setTemplateMode: vi.fn(),
    openWorkspace: vi.fn(),
    subscribe: vi.fn(() => () => {}),
  };
  return { mockFillCraft, mockLayout };
}

describe("Phase 4 Dialog Components", () => {
  let mockFillCraft: ReturnType<typeof createMockControllers>["mockFillCraft"];
  let mockLayout: ReturnType<typeof createMockControllers>["mockLayout"];

  beforeEach(() => {
    const mocks = createMockControllers();
    mockFillCraft = mocks.mockFillCraft;
    mockLayout = mocks.mockLayout;
  });

  it("GlobalSearchDialog が search-input と絞り込み候補を描画し、選択時に遷移すること", () => {
    const dialog = new GlobalSearchDialog();
    dialog.fillCraftController =
      mockFillCraft as unknown as FillCraftController;
    dialog.layoutUiController = mockLayout as unknown as LayoutUIController;

    const htmlStr = flattenTemplate(dialog.render());
    expect(htmlStr).toContain("<search-input");
    expect(htmlStr).toContain("お詫びメール");
    expect(htmlStr).toContain("定例会議案内");

    dialog.handleSelectTemplate(2);
    expect(mockFillCraft.selectTemplate).toHaveBeenCalledWith(2);
    expect(mockLayout.setTemplateMode).toHaveBeenCalledWith("create");
    expect(mockLayout.openWorkspace).toHaveBeenCalledTimes(1);
    expect(mockLayout.closeSearchDialog).toHaveBeenCalledTimes(1);
  });

  it("ShortcutHelpDialog が安全なショートカット一覧を描画すること", () => {
    const dialog = new ShortcutHelpDialog();
    dialog.layoutUiController = mockLayout as unknown as LayoutUIController;

    const htmlStr = flattenTemplate(dialog.render());
    expect(htmlStr).toContain("キーボードショートカット");
    expect(htmlStr).toContain("Alt+N");
    expect(htmlStr).toContain("全体検索");
  });

  it("TransferDialog がエクスポート／インポートのモードUIを描画すること", () => {
    const dialog = new TransferDialog();
    dialog.fillCraftController =
      mockFillCraft as unknown as FillCraftController;
    dialog.layoutUiController = mockLayout as unknown as LayoutUIController;

    const exportHtml = flattenTemplate(dialog.render());
    expect(exportHtml).toContain("全量エクスポート");
    expect(exportHtml).toContain("定型文 1 本単位でエクスポート");

    mockLayout.state.transferMode = "import";
    const importHtml = flattenTemplate(dialog.render());
    expect(importHtml).toContain("全量洗い替え（置換）");
    expect(importHtml).toContain("定型文 1 本単位で追加");
  });
});
