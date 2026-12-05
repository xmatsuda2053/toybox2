import "fake-indexeddb/auto";
import * as fs from "node:fs";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { TaskListController } from "@/controllers/task-list.controller.js";
import type { QuickAccessController } from "@/controllers/quick-access.controller.js";
import { TaskList } from "./task-list.js";

/**
 * 【TaskList 仕様 (Task List ドメイン独立コンポーネント化)】
 *
 * 1. 基本レイアウトおよび3領域構造（ヘッダ部、検索部、リスト部）
 *    - [ ] 1-1. ルート内にヘッダ部（task-list__header）、検索部（task-list__search）、リスト部（task-list__list）がレンダリングされること
 *    - [ ] 1-2. 各領域に簡易BEMクラス（task-list__*）が付与されていること
 *
 * 2. ヘッダ部（Header）の表示とアクションボタンの配置
 *    - [ ] 2-1. ヘッダ部タイトルに「LIST」および選択中の年度が表示されること（例: LIST 2026）
 *    - [ ] 2-2. ヘッダ部に年度指定ボタン（task-list__btn-year）が配置され、アイコンおよびツールチップが設定されていること
 *    - [ ] 2-3. ヘッダ部アクション領域（task-list__actions）にタスク新規作成共通ボタン（task-create-button#task-list-btn-add）が配置されていること
 *
 * 3. 検索部（Search）における共通コンポーネント連携
 *    - [ ] 3-1. 検索部に共通部品 search-input がレンダリングされること
 *    - [ ] 3-2. search-input にサイズ属性（s）が指定されていること
 *    - [ ] 3-3. search-input のプレースホルダーに '#タグ' と '-#タグ' の記法案内が含まれること
 *
 * 4. リスト部（List）における repeat 描画と通常スクロールコンテナ
 *    - [ ] 4-1. リスト部内に lit-virtualizer が使用されず、.task-list__items 内に repeat（task.id キー指定）でタスク要素がレンダリングされること
 *    - [ ] 4-2. タスクが0件のとき、空状態を示す要素（task-list__empty）がレンダリングされること
 *    - [ ] 4-3. task-list.scss に .task-list__items が定義され、旧 .task-list__virtualizer や高さ固定用のスタイルが残存しないこと
 *
 * 5. BEM設計およびSCSSスタイルの検証
 *    - [ ] 5-1. SCSSスタイルシート（task-list.scss）が存在し、ルートブロック .task-list および主要要素のBEMセレクタが定義されていること
 *    - [ ] 5-2. 背景色に正式なデザイントークン（--wa-color-surface-default）が適用されていること
 *    - [ ] 5-3. 縮小アニメーション時のレイアウト崩れを防止するため、ルート要素 .task-list に最小幅（min-width: 290px）が設定されていること
 *    - [ ] 5-4. テンプレートおよびSCSSから旧クラス名（pane-task-list*）が完全に排除されていること
 *    - [ ] 5-5. 検索エリア（task-list__search）に境界線（border-bottom）が設定されておらず、一覧リストと一体感のあるデザインになっていること
 *
 * 6. タスク新規作成ダイアログ連携（app-root 集約）
 *    - [ ] 6-1. テンプレート内に task-create-dialog がレンダリングされず、app-root へ集約されていること
 *
 * 7. 年度指定・年度フィルタリング
 *    - [ ] 7-1. ヘッダ部に年度選択ドロップダウン（wa-dropdown）がレンダリングされ、年度指定ボタン（task-list__btn-year）がトリガー（slot="trigger"）として配置されること
 *    - [ ] 7-2. 年度ドロップダウン内に getFiscalYearRange() に基づく年度項目（wa-dropdown-item）がレンダリングされること
 *    - [ ] 7-3. 現在選択中の年度に対応する wa-dropdown-item に type="checkbox" および checked が適用されること
 *    - [ ] 7-4. 年度選択ボタンのツールチップに trigger="hover" が設定されていること
 *    - [ ] 7-5. ドロップダウンでの年度選択イベント発生時に handleFiscalYearSelect により年度が更新され、fiscal-year-change イベントがディスパッチされること
 *    - [ ] 7-6. TaskListController が注入されている場合、年度選択時に taskListController.setFiscalYear が呼び出されること
 *
 * 8. タスクリスト描画および TaskListItem 連携
 *    - [ ] 8-1. タスクが存在する場合、リスト部に task-list-item がレンダリングされること
 *    - [ ] 8-2. handleTaskSelect 実行時に taskListController.selectTask および taskController.setTaskId が呼び出されること
 *    - [ ] 8-3. handleBookmarkToggle 実行時に taskListController.toggleBookmark が呼び出されること
 *    - [ ] 8-4. タスク一覧がフィルタ結果等で件数減少・増加・並び替えを伴って更新された場合、新しい全件分の task-list-item のみが漏れなくレンダリングされること
 *
 * 9. 検索入力連動（Search Input Integration）
 *    - [ ] 9-1. search-input の search-input カスタムイベント発火時に handleSearchInput が呼ばれ、taskListController.setSearchKeyword が呼び出されること
 *    - [ ] 9-2. 検索キーワードのクリア時（keyword: ""）にも taskListController.setSearchKeyword が呼び出され、検索条件がリセットされること
 *    - [ ] 9-3. handleSearchInput 実行時、taskListController が注入されている場合は末尾で重複した requestUpdate() を呼び出さないこと
 *
 * 10. QuickAccess 状態連携（QuickAccess Context Integration）
 *    - [ ] 10-1. quickAccessController が注入された際、その状態が taskListController.setQuickAccessFilter に同期されること
 *    - [ ] 10-2. quickAccessController の状態変更リスナーが発火した際、最新状態が taskListController へ反映されること
 *    - [ ] 10-3. quickAccessController の状態変更リスナー発火時、taskListController が注入されている場合は非同期フィルタ完了前の先行 requestUpdate() を呼び出さないこと
 *
 * 11. 内部描画メソッド分割（renderFiscalYearDropdown）の検証
 *    - [ ] 11-1. renderFiscalYearDropdown により年度選択ドロップダウンが正しくレンダリングされること
 *
 * 12. スクロールバー仕様（SCSS-008: custom-scrollbar Mixin 連携）
 *    - [ ] 12-1. .task-list__list に共通 Mixin（@include pane-scrollable-content または @include custom-scrollbar）が適用され、スクロールバーの直書きスタイルが排除されていること
 *
 * 13. TaskListItem への Issue 件数バインド
 *    - [ ] 13-1. renderTaskItem 呼び出し時に taskListController.getTaskIssueCount から件数がバインドされること
 *
 * 14. ソートモード切替ボタン（Header Sort Toggle）
 *    - [ ] 14-1. ヘッダーアクション領域（task-list__actions）に [年度選択] [ソート切替] [タスク追加] の順でボタンが配置されていること
 *    - [ ] 14-2. 期限日順（"dueDate"）時、ソート切替ボタン（#task-list-btn-sort / .task-list__btn-sort）に arrow-down-1-9-solid-full アイコンが表示され、trigger="hover" のツールチップに期限日順である旨が表示されること
 *    - [ ] 14-3. タスク名順（"name"）時、ソート切替ボタンに arrow-down-a-z-solid-full アイコンが表示され、trigger="hover" のツールチップにタスク名順である旨が表示されること
 *    - [ ] 14-4. handleSortModeToggle 実行時に taskListController.toggleSortMode が呼び出され、sort-mode-change イベントがディスパッチされること
 *    - [ ] 14-5. taskListController 未注入時でも handleSortModeToggle により sortMode が "dueDate" ⇄ "name" で切り替わること
 *    - [ ] 14-6. task-list.scss に .task-list__btn-sort が定義されていること
 *
 */

