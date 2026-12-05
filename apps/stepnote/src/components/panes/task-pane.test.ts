import * as fs from "node:fs";
import * as path from "node:path";
import * as sass from "sass-embedded";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { TaskRecord, IssueRecord } from "@/db/models/task.model";
import type { TaskController } from "@/controllers/task.controller.js";
import type { IssuesController } from "@/controllers/issues.controller.js";
import { TaskPane } from "./task-pane.js";

/**
 * 【TaskPane 仕様 (タスク管理 第4ペインコンテナ)】
 *
 * 1. タスク未選択状態（Empty State）の描画
 *    - 1-1. taskController.state が未定義の場合、空状態（.task-pane__empty）が表示されること
 *    - 1-2. 空状態に「タスクが選択されていません」の案内メッセージが表示されること
 *    - 1-3. 空状態時にヘッダー（.task-pane__header）およびタブ群がレンダリングされないこと
 *
 * 2. タスク選択状態のヘッダー描画
 *    - 2-1. ヘッダー部にタスク識別子（TASK #101 等）がレンダリングされること
 *    - 2-2. タスク識別子（.task-pane__title）からクリックコピー属性（role="button", title=クリックして...等）が削除され、単なるタイトル表示要素であること
 *    - 2-3. タスク識別子の右隣にジャンプ用タグコピーボタン（.task-pane__btn-copy-tag）および trigger="hover" の wa-tooltip がレンダリングされること
 *    - 2-4. handleCopyJumpTag 実行時に「#{101}{タスク名}」の形式でクリップボードへ書き込みが行われること
 *    - 2-5. ステータスUI（.task-pane__status）に現在のステータスに応じたアイコン・ラベルが表示され、QUICK ACCESS準拠のアイコン名・library="my-icons"・slot="start" が設定されていること
 *    - 2-6. handleSelectStatus 実行時に taskController.updateStatus(newStatusCode) が呼び出されること
 *    - 2-7. ステータス変更ボタン（.task-pane__status）に Caret 表示属性（with-caret）が設定されていること
 *    - 2-8. Summary タブ以外がアクティブな場合、ステータス変更ドロップダウンがレンダリングされないこと
 *    - 2-9. canCompleteTask が false の場合、ステータス変更ドロップダウン内の「完了（9）」が disabled となり、for="task-pane-status-done" かつ trigger="hover" のツールチップが紐づくこと
 *    - 2-10. canCompleteTask が true の場合、ステータス変更ドロップダウン内の「完了（9）」が disabled にならず、ツールチップが表示されないこと
 *    - 2-11. ステータス変更ドロップダウン内の完了（9）の後ろに wa-divider がレンダリングされること
 *    - 2-12. wa-divider の後ろに削除項目（wa-dropdown-item value="delete" variant="danger"）がレンダリングされ、trash-solid-full アイコンが表示されること
 *    - 2-13. 削除項目選択で確認ダイアログ（wa-dialog）が表示され、キャンセルでダイアログが閉じ、確定で taskController.deleteTask が呼び出されること
 *    - 2-14. ステータス変更ドロップダウン内の wa-dropdown-item に不要な @click ハンドラーが存在せず、親の wa-select イベントで一元処理されること
 *
 * 3. タブ領域（wa-tab-group）の描画
 *    - 3-1. wa-tab-group 内に Summary, Issues, Notes, Property, Scratch の順で5つのタブが存在し、Scratch タブに区切り線用クラス（task-pane__tab--scratch）が付与されていること
 *    - 3-2. summary パネル内に task-summary コンポーネントがレンダリングされること
 *    - 3-3. issues パネル内に issues-view コンポーネントがレンダリングされ、theme が伝播されること
 *    - 3-4. notes パネル内に notes-view（.task-pane__notes-view）コンポーネントがレンダリングされ、theme が伝播されること
 *    - 3-5. property パネル内に task-property コンポーネントがレンダリングされること
 *    - 3-6. scratch パネル内に notes-view（.task-pane__scratch-view）コンポーネントがレンダリングされ、theme, showTabId=false, jumpTagType='scratch', scratchController がバインドされること
 *    - 3-7. wa-tab-group に active 属性がバインドされ、現在の activeTab（初期値 'summary'）と連動していること
 *    - 3-8. handleTabShow 呼び出しにより activeTab プロパティが更新されること（'scratch' を含む）
 *    - 3-9. handleTabShow 呼び出し時に、切り替え先の子コンポーネント（issues-view, .task-pane__notes-view, .task-pane__scratch-view）の resetModesToPreview が独立して呼び出されること
 *    - 3-10. 無効なタブ名（子孫コンポーネントのタブID等）で handleTabShow が呼び出された場合、activeTab が更新されず、子コンポーネントの resetModesToPreview も呼び出されないこと
 *    - 3-11. issuesController.state 内に期限ステータスを持つ未完了Issueが存在する場合、Issuesタブ内に期限アイコン（.task-pane__tab-due-icon）および修飾子クラスが表示されること
 *    - 3-12. 親タスクが切り替わった場合（willUpdate で taskId 変更時）、activeTab が 'summary' に初期化されること
 *    - 3-13. 同一タスクの再描画（taskId 変更なし）の場合、現在の activeTab が維持されること
 *
 * 4. コントローラー購読（Context連携）
 *    - 4-1. taskController 設定時に controller.subscribe が呼び出されること
 *    - 4-2. disconnectedCallback 実行時に購読解除関数が呼び出されること
 *
 * 5. BEM設計およびSCSSスタイルの検証
 *    - 5-1. SCSSスタイルシート（task-pane.scss）が存在し、ルートブロック .task-pane および主要BEMセレクタが定義されていること
 *    - 5-2. テーマ切替トランジション等のCSS変数指定（var(--stepnote-transition-theme) または theme-transition）が定義されていること
 *    - 5-3. task-pane.scss に !important 宣言が一切含まれていないこと
 *    - 5-4. task-pane.scss に @extend が一切含まれていないこと
 *    - 5-5. task-pane.scss 全体においてハードコードされたカラーコードが 0 件（完全ゼロ）であること
 *    - 5-6. task-pane.scss において .task-pane__status に固定幅（120px）が設定され、Caret を含めた幅変動・描画崩れが抑止されていること
 *    - 5-7. task-pane.scss において wa-tab のフォントサイズが小さく調整され、.task-pane__tab-panel に Quick Access と同様の padding が設定されていること
 *    - 5-8. task-pane.scss において .task-pane__status のボタン内部（::part(button)）に、ライト/ダークモードに応じた背景色（var(--stepnote-dialog-bg)）と境界線・文字色が定義されていること
 *    - 5-9. task-pane.scss において .task-pane__tab-group に対し、ヘッダー直下は接したまま左右・下端に余白（padding: 0 var(--wa-space-xs, 8px) var(--wa-space-xs, 8px)）および box-sizing: border-box が設定されていること
 *    - 5-10. task-pane.scss において .task-pane__tab-panel がデフォルトで非表示（display: none）となり、&[active] にのみ display: flex が指定されていること
 *    - 5-11. task-pane.scss において .task-pane__tab-group の ::part(tab-group) および ::part(body) に height: 100% と flex: 1 が定義され、タブパネルのスクロールと領域伸長が保護されていること
 *    - 5-12. task-pane.scss において .task-pane__tab-panel[active] の ::part(base) に flex: 1 および min-height: 100% が定義され、スロットされた子要素への高さ伝播が保証されていること
 *    - 5-13. task-pane.scss において .task-pane__tab-panel[active] の padding-top が 0 であり、::part(base) に padding-top が指定されていることで、スクロール時のヘッダー上部余白とコンテンツ漏れが防止されていること
 *    - 5-14. テンプレートおよびSCSSから旧クラス名（pane-task*）が完全に排除されていること
 *    - 5-15. task-pane.scss において .task-pane__btn-copy-tag が定義され、flex-center および theme-transition が適用されていること
 *    - 5-16. task-pane.scss において Property と Scratch タブの区切り線（.task-pane__tab--scratch::before）が定義され、CSSトークン（--wa-color-surface-border）とテーマ切替トランジションが適用されていること
 *
 * 6. タブ切り替えおよびIDナビゲーション（navigateToIssue / navigateToNote / navigateToScratch）
 *    - 6-1. navigateToIssue(issueId) 実行時に activeTab が issues に切り替わり、issues-view の該当Issueが展開されること
 *    - 6-2. navigateToNote(noteId) 実行時に activeTab が notes に切り替わり、.task-pane__notes-view の該当Noteが選択されること
 *    - 6-3. navigateToScratch(scratchId) 実行時に activeTab が scratch に切り替わり、wa-tab-group.show('scratch') および .task-pane__scratch-view の該当Scratchが選択されること
 *
 * 8. 集中モード時のタスク名表示
 *    - 8-1. layoutUIController.state.isZenMode が true のとき、.task-pane__title--zen が付与され、タスク名（.task-pane__title-name）と ID（.task-pane__title-id: "#101"）が表示され、"TASK #101" は表示されないこと
 *    - 8-2. isZenMode が true のとき、Summary 以外のタブ（Issues / Notes / Property）を表示していてもヘッダーにタスク名と ID が表示されること
 *    - 8-3. isZenMode が false または layoutUIController 未設定のとき、従来どおり "TASK #101" が表示され、task-pane__title--zen および専用ツールチップはレンダリングされないこと
 *    - 8-4. isZenMode が true のとき、タイトル要素（#task-pane-title-zen）に紐づく trigger="hover" の wa-tooltip にタスク名全文が表示されること
 *    - 8-5. task-pane.scss において .task-pane__title--zen（text-transform: none, min-width: 0, max-width）、.task-pane__title-name（text-overflow: ellipsis）、.task-pane__title-id（flex-shrink: 0）が定義されていること
 */
