import * as fs from "node:fs";
import * as path from "node:path";
import { nothing } from "lit";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { TaskTableRowViewModel } from "@/types";
import {
  renderSelectionFeedbackBar,
  renderTaskTableFilters,
  renderTaskTableHeader,
  renderTaskTableHeaderRow,
  renderTaskTableRow,
  type TaskTableTemplatesParams,
} from "./task-table-pane.templates.js";

/**
 * テスト仕様: Step-Note Phase 6 TaskTablePane テンプレート分離＆単体描画仕様 (task-table-pane.templates.test.ts)
 *
 * 1. テンプレート分割構造（REF-238）
 *    - 1-1. task-table-pane.types.ts / task-table-filters.templates.ts / task-table-cells.templates.ts / task-table-row.templates.ts が存在し、task-table-pane.templates.ts が 150 行以内のファサードとして整理されていること
 *
 * 2. 分割対象テンプレート関数の描画仕様
 *    - 2-1. renderTaskTableHeader が件数・新規作成ボタン・hover トリガー付きツールチップを描画すること
 *    - 2-2. renderTaskTableFilters がキーワード・年度・状態・期限・ラベル・タグフィルタおよびリセットボタンを描画すること
 *    - 2-3. renderSelectionFeedbackBar が選択件数 0 時は nothing、1 件以上時は選択件数と解除ボタンを描画すること
 *    - 2-4. renderTaskTableHeaderRow がソート対象列のアクティブ表示と全選択チェックボックスを描画すること
 *    - 2-5. renderTaskTableRow が通常行およびアクティブセル時のインライン編集 UI を描画すること
 */

function createMockRow(
  overrides: Partial<TaskTableRowViewModel> = {},
): TaskTableRowViewModel {
  return {
    task: {
      id: 101,
      statusCode: 5,
      name: "テンプレート分割設計",
      dueDate: new Date("2026-06-15T00:00:00.000Z"),
      contacts: [{ div: "開発", name: "山田 太郎", tel: "" }],
      description: "",
      fiscalYear: 2026,
      labelId: 1,
      bookmark: true,
      selected: false,
      tagIds: [10],
    },
    labelName: "開発",
    tags: [{ id: 10, name: "重要", description: "", variant: "danger" }],
    issuesDone: 1,
    issuesTotal: 3,
    issuesDueInfo: { icon: "fire-solid-full", status: "overdue" },
    taskDueInfo: null,
    ...overrides,
  };
}

function createMockParams(
  overrides: Partial<TaskTableTemplatesParams> = {},
): TaskTableTemplatesParams {
  return {
    rows: [createMockRow()],
    labels: [{ id: 1, name: "開発", description: "", isSelected: false }],
    tags: [{ id: 10, name: "重要", description: "", variant: "danger" }],
    availableFiscalYears: [2025, 2026],
    filter: {
      fiscalYear: "all",
      keyword: "",
      statusCodes: [],
      labelId: "all",
      tagId: "all",
      dueFilter: "all",
    },
    sort: { key: "id", direction: "asc" },
    selectedIds: new Set(),
    selectedCount: 0,
    isAllFilteredSelected: false,
    isSomeFilteredSelected: false,
    hasLabels: true,
    activeEditCell: null,
    onCreateTask: vi.fn(),
    onKeywordInput: vi.fn(),
    onFiscalYearSelectChange: vi.fn(),
    onStatusToggle: vi.fn(),
    onLabelSelectChange: vi.fn(),
    onTagSelectChange: vi.fn(),
    onDueSelectChange: vi.fn(),
    onResetFilters: vi.fn(),
    onToggleSelectAll: vi.fn(),
    onClearSelection: vi.fn(),
    onSortClick: vi.fn(),
    onToggleRowSelect: vi.fn(),
    onBookmarkClick: vi.fn(),
    onOpenTask: vi.fn(),
    onActivateCell: vi.fn(),
    onDeactivateCell: vi.fn(),
    onEditPopupAfterHide: vi.fn(),
    onRowStatusUpdate: vi.fn(),
    onRowLabelUpdate: vi.fn(),
    onRowDueDateUpdate: vi.fn(),
    onRowTagsUpdate: vi.fn(),
    ...overrides,
  };
}