interface RepeatDirectiveNode {
  _$litDirective$?: unknown;
  values?: unknown[];
}

function findRepeatDirective(node: unknown): RepeatDirectiveNode | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findRepeatDirective(child);
      if (found) return found;
    }
    return null;
  }
  if (typeof node !== "object" || node === null) return null;
  if ("_$litDirective$" in node) {
    const values = (node as RepeatDirectiveNode).values;
    if (
      Array.isArray(values) &&
      values.length >= 3 &&
      Array.isArray(values[0]) &&
      typeof values[1] === "function" &&
      typeof values[2] === "function"
    ) {
      return node as RepeatDirectiveNode;
    }
  }
  const values = (node as { values?: unknown[] }).values;
  return Array.isArray(values) ? findRepeatDirective(values) : null;
}

describe("TaskList Component (Task List ドメイン独立化)", () => {
  let element: TaskList;

  beforeEach(() => {
    element = new TaskList();
    element.fiscalYear = 2026;
  });

  describe("1. パネル基本レイアウトおよび3領域構造", () => {
    it("1-1. パネルルート内にヘッダ部、検索部、リスト部がレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-list__header");
      expect(htmlStr).toContain("task-list__search");
      expect(htmlStr).toContain("task-list__list");
    });

    it("1-2. 各領域に簡易BEMクラス（task-list__*）が付与されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-list__header");
      expect(htmlStr).toContain("task-list__title");
      expect(htmlStr).toContain("task-list__actions");
      expect(htmlStr).toContain("task-list__search");
      expect(htmlStr).toContain("task-list__list");
    });
  });

  describe("2. ヘッダ部（Header）の表示とアクションボタンの配置", () => {
    it("2-1. ヘッダ部タイトルに「LIST」および選択中の年度が表示されること", () => {
      element.fiscalYear = 2026;
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("LIST");
      expect(htmlStr).toContain("2026");
    });

    it("2-2. ヘッダ部に年度指定ボタン（task-list__btn-year）が配置され、アイコンおよびツールチップが設定されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-list__btn-year");
      expect(htmlStr).toContain("sliders-solid-full");
      expect(htmlStr).toContain("wa-tooltip");
      expect(htmlStr).toContain("wa-button");
    });

    it("2-3. ヘッダ部アクション領域（task-list__actions）にタスク新規作成共通ボタン（task-create-button#task-list-btn-add）が配置されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-create-button");
      expect(htmlStr).toContain('buttonId="task-list-btn-add"');
      expect(htmlStr).toContain('size="m"');
      expect(htmlStr).toContain('placement="bottom"');
    });
  });

  describe("3. 検索部（Search）における共通コンポーネント連携", () => {
    it("3-1. 検索部に共通部品 search-input がレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("search-input");
      expect(htmlStr).toContain("task-list__search-input");
    });

    it("3-2. search-input にサイズ属性（s）が指定されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(/size=["']s["']/);
    });

    it("3-3. search-input のプレースホルダーに '#タグ' と '-#タグ' の記法案内が含まれること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("#タグ");
      expect(htmlStr).toContain("-#タグ");
    });
  });

  describe("4. リスト部（List）における repeat 描画と通常スクロールコンテナ", () => {
    it("4-1. リスト部内に lit-virtualizer が使用されず、.task-list__items 内に repeat（task.id キー指定）でタスク要素がレンダリングされること", () => {
      const sampleTask = {
        id: 101,
        name: "テストタスク",
        dueDate: new Date(2026, 3, 1),
        fiscalYear: 2026,
        labelId: 1,
        statusCode: 0 as const,
        bookmark: false,
        contacts: [],
        description: "",
        selected: false,
      };
      element.tasks = [sampleTask];
      const tpl = element.render();
      const htmlStr = flattenTemplate(tpl);
      expect(htmlStr).not.toContain("lit-virtualizer");
      expect(htmlStr).toContain("task-list__items");

      const repeatNode = findRepeatDirective(tpl);
      expect(repeatNode).not.toBeNull();
      const keyFn = repeatNode!.values![1] as (
        task: typeof sampleTask,
      ) => unknown;
      expect(keyFn(sampleTask)).toBe(101);
    });

    it("4-2. タスクが0件のとき、空状態を示す要素（task-list__empty）がレンダリングされること", () => {
      element.tasks = [];
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-list__empty");
    });

    it("4-3. task-list.scss に .task-list__items が定義され、旧 .task-list__virtualizer が残存しないこと", () => {
      const scssPath = new URL("./task-list.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("&__items");
      expect(scssContent).not.toContain("&__virtualizer");
    });
  });

  describe("5. BEM設計およびSCSSスタイルの検証", () => {
    it("5-1. SCSSスタイルシートが存在し、ルートブロック .task-list および主要要素のBEMセレクタが定義されていること", () => {
      const scssPath = new URL("./task-list.scss", import.meta.url);
      expect(fs.existsSync(scssPath)).toBe(true);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain(".task-list");
      expect(scssContent).toContain("&__header");
      expect(scssContent).toContain("&__search");
      expect(scssContent).toContain("&__list");
    });

    it("5-2. 背景色に正式なデザイントークン（--wa-color-surface-default）が適用されていること", () => {
      const scssPath = new URL("./task-list.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("var(--wa-color-surface-default)");
      expect(scssContent).not.toContain("--stepnote-bg-primary");
      expect(scssContent).not.toContain("--stepnote-border-color");
    });

    it("5-3. 縮小アニメーション時のレイアウト崩れを防止するため、ルート要素 .task-list に最小幅（min-width: 290px）が設定されていること", () => {
      const scssPath = new URL("./task-list.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      const rootBlockMatch = scssContent.match(/\.task-list\s*\{[\s\S]*?\n\}/);
      expect(rootBlockMatch).not.toBeNull();
      expect(rootBlockMatch![0]).toMatch(
        /min-width:\s*var\(--stepnote-pane-task-list-width,\s*290px\)/,
      );
    });

    it("5-4. テンプレートおよびSCSSから旧クラス名（pane-task-list*）が完全に排除されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("pane-task-list__");
      expect(htmlStr).not.toContain('class="pane-task-list"');

      const scssPath = new URL("./task-list.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).not.toMatch(/\.pane-task-list\b/);
    });

    it("5-5. 検索エリア（task-list__search）に境界線（border-bottom）が設定されておらず、一覧リストと一体感のあるデザインになっていること", () => {
      const scssPath = new URL("./task-list.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      const searchBlockMatch = scssContent.match(
        /&__search\s*\{[\s\S]*?\n\s*\}/,
      );
      expect(searchBlockMatch).not.toBeNull();
      expect(searchBlockMatch![0]).not.toContain("border-bottom");
    });
  });

  describe("6. タスク新規作成ダイアログ連携（app-root 集約）", () => {
    it("6-1. テンプレート内に task-create-dialog がレンダリングされず、app-root へ集約されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-create-dialog");
    });
  });

  describe("7. 年度指定・年度フィルタリング", () => {
    it('7-1. ヘッダ部に年度選択ドロップダウン（wa-dropdown）がレンダリングされ、年度指定ボタン（task-list__btn-year）がトリガー（slot="trigger"）として配置されること', () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("wa-dropdown");
      expect(htmlStr).toMatch(
        /<wa-button[^>]*class="[^"]*task-list__btn-year[^"]*"[^>]*slot="trigger"/,
      );
    });

    it("7-2. 年度ドロップダウン内に getFiscalYearRange() に基づく年度項目（wa-dropdown-item）がレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("wa-dropdown-item");
      expect(htmlStr).toContain("2025年度");
      expect(htmlStr).toContain("2026年度");
    });

    it('7-3. 現在選択中の年度に対応する wa-dropdown-item に type="checkbox" および checked が適用されること', () => {
      element.fiscalYear = 2026;
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-dropdown-item[^>]*value="2026"[^>]*type="checkbox"[^>]*\bchecked\b/,
      );
    });

    it('7-4. 年度選択ボタンのツールチップに trigger="hover" が設定されていること', () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-list-btn-year"[^>]*trigger="hover"/,
      );
    });

    it("7-5. ドロップダウンでの年度選択イベント発生時に handleFiscalYearSelect により年度が更新され、fiscal-year-change イベントがディスパッチされること", () => {
      let dispatchedYear: number | undefined;
      element.addEventListener("fiscal-year-change", ((
        e: CustomEvent<{ fiscalYear: number }>,
      ) => {
        dispatchedYear = e.detail?.fiscalYear;
      }) as EventListener);

      const fakeEvent = {
        detail: {
          item: {
            value: "2025",
          },
        },
      } as unknown as CustomEvent<{ item: { value: string } }>;

      element.handleFiscalYearSelect(fakeEvent);

      expect(element.fiscalYear).toBe(2025);
      expect(dispatchedYear).toBe(2025);
    });

    it("7-6. TaskListController が注入されている場合、年度選択時に taskListController.setFiscalYear が呼び出されること", async () => {
      const fakeController = {
        setFiscalYear: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        fiscalYear: 2026,
        state: [],
      };
      element.taskListController = fakeController as any;

      const fakeEvent = {
        detail: {
          item: {
            value: "2025",
          },
        },
      } as unknown as CustomEvent<{ item: { value: string } }>;

      await element.handleFiscalYearSelect(fakeEvent);

      expect(fakeController.setFiscalYear).toHaveBeenCalledWith(2025);
    });
  });

  describe("8. タスクリスト描画および TaskListItem 連携", () => {
    it("8-1. タスクが存在する場合、リスト部に task-list-item がレンダリングされること", () => {
      element.tasks = [
        {
          id: 1,
          name: "テストタスク1",
          statusCode: 0,
          dueDate: new Date("2026-05-01"),
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
      ];
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-list-item");
    });

    it("8-2. handleTaskSelect 実行時に taskListController.selectTask および taskController.setTaskId が呼び出されること", async () => {
      const fakeTaskListController = {
        selectTask: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      const fakeTaskController = {
        setTaskId: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
      };

      element.taskListController =
        fakeTaskListController as unknown as TaskListController;
      element.taskController = fakeTaskController as any;

      const fakeCustomEvent = new CustomEvent("task-select", {
        detail: { taskId: 42 },
      });

      await element.handleTaskSelect(fakeCustomEvent);

      expect(fakeTaskListController.selectTask).toHaveBeenCalledWith(42);
      expect(fakeTaskController.setTaskId).toHaveBeenCalledWith(42);
    });

    it("8-3. handleBookmarkToggle 実行時に taskListController.toggleBookmark が呼び出されること", async () => {
      const fakeTaskListController = {
        toggleBookmark: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };

      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      const fakeCustomEvent = new CustomEvent("bookmark-toggle", {
        detail: { taskId: 42, bookmark: true },
      });

      await element.handleBookmarkToggle(fakeCustomEvent);

      expect(fakeTaskListController.toggleBookmark).toHaveBeenCalledWith(
        42,
        true,
      );
    });

    it("8-4. タスク一覧がフィルタ結果等で件数減少・増加・並び替えを伴って更新された場合、新しい全件分の task-list-item のみが漏れなくレンダリングされること", () => {
      const task1 = {
        id: 1,
        name: "タスクA",
        statusCode: 0 as const,
        dueDate: new Date("2026-05-01"),
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      };
      const task2 = {
        id: 2,
        name: "タスクB",
        statusCode: 5 as const,
        dueDate: new Date("2026-05-02"),
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: true,
        selected: false,
      };
      const task3 = {
        id: 3,
        name: "タスクC",
        statusCode: 9 as const,
        dueDate: new Date("2026-05-03"),
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      };

      element.tasks = [task1, task2, task3];
      let htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(/data-task-id=["']?1["']?/);
      expect(htmlStr).toMatch(/data-task-id=["']?2["']?/);
      expect(htmlStr).toMatch(/data-task-id=["']?3["']?/);

      // フィルタによる件数減少（2番のみ残存）
      element.tasks = [task2];
      htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toMatch(/data-task-id=["']?1["']?(?=\s|>)/);
      expect(htmlStr).toMatch(/data-task-id=["']?2["']?/);
      expect(htmlStr).not.toMatch(/data-task-id=["']?3["']?(?=\s|>)/);

      // フィルタ解除・並び替え（3番 → 1番の順）
      element.tasks = [task3, task1];
      htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toMatch(/data-task-id=["']?2["']?(?=\s|>)/);
      expect(htmlStr.search(/data-task-id=["']?3["']?/)).toBeLessThan(
        htmlStr.search(/data-task-id=["']?1["']?/),
      );
    });
  });

  describe("9. 検索入力連動（Search Input Integration）", () => {
    it("9-1. search-input の search-input カスタムイベント発火時に handleSearchInput が呼ばれ、taskListController.setSearchKeyword が呼び出されること", async () => {
      const fakeTaskListController = {
        setSearchKeyword: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      const event = new CustomEvent("search-input", {
        detail: { value: "test", keyword: "test" },
      });
      await element.handleSearchInput(event);

      expect(element.searchKeyword).toBe("test");
      expect(fakeTaskListController.setSearchKeyword).toHaveBeenCalledWith(
        "test",
      );
    });

    it("9-2. 検索キーワードのクリア時（keyword: ''）にも taskListController.setSearchKeyword が呼び出され、検索条件がリセットされること", async () => {
      const fakeTaskListController = {
        setSearchKeyword: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;
      element.searchKeyword = "before";

      const event = new CustomEvent("search-input", {
        detail: { value: "", keyword: "" },
      });
      await element.handleSearchInput(event);

      expect(element.searchKeyword).toBe("");
      expect(fakeTaskListController.setSearchKeyword).toHaveBeenCalledWith("");
    });

    it("9-3. handleSearchInput 実行時、taskListController が注入されている場合は末尾で重複した requestUpdate() を呼び出さないこと", async () => {
      const fakeTaskListController = {
        setSearchKeyword: vi.fn().mockResolvedValue(undefined),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;
      const requestUpdateSpy = vi.spyOn(element, "requestUpdate");
      requestUpdateSpy.mockClear();

      const event = new CustomEvent("search-input", {
        detail: { value: "abc", keyword: "abc" },
      });
      await element.handleSearchInput(event);

      // this.searchKeyword = "abc" によるリアクティブ更新（propertyName = "searchKeyword"）のみ発生し、
      // 引数なしの強制 requestUpdate() は重複呼び出しされないこと
      const manualCalls = requestUpdateSpy.mock.calls.filter(
        (args) => args.length === 0,
      );
      expect(manualCalls).toHaveLength(0);
    });
  });

  describe("10. QuickAccess 状態連携（QuickAccess Context Integration）", () => {
    it("10-1. quickAccessController が注入された際、その状態が taskListController.setQuickAccessFilter に同期されること", async () => {
      const fakeTaskListController = {
        setQuickAccessFilter: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      const fakeQuickAccessController = {
        state: { isBookmarkSelected: true },
        subscribe: vi.fn(() => vi.fn()),
      };

      element.quickAccessController = fakeQuickAccessController as any;

      expect(fakeTaskListController.setQuickAccessFilter).toHaveBeenCalledWith(
        fakeQuickAccessController.state,
      );
    });

    it("10-2. quickAccessController の状態変更リスナーが発火した際、最新状態が taskListController へ反映されること", async () => {
      const fakeTaskListController = {
        setQuickAccessFilter: vi.fn(),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      let subscriberCallback: (() => void) | undefined;
      const fakeQuickAccessController = {
        state: { isBookmarkSelected: true },
        subscribe: vi.fn((listener) => {
          subscriberCallback = listener;
          return vi.fn();
        }),
      };

      element.quickAccessController = fakeQuickAccessController as any;
      fakeTaskListController.setQuickAccessFilter.mockClear();

      fakeQuickAccessController.state = { isBookmarkSelected: false } as any;
      if (subscriberCallback) {
        subscriberCallback();
      }

      expect(fakeTaskListController.setQuickAccessFilter).toHaveBeenCalledWith(
        fakeQuickAccessController.state,
      );
    });

    it("10-3. quickAccessController の状態変更リスナー発火時、taskListController が注入されている場合は非同期フィルタ完了前の先行 requestUpdate() を呼び出さないこと", () => {
      const fakeTaskListController = {
        setQuickAccessFilter: vi.fn().mockResolvedValue(undefined),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      let subscriberCallback: (() => void) | undefined;
      const fakeQuickAccessController = {
        state: { isBookmarkSelected: false },
        subscribe: vi.fn((listener) => {
          subscriberCallback = listener;
          return vi.fn();
        }),
      };

      element.quickAccessController =
        fakeQuickAccessController as unknown as QuickAccessController;
      fakeTaskListController.setQuickAccessFilter.mockClear();
      const requestUpdateSpy = vi.spyOn(element, "requestUpdate");
      requestUpdateSpy.mockClear();

      fakeQuickAccessController.state = { isBookmarkSelected: true };
      subscriberCallback?.();

      expect(fakeTaskListController.setQuickAccessFilter).toHaveBeenCalledTimes(
        1,
      );
      expect(requestUpdateSpy).not.toHaveBeenCalled();
    });
  });

  describe("11. 内部描画メソッド分割（renderFiscalYearDropdown）の検証", () => {
    it("11-1. renderFiscalYearDropdown により年度選択ドロップダウンが正しくレンダリングされること", () => {
      const htmlStr = flattenTemplate(
        (
          element as unknown as {
            renderFiscalYearDropdown: (year: number) => unknown;
          }
        ).renderFiscalYearDropdown(2026),
      );
      expect(htmlStr).toContain("wa-dropdown");
      expect(htmlStr).toContain("task-list__btn-year");
      expect(htmlStr).toContain("2026年度");
    });
  });

  describe("12. スクロールバー仕様（SCSS-008: custom-scrollbar Mixin 連携）", () => {
    it("12-1. .task-list__list に共通 Mixin（@include pane-scrollable-content または @include custom-scrollbar）が適用され、スクロールバーの直書きスタイルが排除されていること", () => {
      const scssContent = fs.readFileSync(
        new URL("./task-list.scss", import.meta.url),
        "utf-8",
      );
      expect(scssContent).toMatch(
        /@include\s+(pane-scrollable-content|custom-scrollbar)/,
      );
      expect(scssContent).not.toContain("scrollbar-width: thin");
      expect(scssContent).not.toContain("&::-webkit-scrollbar {");
    });
  });

  describe("13. TaskListItem への Issue 件数バインド", () => {
    it("13-1. renderTaskItem 呼び出し時に taskListController.getTaskIssueCount から件数がバインドされること", () => {
      const fakeTaskListController = {
        state: [{ id: 10, name: "テストタスク", fiscalYear: 2026 }],
        getTaskIssueCount: vi.fn().mockReturnValue({ done: 3, total: 5 }),
        subscribe: vi.fn(() => vi.fn()),
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      const htmlStr = flattenTemplate(
        element.renderTaskItem(fakeTaskListController.state[0] as any),
      );
      expect(fakeTaskListController.getTaskIssueCount).toHaveBeenCalledWith(10);
      expect(htmlStr).toContain(".issuesDone=3");
      expect(htmlStr).toContain(".issuesTotal=5");
    });

    it("13-2. renderTaskItem 呼び出し時に tagsController からタスクの tagIds に対応するタグ一覧が取得されバインドされること", () => {
      const fakeTaskListController = {
        state: [
          { id: 10, name: "テストタスク", fiscalYear: 2026, tagIds: [1, 2] },
        ],
        getTaskIssueCount: vi.fn().mockReturnValue({ done: 0, total: 0 }),
        subscribe: vi.fn(() => vi.fn()),
      };
      const fakeTagsController = {
        state: [
          { id: 1, name: "API", description: "", variant: "brand" },
          { id: 2, name: "緊急", description: "", variant: "danger" },
        ],
        getTagsByIds: vi.fn().mockReturnValue([
          { id: 1, name: "API", description: "", variant: "brand" },
          { id: 2, name: "緊急", description: "", variant: "danger" },
        ]),
        subscribe: vi.fn(() => vi.fn()),
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;
      element.tagsController = fakeTagsController as any;

      element.renderTaskItem(fakeTaskListController.state[0] as any);
      expect(fakeTagsController.getTagsByIds).toHaveBeenCalledWith([1, 2]);
    });
  });

  describe("14. ソートモード切替ボタン（Header Sort Toggle）", () => {
    it("14-1. ヘッダーアクション領域（task-list__actions）に [年度選択] [ソート切替] [タスク追加] の順でボタンが配置されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      const yearIdx = htmlStr.indexOf("task-list-btn-year");
      const sortIdx = htmlStr.indexOf("task-list-btn-sort");
      const addIdx = htmlStr.indexOf("task-list-btn-add");

      expect(yearIdx).toBeGreaterThan(-1);
      expect(sortIdx).toBeGreaterThan(-1);
      expect(addIdx).toBeGreaterThan(-1);
      expect(yearIdx).toBeLessThan(sortIdx);
      expect(sortIdx).toBeLessThan(addIdx);
    });

    it("14-2. 期限日順（'dueDate'）時、ソート切替ボタンに arrow-down-1-9-solid-full アイコンが表示され、trigger='hover' のツールチップに期限日順である旨が表示されること", () => {
      element.sortMode = "dueDate";
      const htmlStr = flattenTemplate(element.render());

      expect(htmlStr).toContain("task-list__btn-sort");
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-list-btn-sort"[^>]*trigger="hover"/,
      );
      expect(htmlStr).toContain("arrow-down-1-9-solid-full");
      expect(htmlStr).toContain("期限日順");
    });

    it("14-3. タスク名順（'name'）時、ソート切替ボタンに arrow-down-a-z-solid-full アイコンが表示され、trigger='hover' のツールチップにタスク名順である旨が表示されること", () => {
      element.sortMode = "name";
      const htmlStr = flattenTemplate(element.render());

      expect(htmlStr).toContain("task-list__btn-sort");
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-list-btn-sort"[^>]*trigger="hover"/,
      );
      expect(htmlStr).toContain("arrow-down-a-z-solid-full");
      expect(htmlStr).toContain("タスク名順");
    });

    it("14-4. handleSortModeToggle 実行時に taskListController.toggleSortMode が呼び出され、sort-mode-change イベントがディスパッチされること", async () => {
      const fakeTaskListController = {
        sortMode: "dueDate" as "dueDate" | "name",
        toggleSortMode: vi.fn(async () => {
          fakeTaskListController.sortMode =
            fakeTaskListController.sortMode === "dueDate" ? "name" : "dueDate";
        }),
        subscribe: vi.fn(() => vi.fn()),
        state: [],
        fiscalYear: 2026,
      };
      element.taskListController =
        fakeTaskListController as unknown as TaskListController;

      let dispatchedMode: string | undefined;
      element.addEventListener("sort-mode-change", ((
        e: CustomEvent<{ sortMode: string }>,
      ) => {
        dispatchedMode = e.detail?.sortMode;
      }) as EventListener);

      await element.handleSortModeToggle();

      expect(fakeTaskListController.toggleSortMode).toHaveBeenCalledTimes(1);
      expect(dispatchedMode).toBe("name");
    });

    it("14-5. taskListController 未注入時でも handleSortModeToggle により sortMode が 'dueDate' ⇄ 'name' で切り替わること", async () => {
      expect(element.currentSortMode).toBe("dueDate");

      await element.handleSortModeToggle();
      expect(element.currentSortMode).toBe("name");

      await element.handleSortModeToggle();
      expect(element.currentSortMode).toBe("dueDate");
    });

    it("14-6. task-list.scss に .task-list__btn-sort が定義されていること", () => {
      const scssContent = fs.readFileSync(
        new URL("./task-list.scss", import.meta.url),
        "utf-8",
      );
      expect(scssContent).toContain("&__btn-sort");
    });
  });
});