describe("TaskPane Component", () => {
  let element: TaskPane;
  let mockTaskController: {
    state: TaskRecord | undefined;
    hasTask: boolean;
    canCompleteTask: ReturnType<typeof vi.fn>;
    updateStatus: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };
  let unsubscribeMock: ReturnType<typeof vi.fn>;

  const baseTask: TaskRecord = {
    id: 101,
    name: "新機能の基本設計を策定する",
    statusCode: 0,
    dueDate: new Date("2026-06-15T00:00:00.000Z"),
    contacts: [],
    description: "タスク詳細説明文",
    fiscalYear: 2026,
    labelId: 1,
    bookmark: false,
    selected: true,
  };

  beforeEach(() => {
    unsubscribeMock = vi.fn();
    mockTaskController = {
      state: { ...baseTask },
      hasTask: true,
      canCompleteTask: vi.fn().mockResolvedValue(true),
      updateStatus: vi.fn().mockResolvedValue(undefined),
      deleteTask: vi.fn().mockResolvedValue(undefined),
      subscribe: vi.fn().mockReturnValue(unsubscribeMock),
    };

    element = new TaskPane();
    element.taskController = mockTaskController as unknown as TaskController;
  });

  describe("1. タスク未選択状態（Empty State）の描画", () => {
    beforeEach(() => {
      mockTaskController.state = undefined;
      mockTaskController.hasTask = false;
    });

    it("1-1. taskController.state が未定義の場合、空状態（.task-pane__empty）が表示されること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__empty");
    });

    it("1-2. 空状態に「タスクが選択されていません」の案内メッセージが表示されること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("タスクが選択されていません");
    });

    it("1-3. 空状態時にヘッダー（.task-pane__header）およびタブ群がレンダリングされないこと", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-pane__header");
      expect(htmlStr).not.toContain("wa-tab-group");
    });
  });

  describe("2. タスク選択状態のヘッダー描画", () => {
    it("2-1. ヘッダー部にタスク識別子（TASK #101 等）がレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__header");
      expect(htmlStr).toContain("TASK #101");
    });

    it("2-2. タスク識別子（.task-pane__title）からクリックコピー属性（role=button, title=クリックして...等）が削除され、単なるタイトル表示要素であること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__title");
      expect(htmlStr).not.toMatch(
        /class="[^"]*task-pane__title[^"]*"[^>]*role="button"/,
      );
      expect(htmlStr).not.toContain("クリックしてIDとタスク名をコピー");
    });

    it("2-3. タスク識別子の右隣にジャンプ用タグコピーボタン（.task-pane__btn-copy-tag）および trigger='hover' の wa-tooltip がレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__btn-copy-tag");
      expect(htmlStr).toMatch(
        /<wa-button[^>]*class="[^"]*task-pane__btn-copy-tag[^"]*"[^>]*>[\s\S]*?<wa-icon[^>]*library="my-icons"[^>]*name="copy-solid-full"[^>]*><\/wa-icon>[\s\S]*?<\/wa-button>/,
      );
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*trigger="hover"[^>]*>[\s\S]*?ジャンプ用タグをコピー[\s\S]*?<\/wa-tooltip>/,
      );
    });

    it("2-3b. ヘッダー左部のコピーボタン右側にタグ管理バー（task-tag-bar）が配置されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      const copyBtnIndex = htmlStr.indexOf("task-pane-btn-copy-tag");
      const tagBarIndex = htmlStr.indexOf("<task-tag-bar");
      const headerRightIndex = htmlStr.indexOf("task-pane__header-right");

      expect(tagBarIndex).toBeGreaterThan(copyBtnIndex);
      expect(tagBarIndex).toBeLessThan(headerRightIndex);
    });

    it("2-4. handleCopyJumpTag 実行時に「#{101}{タスク名}」の形式でクリップボードへ書き込みが行われること", async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      await (
        element as unknown as { handleCopyJumpTag: () => Promise<void> }
      ).handleCopyJumpTag();

      expect(writeTextMock).toHaveBeenCalledWith(
        "#{101}{新機能の基本設計を策定する}",
      );
    });

    it("2-5. ステータスUI（.task-pane__status）に現在のステータスに応じたアイコン・ラベルが表示され、QUICK ACCESS準拠のアイコン名・library='my-icons'・slot='start' が設定されていること", () => {
      // 0: 開始待ち
      mockTaskController.state = { ...baseTask, statusCode: 0 };
      let htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__status");
      expect(htmlStr).toContain("開始待ち");
      expect(htmlStr).toContain("circle-stop-solid-full");
      expect(htmlStr).toMatch(
        /<wa-icon[^>]*slot="start"[^>]*library="my-icons"[^>]*name=["']?circle-stop-solid-full["']?/,
      );

      // 5: 対応中
      mockTaskController.state = { ...baseTask, statusCode: 5 };
      htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("対応中");
      expect(htmlStr).toContain("circle-play-solid-full");
      expect(htmlStr).toMatch(
        /<wa-icon[^>]*slot="start"[^>]*library="my-icons"[^>]*name=["']?circle-play-solid-full["']?/,
      );

      // 9: 完了
      mockTaskController.state = { ...baseTask, statusCode: 9 };
      htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("完了");
      expect(htmlStr).toContain("circle-check-solid-full");
      expect(htmlStr).toMatch(
        /<wa-icon[^>]*slot="start"[^>]*library="my-icons"[^>]*name=["']?circle-check-solid-full["']?/,
      );
    });

    it("2-6. handleSelectStatus 実行時に taskController.updateStatus(newStatusCode) が呼び出されること", () => {
      element.handleSelectStatus(5);
      expect(mockTaskController.updateStatus).toHaveBeenCalledWith(5);
    });

    it("2-7. ステータス変更ボタン（.task-pane__status）に Caret 表示属性（with-caret）が設定されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-button[^>]*class="[^"]*task-pane__status[^"]*"[^>]*\bwith-caret\b/,
      );
    });

    it("2-8. Summaryタブ選択時のみステータス変更UI（.task-pane__status）が表示され、IssuesおよびPropertyタブ選択時は非表示になること", () => {
      element.activeTab = "summary";
      let htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__status");

      element.activeTab = "issues";
      htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-pane__status");

      element.activeTab = "property";
      htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-pane__status");
    });

    it("2-9. canCompleteTask が false の場合、ステータス変更ドロップダウン内の「完了（9）」が disabled となり、for='task-pane-status-done' かつ trigger='hover' のツールチップが紐づくこと", async () => {
      mockTaskController.canCompleteTask.mockResolvedValue(false);
      element.canComplete = false;
      const htmlStr = flattenTemplate(element.render());
      // 完了アイテム（value="9"）に id="task-pane-status-done" と disabled が付与されていること
      expect(htmlStr).toMatch(
        /<wa-dropdown-item[^>]*id="task-pane-status-done"[^>]*value=["']?9["']?[^>]*\bdisabled\b/,
      );
      // wa-dropdown-item が wa-tooltip でラップされていないこと（直下に存在すること）
      expect(htmlStr).not.toMatch(
        /<wa-tooltip[^>]*>(?:(?!<\/wa-tooltip>)[\s\S])*?<wa-dropdown-item/,
      );
      // ツールチップが for="task-pane-status-done"、trigger="hover"、placement="left" でレンダリングされていること
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-pane-status-done"[^>]*placement="left"[^>]*trigger="hover"/,
      );
      expect(htmlStr).toContain("未完了のIssueが存在するため完了にできません");
    });

    it("2-10. canCompleteTask が true の場合、ステータス変更ドロップダウン内の「完了（9）」が disabled にならず、ツールチップが表示されないこと", async () => {
      mockTaskController.canCompleteTask.mockResolvedValue(true);
      element.canComplete = true;
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toMatch(
        /<wa-dropdown-item[^>]*value=["']?9["']?[^>]*\bdisabled\b/,
      );
      expect(htmlStr).not.toMatch(
        /<wa-tooltip[^>]*for="task-pane-status-done"/,
      );
      expect(htmlStr).not.toContain(
        "未完了のIssueが存在するため完了にできません",
      );
    });

    it("2-11. ステータス変更ドロップダウン内の完了（9）の後ろに wa-divider がレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("wa-divider");
      const doneIdx = htmlStr.search(/value=["']?9["']?/);
      const dividerIdx = htmlStr.indexOf("<wa-divider");
      expect(doneIdx).toBeGreaterThan(-1);
      expect(dividerIdx).toBeGreaterThan(doneIdx);
    });

    it('2-12. wa-divider の後ろに削除項目（wa-dropdown-item value="delete" variant="danger"）がレンダリングされ、trash-solid-full アイコンが表示されること', () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-dropdown-item[^>]*value=["']delete["'][^>]*variant=["']danger["']/,
      );
      expect(htmlStr).toContain("trash-solid-full");
      expect(htmlStr).toContain("削除");
    });

    it("2-13. 削除項目選択で確認ダイアログ（wa-dialog）が表示され、キャンセルでダイアログが閉じ、確定で taskController.deleteTask が呼び出されること", async () => {
      element.handleOpenDeleteDialog();
      expect(element.isDeleteDialogOpen).toBe(true);
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("タスクの削除確認");
      expect(htmlStr).toContain("このタスクを削除してもよろしいですか？");

      element.handleCloseDeleteDialog();
      expect(element.isDeleteDialogOpen).toBe(false);
      expect(mockTaskController.deleteTask).not.toHaveBeenCalled();

      element.handleOpenDeleteDialog();
      await element.handleConfirmDelete();
      expect(mockTaskController.deleteTask).toHaveBeenCalledTimes(1);
      expect(element.isDeleteDialogOpen).toBe(false);
    });

    it("2-14. ステータス変更ドロップダウン内の wa-dropdown-item に @click が付与されていないこと", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toMatch(/<wa-dropdown-item[^>]*@click/);
    });
  });

  describe("3. タブ領域（wa-tab-group）の描画", () => {
    it("3-1. wa-tab-group 内に Summary, Issues, Notes, Property, Scratch の順で5つのタブが存在し、Scratch タブに区切り線用クラスが付与されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("wa-tab-group");
      const summaryIdx = htmlStr.indexOf('panel="summary"');
      const issuesIdx = htmlStr.indexOf('panel="issues"');
      const notesIdx = htmlStr.indexOf('panel="notes"');
      const propertyIdx = htmlStr.indexOf('panel="property"');
      const scratchIdx = htmlStr.indexOf('panel="scratch"');
      expect(summaryIdx).toBeGreaterThan(-1);
      expect(issuesIdx).toBeGreaterThan(summaryIdx);
      expect(notesIdx).toBeGreaterThan(issuesIdx);
      expect(propertyIdx).toBeGreaterThan(notesIdx);
      expect(scratchIdx).toBeGreaterThan(propertyIdx);
      expect(htmlStr).toContain(">Summary</wa-tab>");
      expect(htmlStr).toContain(">Issues");
      expect(htmlStr).toContain(">Notes</wa-tab>");
      expect(htmlStr).toContain(">Property</wa-tab>");
      expect(htmlStr).toMatch(
        /<wa-tab[^>]*class="[^"]*\btask-pane__tab--scratch\b[^"]*"[^>]*panel="scratch"[^>]*>\s*Scratch\s*<\/wa-tab\s*>/,
      );
    });

    it("3-2. summary パネル内に task-summary コンポーネントがレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('<wa-tab-panel name="summary"');
      expect(htmlStr).toContain("task-summary");
    });

    it("3-3. issues パネル内に issues-view コンポーネントがレンダリングされ、theme が伝播されること", () => {
      element.theme = "dark";
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('<wa-tab-panel name="issues"');
      expect(htmlStr).toContain("<issues-view");
      expect(htmlStr).toMatch(/<issues-view[^>]*\.theme=["']?dark["']?/);
    });

    it("3-4. notes パネル内に notes-view（.task-pane__notes-view）コンポーネントがレンダリングされ、theme が伝播されること", () => {
      element.theme = "dark";
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('<wa-tab-panel name="notes"');
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="notes"[\s\S]*?<notes-view[^>]*class="[^"]*\btask-pane__notes-view\b[^"]*"[^>]*\.theme=["']?dark["']?/,
      );
    });

    it("3-5. property パネル内に task-property コンポーネントがレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('<wa-tab-panel name="property"');
      expect(htmlStr).toContain("task-property");
    });

    it("3-6. scratch パネル内に notes-view（.task-pane__scratch-view）コンポーネントがレンダリングされ、theme, showTabId=false, jumpTagType='scratch', scratchController がバインドされること", () => {
      element.theme = "dark";
      const mockScratchController = { state: [], subscribe: vi.fn() };
      (element as unknown as { scratchController: unknown }).scratchController =
        mockScratchController;

      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('<wa-tab-panel name="scratch"');
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="scratch"[\s\S]*?<notes-view[^>]*class="[^"]*\btask-pane__scratch-view\b[^"]*"/,
      );
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="scratch"[\s\S]*?<notes-view[^>]*\.theme=["']?dark["']?/,
      );
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="scratch"[\s\S]*?<notes-view[^>]*data-theme=["']?dark["']?/,
      );
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="scratch"[\s\S]*?<notes-view[^>]*\.showTabId=["']?false["']?/,
      );
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="scratch"[\s\S]*?<notes-view[^>]*\.jumpTagType=["']?scratch["']?/,
      );
      expect(htmlStr).toMatch(
        /<wa-tab-panel name="scratch"[\s\S]*?<notes-view[^>]*\.controller=/,
      );
    });

    it("3-7. wa-tab-group に active 属性がバインドされ、現在の activeTab（初期値 'summary'）と連動していること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(/<wa-tab-group[^>]*\bactive=["']?summary["']?/);

      element.activeTab = "notes";
      const notesHtml = flattenTemplate(element.render());
      expect(notesHtml).toMatch(/<wa-tab-group[^>]*\bactive=["']?notes["']?/);
    });

    it("3-8. handleTabShow 呼び出しにより activeTab プロパティが更新されること", () => {
      element.handleTabShow(
        new CustomEvent("wa-tab-show", { detail: { name: "notes" } }),
      );
      expect(element.activeTab).toBe("notes");

      element.handleTabShow(
        new CustomEvent("wa-tab-show", { detail: { name: "property" } }),
      );
      expect(element.activeTab).toBe("property");

      element.handleTabShow(
        new CustomEvent("wa-tab-show", { detail: { name: "scratch" } }),
      );
      expect(element.activeTab).toBe("scratch");
    });

    it("3-9. handleTabShow 呼び出し時に、切り替え先の子コンポーネント（issues-view, .task-pane__notes-view, .task-pane__scratch-view）の resetModesToPreview が独立して呼び出されること", () => {
      const resetIssuesSpy = vi.fn();
      const resetNotesSpy = vi.fn();
      const resetScratchSpy = vi.fn();
      const mockIssuesView = { resetModesToPreview: resetIssuesSpy };
      const mockNotesView = { resetModesToPreview: resetNotesSpy };
      const mockScratchView = { resetModesToPreview: resetScratchSpy };
      Object.defineProperty(element, "renderRoot", {
        value: {
          querySelector: vi.fn((sel: string) => {
            if (sel === "issues-view") return mockIssuesView;
            if (sel === ".task-pane__notes-view") return mockNotesView;
            if (sel === ".task-pane__scratch-view") return mockScratchView;
            return null;
          }),
        },
        configurable: true,
      });

      element.handleTabShow(
        new CustomEvent("wa-tab-show", { detail: { name: "issues" } }),
      );
      expect(resetIssuesSpy).toHaveBeenCalledTimes(1);

      element.handleTabShow(
        new CustomEvent("wa-tab-show", { detail: { name: "notes" } }),
      );
      expect(resetNotesSpy).toHaveBeenCalledTimes(1);
      expect(resetScratchSpy).not.toHaveBeenCalled();

      element.handleTabShow(
        new CustomEvent("wa-tab-show", { detail: { name: "scratch" } }),
      );
      expect(resetScratchSpy).toHaveBeenCalledTimes(1);
      expect(resetNotesSpy).toHaveBeenCalledTimes(1);
    });

    it("3-10. 無効なタブ名（子孫コンポーネントのタブID等）で handleTabShow が呼び出された場合、activeTab が更新されず、子コンポーネントの resetModesToPreview も呼び出されないこと", () => {
      const resetIssuesSpy = vi.fn();
      const resetNotesSpy = vi.fn();
      const resetScratchSpy = vi.fn();
      const mockIssuesView = { resetModesToPreview: resetIssuesSpy };
      const mockNotesView = { resetModesToPreview: resetNotesSpy };
      const mockScratchView = { resetModesToPreview: resetScratchSpy };
      Object.defineProperty(element, "renderRoot", {
        value: {
          querySelector: vi.fn((sel: string) => {
            if (sel === "issues-view") return mockIssuesView;
            if (sel === ".task-pane__notes-view") return mockNotesView;
            if (sel === ".task-pane__scratch-view") return mockScratchView;
            return null;
          }),
        },
        configurable: true,
      });

      expect(element.activeTab).toBe("summary");

      element.handleTabShow(
        new CustomEvent("wa-tab-show", {
          detail: { name: "random-invalid-tab" },
        }),
      );

      expect(element.activeTab).toBe("summary");
      expect(resetIssuesSpy).not.toHaveBeenCalled();
      expect(resetNotesSpy).not.toHaveBeenCalled();
      expect(resetScratchSpy).not.toHaveBeenCalled();
    });

    it("3-10. issuesController.state 内に期限ステータスを持つ未完了Issueが存在する場合、Issuesタブ内に期限アイコンおよび修飾子クラスが表示されること", () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const pastDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const todayDate = new Date(now.getTime());
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      const mockIssues: IssueRecord[] = [
        {
          id: 1,
          taskId: 101,
          statusCode: 0,
          title: "期限切れIssue",
          value: "",
          dueDate: pastDate,
        },
      ];

      const mockController = {
        state: mockIssues,
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };
      element.issuesController = mockController as unknown as IssuesController;

      // 期限切れIssueが存在する場合 -> fire-solid-full と overdue クラスが表示されること
      const overdueHtml = flattenTemplate(element.render());
      expect(overdueHtml).toContain("task-pane__tab-due-icon");
      expect(overdueHtml).toContain("task-pane__tab-due-icon--overdue");
      expect(overdueHtml).toContain("fire-solid-full");

      // 期限切れがなく当日期限Issueが存在する場合 -> triangle-exclamation-solid-full と asap クラスが表示されること
      mockController.state = [
        {
          id: 2,
          taskId: 101,
          statusCode: 5,
          title: "当日期限Issue",
          value: "",
          dueDate: todayDate,
        },
      ];
      const asapHtml = flattenTemplate(element.render());
      expect(asapHtml).toContain("task-pane__tab-due-icon--asap");
      expect(asapHtml).toContain("triangle-exclamation-solid-full");

      // 期限間近Issueが存在する場合 -> calendar-solid-full と upcoming クラスが表示されること
      mockController.state = [
        {
          id: 3,
          taskId: 101,
          statusCode: 0,
          title: "間近Issue",
          value: "",
          dueDate: tomorrow,
        },
      ];
      const upcomingHtml = flattenTemplate(element.render());
      expect(upcomingHtml).toContain("task-pane__tab-due-icon--upcoming");
      expect(upcomingHtml).toContain("calendar-solid-full");

      // 完了済みのみの場合 -> 期限アイコンが表示されないこと
      mockController.state = [
        {
          id: 4,
          taskId: 101,
          statusCode: 9,
          title: "完了済みIssue",
          value: "",
          dueDate: pastDate,
        },
      ];
      const doneHtml = flattenTemplate(element.render());
      expect(doneHtml).not.toContain("task-pane__tab-due-icon");
    });

    it("3-11. 親タスクが切り替わった場合（willUpdate で taskId 変更時）、activeTab が 'summary' に初期化されること", () => {
      // 初回同期（taskId 101）
      element.willUpdate(new Map([["taskController", undefined]]));

      element.activeTab = "notes";
      expect(element.activeTab).toBe("notes");

      // 親タスクの切り替えをシミュレート (taskId 101 -> 102)
      mockTaskController.state = {
        ...mockTaskController.state!,
        id: 102,
      };
      element.willUpdate(new Map([["taskController", undefined]]));

      expect(element.activeTab).toBe("summary");
    });

    it("3-12. 同一タスクの再描画（taskId 変更なし）の場合、現在の activeTab が維持されること", () => {
      // 初回同期（taskId 101）
      element.willUpdate(new Map([["taskController", undefined]]));

      element.activeTab = "property";
      expect(element.activeTab).toBe("property");

      // 同一タスクでの再描画（taskId 101 のまま）
      element.willUpdate(new Map([["taskController", undefined]]));

      expect(element.activeTab).toBe("property");
    });
  });

  describe("4. コントローラー購読（Context連携）", () => {
    it("4-1. taskController 設定時に controller.subscribe が呼び出されること", () => {
      const newController = {
        state: { ...baseTask },
        hasTask: true,
        updateStatus: vi.fn(),
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };
      element.taskController = newController as unknown as TaskController;
      expect(newController.subscribe).toHaveBeenCalled();
    });

    it("4-2. disconnectedCallback 実行時に購読解除関数が呼び出されること", () => {
      element.disconnectedCallback();
      expect(unsubscribeMock).toHaveBeenCalled();
    });
  });

  describe("5. BEM設計およびSCSSスタイルの検証", () => {
    const scssPath = path.resolve(__dirname, "./task-pane.scss");

    it("5-1. SCSSスタイルシート（task-pane.scss）が存在し、ルートブロック .task-pane および主要BEMセレクタが定義されていること", () => {
      expect(fs.existsSync(scssPath)).toBe(true);
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain(".task-pane");
      expect(content).toContain(".task-pane__header");
      expect(content).toContain(".task-pane__tab-group");
      expect(content).toContain(".task-pane__empty");
    });

    it("5-2. テーマ切替トランジション等のCSS変数指定（var(--stepnote-transition-theme) または theme-transition）が定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      const hasThemeTransition =
        content.includes("--stepnote-transition-theme") ||
        content.includes("theme-transition");
      expect(hasThemeTransition).toBe(true);
    });

    it("5-3. task-pane.scss に !important 宣言が一切含まれていないこと", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).not.toContain("!important");
    });

    it("5-4. task-pane.scss に @extend が一切含まれていないこと", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).not.toContain("@extend");
    });

    it("5-5. task-pane.scss 全体においてハードコードされたカラーコードが 0 件（完全ゼロ）であること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      const rgbMatches = content.match(/rgba?\([^)]+\)/g) ?? [];
      expect(hexMatches.length).toBe(0);
      expect(rgbMatches.length).toBe(0);
    });

    it("5-6. task-pane.scss において .task-pane__status に固定幅（120px）が設定され、Caret を含めた幅変動・描画崩れが抑止されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toMatch(
        /\.task-pane__status\s*\{[^}]*\bwidth:\s*12[0-9]px;/,
      );
    });

    it("5-7. task-pane.scss において wa-tab のフォントサイズが小さく調整され、.task-pane__tab-panel に Quick Access と同様の padding が設定されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain("@include pane-tab-group;");
      expect(content).toContain("@include pane-tab-panel;");
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__tab-group\s+wa-tab\s*\{[^}]*font-size:\s*var\(--wa-font-size-xs/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\[active\]\s*\{[^}]*padding:\s*[^;]+;/,
      );
    });

    it("5-8. task-pane.scss において .task-pane__status のボタン内部（::part(button)）に、ライト/ダークモードに応じた背景色（var(--stepnote-dialog-bg)）と境界線・文字色が定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain("background-color: var(--stepnote-dialog-bg)");
      expect(content).toContain("var(--wa-color-surface-border)");
      expect(content).toContain("color: var(--wa-color-text-normal)");
    });

    it("5-9. task-pane.scss において .task-pane__tab-group に対し、ヘッダー直下は接したまま左右・下端に余白（padding: 0 var(--wa-space-xs, 8px) var(--wa-space-xs, 8px)）および box-sizing: border-box が設定されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__tab-group\s*\{[^}]*padding:\s*0\s+var\(--wa-space-xs[^)]*\)\s+var\(--wa-space-xs[^)]*\);/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__tab-group\s*\{[^}]*box-sizing:\s*border-box;/,
      );
    });

    it("5-10. task-pane.scss において .task-pane__tab-panel がデフォルトで非表示（display: none）となり、[active] にのみ display: flex が指定されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\s*\{[^}]*display:\s*none;/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\[active\]\s*\{[^}]*display:\s*flex;/,
      );
    });

    it("5-11. task-pane.scss において .task-pane__tab-group の ::part(tab-group) および ::part(body) に height: 100% と flex: 1 が定義され、タブパネルのスクロールと領域伸長が保護されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /::part\(tab-group\)\s*\{[^}]*height:\s*100%;/,
      );
      expect(compiledCss).toMatch(/::part\(tab-group\)\s*\{[^}]*flex:\s*1;/);
      expect(compiledCss).toMatch(/::part\(body\)\s*\{[^}]*height:\s*100%;/);
      expect(compiledCss).toMatch(/::part\(body\)\s*\{[^}]*flex:\s*1;/);
      expect(compiledCss).toMatch(
        /::part\(body\)\s*\{[^}]*overflow:\s*hidden;/,
      );
    });

    it("5-12. task-pane.scss において .task-pane__tab-panel[active] の ::part(base) に flex: 1 および min-height: 100% が定義され、スロットされた子要素への高さ伝播が保証されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\[active\]::part\(base\)\s*\{[^}]*flex:\s*1;/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\[active\]::part\(base\)\s*\{[^}]*min-height:\s*100%;/,
      );
    });

    it("5-13. task-pane.scss において .task-pane__tab-panel[active] の padding-top が 0 であり、::part(base) に padding-top が指定されていることで、スクロール時のヘッダー上部余白とコンテンツ漏れが防止されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\[active\]\s*\{[^}]*padding:\s*0\s+var\(--wa-space-m[^)]*\)\s+var\(--wa-space-l[^)]*\);/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__tab-panel\[active\]::part\(base\)\s*\{[^}]*padding-top:\s*var\(--wa-space-l[^)]*\);/,
      );
    });

    it("5-14. テンプレートおよびSCSSから旧クラス名（pane-task*）が完全に排除されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("pane-task__");
      expect(htmlStr).not.toContain('class="pane-task"');

      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).not.toMatch(/\.pane-task\b/);
    });

    it("5-15. task-pane.scss において .task-pane__btn-copy-tag が定義され、テーマ切替トランジションが適用されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toMatch(/\.task-pane__btn-copy-tag\s*\{/);
      expect(content).toMatch(
        /\.task-pane__btn-copy-tag[\s\S]*?@include flex-center;/,
      );
      expect(content).toMatch(
        /\.task-pane__btn-copy-tag[\s\S]*?@include theme-transition;/,
      );
    });

    it("5-16. task-pane.scss において Property と Scratch タブの区切り線（.task-pane__tab--scratch::before）が定義され、CSSトークン（--wa-color-surface-border）とテーマ切替トランジションが適用されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toMatch(/\.task-pane__tab--scratch\s*\{/);
      expect(content).toMatch(/&::before\s*\{/);
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__tab--scratch::before\s*\{[^}]*background-color:\s*var\(--wa-color-surface-border\);/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__tab--scratch::before\s*\{[^}]*transition:/,
      );
    });
  });

  describe("6. タブ切り替えおよびIDナビゲーション（navigateToIssue / navigateToNote / navigateToScratch）", () => {
    it("6-1. navigateToIssue(issueId) 実行時に activeTab が issues に切り替わり、issues-view の該当Issueが展開されること", async () => {
      element.activeTab = "summary";
      const mockIssuesView = {
        expandIssue: vi.fn(),
        resetModesToPreview: vi.fn(),
      };
      Object.defineProperty(element, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "issues-view") return mockIssuesView;
            return null;
          }),
        },
      });

      await element.navigateToIssue(42);
      expect(element.activeTab).toBe("issues");
      expect(mockIssuesView.expandIssue).toHaveBeenCalledWith(42);
    });

    it("6-2. navigateToNote(noteId) 実行時に activeTab が notes に切り替わり、.task-pane__notes-view の該当Noteが選択されること", async () => {
      element.activeTab = "summary";
      const mockNotesView = {
        handleSelectNote: vi.fn(),
        resetModesToPreview: vi.fn(),
      };
      const mockScratchView = {
        handleSelectNote: vi.fn(),
        resetModesToPreview: vi.fn(),
      };
      Object.defineProperty(element, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === ".task-pane__notes-view") return mockNotesView;
            if (sel === ".task-pane__scratch-view") return mockScratchView;
            return null;
          }),
        },
      });

      await element.navigateToNote(99);
      expect(element.activeTab).toBe("notes");
      expect(mockNotesView.handleSelectNote).toHaveBeenCalledWith(99);
      expect(mockScratchView.handleSelectNote).not.toHaveBeenCalled();
    });

    it("6-3. navigateToScratch(scratchId) 実行時に activeTab が scratch に切り替わり、wa-tab-group.show('scratch') および .task-pane__scratch-view の該当Scratchが選択されること", async () => {
      element.activeTab = "summary";
      const showSpy = vi.fn();
      const mockNotesView = {
        handleSelectNote: vi.fn(),
      };
      const mockScratchView = {
        handleSelectNote: vi.fn(),
      };
      Object.defineProperty(element, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "wa-tab-group") return { show: showSpy };
            if (sel === ".task-pane__notes-view") return mockNotesView;
            if (sel === ".task-pane__scratch-view") return mockScratchView;
            return null;
          }),
        },
      });

      await (
        element as unknown as {
          navigateToScratch: (id: number) => Promise<void>;
        }
      ).navigateToScratch(77);

      expect(element.activeTab).toBe("scratch");
      expect(showSpy).toHaveBeenCalledWith("scratch");
      expect(mockScratchView.handleSelectNote).toHaveBeenCalledWith(77);
      expect(mockNotesView.handleSelectNote).not.toHaveBeenCalled();
    });
  });

  describe("7. 一覧モード時の「一覧に戻る」ボタンと削除時復帰", () => {
    it("7-1. layoutUIController.state.viewMode が 'list' のとき、ヘッダー左側に「一覧に戻る」ボタン（#task-pane-btn-back-to-list）が表示されること", () => {
      const mockLayoutUI = {
        state: { viewMode: "list" },
        closeListTaskDetail: vi.fn(),
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = mockLayoutUI;

      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('id="task-pane-btn-back-to-list"');
      expect(htmlStr).toContain('name="angle-left-solid-full"');
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-pane-btn-back-to-list"[^>]*trigger="hover"/,
      );
      expect(htmlStr).toContain("一覧に戻る");
    });

    it("7-2. viewMode が 'standard' または layoutUIController 未設定のとき、「一覧に戻る」ボタンが表示されないこと", () => {
      const htmlWithoutCtrl = flattenTemplate(element.render());
      expect(htmlWithoutCtrl).not.toContain('id="task-pane-btn-back-to-list"');

      const mockLayoutUI = {
        state: { viewMode: "standard" },
        closeListTaskDetail: vi.fn(),
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = mockLayoutUI;

      const htmlStandard = flattenTemplate(element.render());
      expect(htmlStandard).not.toContain('id="task-pane-btn-back-to-list"');
    });

    it("7-3. handleBackToList 実行時に layoutUIController.closeListTaskDetail が呼び出されること", () => {
      const closeListTaskDetailMock = vi.fn();
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = {
        state: { viewMode: "list" },
        closeListTaskDetail: closeListTaskDetailMock,
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };

      (
        element as unknown as { handleBackToList: () => void }
      ).handleBackToList();
      expect(closeListTaskDetailMock).toHaveBeenCalledTimes(1);
    });

    it("7-4. viewMode が 'list' の状態でタスク削除を確定した際、deleteTask 後に closeListTaskDetail が呼び出されること", async () => {
      const closeListTaskDetailMock = vi.fn();
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = {
        state: { viewMode: "list" },
        closeListTaskDetail: closeListTaskDetailMock,
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };

      await element.handleConfirmDelete();
      expect(mockTaskController.deleteTask).toHaveBeenCalledTimes(1);
      expect(closeListTaskDetailMock).toHaveBeenCalledTimes(1);
    });
  });

  describe("8. 集中モード時のタスク名表示", () => {
    const scssPath = path.resolve(__dirname, "./task-pane.scss");

    it("8-1. layoutUIController.state.isZenMode が true のとき、.task-pane__title--zen が付与され、タスク名と ID（#101）が表示され、TASK #101 は表示されないこと", () => {
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = {
        state: { viewMode: "standard", isZenMode: true },
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };

      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-pane__title--zen");
      expect(htmlStr).toContain("task-pane__title-name");
      expect(htmlStr).toContain("新機能の基本設計を策定する");
      expect(htmlStr).toContain("task-pane__title-id");
      expect(htmlStr).toContain("#101");
      expect(htmlStr).not.toContain("TASK #101");
    });

    it("8-2. isZenMode が true のとき、Summary 以外のタブ（Issues / Notes / Property / Scratch）を表示していてもヘッダーにタスク名と ID が表示されること", () => {
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = {
        state: { viewMode: "standard", isZenMode: true },
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };

      for (const tab of ["issues", "notes", "property", "scratch"] as const) {
        element.activeTab = tab;
        const htmlStr = flattenTemplate(element.render());
        expect(htmlStr).toContain("task-pane__title--zen");
        expect(htmlStr).toContain("新機能の基本設計を策定する");
        expect(htmlStr).toContain("#101");
      }
    });

    it("8-3. isZenMode が false または layoutUIController 未設定のとき、従来どおり TASK #101 が表示され、task-pane__title--zen および専用ツールチップはレンダリングされないこと", () => {
      const htmlWithoutCtrl = flattenTemplate(element.render());
      expect(htmlWithoutCtrl).toContain("TASK #101");
      expect(htmlWithoutCtrl).not.toContain("task-pane__title--zen");
      expect(htmlWithoutCtrl).not.toContain('id="task-pane-title-zen"');

      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = {
        state: { viewMode: "standard", isZenMode: false },
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };

      const htmlNormal = flattenTemplate(element.render());
      expect(htmlNormal).toContain("TASK #101");
      expect(htmlNormal).not.toContain("task-pane__title--zen");
      expect(htmlNormal).not.toContain('id="task-pane-title-zen"');
    });

    it("8-4. isZenMode が true のとき、タイトル要素（#task-pane-title-zen）に紐づく trigger='hover' の wa-tooltip にタスク名全文が表示されること", () => {
      const longTaskName =
        "非常に長いタスク名を設定した場合でもヘッダーレイアウトが崩れずに省略表示されることの確認";
      mockTaskController.state = { ...baseTask, name: longTaskName };
      (
        element as unknown as { layoutUIController: unknown }
      ).layoutUIController = {
        state: { viewMode: "standard", isZenMode: true },
        subscribe: vi.fn().mockReturnValue(vi.fn()),
      };

      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain('id="task-pane-title-zen"');
      expect(htmlStr).toMatch(
        new RegExp(
          `<wa-tooltip[^>]*for="task-pane-title-zen"[^>]*trigger="hover"[^>]*>[\\s\\S]*?${longTaskName}[\\s\\S]*?</wa-tooltip>`,
        ),
      );
    });

    it("8-5. task-pane.scss において .task-pane__title--zen、.task-pane__title-name、.task-pane__title-id の崩れ防止スタイルが定義されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-pane__title--zen\s*\{[^}]*min-width:\s*0;/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__title--zen\s*\{[^}]*max-width:/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__title--zen\s*\{[^}]*text-transform:\s*none;/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__title-name\s*\{[^}]*text-overflow:\s*ellipsis;/,
      );
      expect(compiledCss).toMatch(
        /\.task-pane__title-id\s*\{[^}]*flex-shrink:\s*0;/,
      );
    });
  });
});