describe("TaskTablePane Templates 分割＆描画仕様", () => {
  it("1-1. サブテンプレートモジュールが分離され task-table-pane.templates.ts が 150 行以内のファサードとなっていること", () => {
    const dir = __dirname;
    const expectedModules = [
      "task-table-pane.types.ts",
      "task-table-filters.templates.ts",
      "task-table-cells.templates.ts",
      "task-table-row.templates.ts",
    ];
    for (const fileName of expectedModules) {
      expect(fs.existsSync(path.join(dir, fileName))).toBe(true);
    }

    const facadeLines = fs
      .readFileSync(path.join(dir, "task-table-pane.templates.ts"), "utf-8")
      .split("\n").length;
    expect(facadeLines).toBeLessThanOrEqual(150);
  });

  it("2-1. renderTaskTableHeader が件数・新規作成ボタン・hover ツールチップを描画すること", () => {
    const htmlStr = flattenTemplate(renderTaskTableHeader(createMockParams()));
    expect(htmlStr).toContain("task-table-pane__header");
    expect(htmlStr).toContain("1件");
    expect(htmlStr).toContain('id="task-table-create-btn"');
    expect(htmlStr).toContain('trigger="hover"');
  });

  it("2-2. renderTaskTableFilters がフィルタコントロールとリセットボタンを描画すること", () => {
    const htmlStr = flattenTemplate(renderTaskTableFilters(createMockParams()));
    expect(htmlStr).toContain("task-table-pane__filter-keyword");
    expect(htmlStr).toContain("task-table-pane__filter-year");
    expect(htmlStr).toContain("task-table-pane__filter-status");
    expect(htmlStr).toContain("task-table-pane__filter-due");
    expect(htmlStr).toContain("task-table-pane__filter-label");
    expect(htmlStr).toContain("task-table-pane__filter-tag");
    expect(htmlStr).toContain("task-table-pane__filter-reset");
  });

  it("2-3. renderSelectionFeedbackBar が選択件数に応じて空または選択バーを描画すること", () => {
    expect(renderSelectionFeedbackBar(createMockParams())).toBe(nothing);

    const htmlStr = flattenTemplate(
      renderSelectionFeedbackBar(createMockParams({ selectedCount: 3 })),
    );
    expect(htmlStr).toContain("task-table-pane__selection-bar");
    expect(htmlStr).toContain("3件選択中");
    expect(htmlStr).toContain("task-table-pane__selection-clear");
  });

  it("2-4. renderTaskTableHeaderRow がソート状態と全選択チェックボックスを描画すること", () => {
    const htmlStr = flattenTemplate(
      renderTaskTableHeaderRow(
        createMockParams({
          sort: { key: "name", direction: "desc" },
        }),
      ),
    );
    expect(htmlStr).toContain("task-table-pane__checkbox-all");
    expect(htmlStr).toContain("task-table-pane__sort-btn--active");
    expect(htmlStr).toContain("angle-down-solid-full");
  });

  it("2-5. renderTaskTableRow が行情報とアクティブセル時の編集UIを描画すること", () => {
    const row = createMockRow();
    const idleHtml = flattenTemplate(
      renderTaskTableRow(row, createMockParams()),
    );
    expect(idleHtml).toContain("#101");
    expect(idleHtml).toContain("テンプレート分割設計");
    expect(idleHtml).toContain("1/3");
    expect(idleHtml).not.toContain("task-table-pane__status-dropdown");

    const activeHtml = flattenTemplate(
      renderTaskTableRow(
        row,
        createMockParams({
          activeEditCell: { taskId: 101, field: "status" },
        }),
      ),
    );
    expect(activeHtml).toContain("task-table-pane__status-dropdown");
  });
});
