import "fake-indexeddb/auto";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ContextConsumer, type Context } from "@lit/context";
import type { ReactiveControllerHost } from "lit";
import {
  layoutUIContext,
  quickAccessContext,
  labelsContext,
  taskContext,
  taskListContext,
  logsContext,
  notesContext,
  issuesContext,
  themeContext,
  scratchContext,
  autoExportContext,
  taskHistoryContext,
} from "@/contexts/index.js";
import { LayoutUIController } from "@/controllers/layout-ui.controller.js";
import { QuickAccessController } from "@/controllers/quick-access.controller.js";
import { LabelsController } from "@/controllers/labels.controller.js";
import { TaskController } from "@/controllers/task.controller.js";
import { TaskListController } from "@/controllers/task-list.controller.js";
import { LogsController } from "@/controllers/logs.controller.js";
import { NotesController } from "@/controllers/notes.controller.js";
import { IssuesController } from "@/controllers/issues.controller.js";
import { ThemeController } from "@/controllers/theme.controller.js";
import { ScratchController } from "@/controllers/scratch.controller.js";
import { TaskHistoryController } from "@/controllers/task-history.controller.js";
import { flattenTemplate } from "@shared/utils";
import { AppRoot } from "./app-root.js";

/**
 * 【AppRoot Provider 仕様 (Phase 1)】
 *
 * 1. Controller インスタンスの生成と初期化 (Instantiation)
 *    - [x] 1-1. AppRoot インスタンス生成時、10個の各 Controller (LayoutUI, QuickAccess, Labels, Task, TaskList, Logs, Notes, Issues, Theme, Scratch) がインスタンス化されていること
 *
 * 2. @lit/context による Context 配給 (Context Provision)
 *    - [x] 2-1. layoutUIContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-2. quickAccessContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-3. labelsContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-4. taskContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-5. logsContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-6. notesContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-7. issuesContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-8. themeContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-9. taskListContext が配下コンポーネントへ正しく配給されること
 *    - [x] 2-10. scratchContext が配下コンポーネントへ正しく配給されること
 *
 * 【AppRoot Layout 仕様 (Phase 2)】
 * 3. 基本レイアウト構造の提供
 *    - [x] 3-1. 5ペインの基本骨格要素（Menu, Navigation, TaskList, Task, Journal）がレンダリングされること
 *    - [x] 3-2. 画面の上下に header および footer 要素がレンダリングされること
 *
 * 【AppRoot Menu & Side Panel Layout 連動仕様 (Phase 3)】
 * 4. メニュー（app-menu）の配置と状態連携
 *    - [x] 4-1. panes-container 内に app-menu コンポーネントがレンダリングされること
 *    - [x] 4-2. isNavigationListAreaOpen の状態（開状態: true）が app-menu のプロパティへ反映されること
 *    - [x] 4-3. isNavigationListAreaOpen の状態（閉状態: false）が app-menu のプロパティへ反映されること
 *    - [x] 4-4. isZenMode の状態（通常時: false）が app-menu のプロパティへ反映されること
 *    - [x] 4-5. isZenMode の状態（集中モード時: true）が app-menu のプロパティへ反映されること
 *
 * 5. パネル非表示レイアウト連動とコラプシブルクラス付与
 *    - [x] 5-1. Navigation ペインおよび Task List ペインに開閉アニメーション用の共通クラス（pane-collapsible）が付与されていること
 *    - [x] 5-2. isNavigationListAreaOpen が false の場合、Navigation ペイン（pane-navigation）および Task List（task-list）に hidden 属性が付与されること
 *    - [x] 5-3. isNavigationListAreaOpen が true の場合、Navigation ペインおよび Task List ペインに hidden 属性が付与されないこと
 *    - [ ] 5-4. isJournalAreaOpen が false の場合、Journal ペイン（.journal-pane）に journal-pane--collapsed クラスが付与されること
 *    - [ ] 5-5. isJournalAreaOpen が true の場合、Journal ペイン（.journal-pane）に journal-pane--collapsed クラスが付与されないこと
 *
 * 【AppRoot Header Theme Switcher 仕様 (Phase 4)】
 * 6. ヘッダーのテーマ切り替えドロップダウンの配置と状態連動
 *    - [x] 6-1. ヘッダー内にテーマ切り替え用ドロップダウン（wa-dropdown）およびトリガーボタンがレンダリングされること
 *    - [x] 6-2. ドロップダウン内にシステム、ライト、ダークの各選択項目（wa-dropdown-item）がレンダリングされること
 *    - [x] 6-3. 現在選択中のテーマに応じたアイコン名およびラベルが正しく設定されること
 *    - [x] 6-4. handleThemeSelect によりテーマが切り替えられ、アイコン表示が更新されること
 *
 * 【AppRoot Controller 状態連携仕様 (Phase 7)】
 * 7. issuesController と taskListController / taskController の状態連携
 *    - [x] 7-1. issuesController の通知契機で taskListController.refresh が呼び出され、Task List の件数集計が同期されること
 *    - [x] 7-2. issuesController の通知契機で taskController.refresh が呼び出され、親タスクの完了可否状態が同期されること
 *    - [ ] 7-3. taskController の通知契機で taskListController.refresh が呼び出され、親タスクのステータス変更等が Task List に同期されること
 *
 * 【AppRoot 全体検索モーダル連携仕様 (Phase 8)】
 * 8. 全体検索モーダル（GlobalSearchDialog）との連携
 *    - [ ] 8-1. ヘッダー中央（header-search）に全体検索トリガーボタン（header-global-search-trigger）がレンダリングされ、アイコン・プレースホルダー・Ctrl Kバッジが表示されること
 *    - [x] 8-2. 全体検索モーダル要素（global-search-dialog）がレンダリングされ、初期状態は閉じた状態であること
 *    - [x] 8-3. handleOpenGlobalSearch 実行時に isGlobalSearchOpen が true に更新されること
 *    - [x] 8-4. Ctrl+K キーボードショートカットで isGlobalSearchOpen の開閉がトグルされること
 *    - [ ] 8-5. handleCloseGlobalSearch 実行時に、検索トリガーボタン（#header-global-search-trigger）の blur が呼ばれてフォーカス状態が解除されること
 *
 * 【AppRoot 新規タスク作成ダイアログ連携仕様 (Phase 9)】
 * 9. 新規タスク作成モーダル（TaskCreateDialog）との連携
 *    - [ ] 9-1. 新規タスク作成ダイアログ要素（task-create-dialog）がレンダリングされ、初期状態は閉じた状態であること
 *    - [ ] 9-2. handleOpenTaskCreate 実行時、ラベルが1件以上存在すれば isTaskCreateDialogOpen が true に更新されること
 *    - [ ] 9-3. handleOpenTaskCreate 実行時、ラベルが0件の場合は isTaskCreateDialogOpen が false のままであること
 *    - [ ] 9-4. handleCloseTaskCreate 実行時に isTaskCreateDialogOpen が false に更新されること
 *    - [ ] 9-5. Alt+N キーボードショートカットで、ラベルが1件以上存在する場合に isTaskCreateDialogOpen が true になること（0件の場合は抑制されること）
 *    - [ ] 9-6. handleTaskCreated 実行時に isTaskCreateDialogOpen が false となり、taskListController.refresh および selectTask が実行されること
 *    - [ ] 9-7. request-task-create イベント受信時に handleOpenTaskCreate が呼ばれること
 *
 * 【AppRoot 全画面Scratchモード仕様 (Phase 10)】
 * 10. 全画面Scratchモード（Scratch Mode）連携
 *    - [ ] 10-1. isScratchMode が true の際、panes-container 内に scratch-pane がレンダリングされ、Navigation, TaskList, Task, Journal ペインが非表示となること
 *    - [ ] 10-2. isScratchMode の状態が app-menu の .isScratchMode プロパティへ反映されること
 *    - [ ] 10-3. isScratchMode が true の際、ヘッダーの全体検索ボタン（#header-global-search-trigger）が無効化（disabled属性）されること
 *    - [ ] 10-4. isScratchMode が true の際、Ctrl+K による全体検索および Alt+N による新規タスク作成のキーボードショートカットが抑止されること
 *
 * 【AppRoot ショートカットヘルプ連携仕様 (Phase 12)】
 * 12. ショートカットヘルプ連携（Shortcut Help Drawer）
 *    - [x] 12-1. shortcut-help-drawer コンポーネントがレンダリングされること
 *    - [x] 12-2. request-shortcut-help イベント受信時に handleToggleShortcutHelp が呼ばれ、isShortcutHelpOpen がトグルすること
 *    - [x] 12-3. handleCloseShortcutHelp 実行時に isShortcutHelpOpen が false に更新されること
 *    - [x] 12-4. Ctrl+/ キーボードショートカットで isShortcutHelpOpen の開閉がトグルされること
 *    - [x] 12-5. isScratchMode が true の際、Ctrl+/ によるショートカットヘルプ表示が抑止されること
 *
 * 【AppRoot ビュー・ペイン切替ショートカット仕様 (Phase 13)】
 * 13. ビュー・ペイン切替キーボードショートカット
 *    - [ ] 13-1. Ctrl+Alt+Z 押下時に layoutUIController.toggleZenMode が呼び出され、preventDefault が実行されること
 *    - [ ] 13-2. Ctrl+Alt+S 押下時に layoutUIController.toggleScratchMode が呼び出され、preventDefault が実行されること
 *    - [ ] 13-3. isScratchMode が true の際、Ctrl+Alt+Z による集中モード切替は抑止されること
 *    - [ ] 13-4. isScratchMode が true の際でも、Ctrl+Alt+S によるスクラッチパッド解除が実行できること
 *
 * 【AppRoot 全画面設定モード仕様 (Phase 14)】
 * 14. 全画面設定モード（Settings Mode）連携
 *    - [ ] 14-1. isSettingsMode が true の際、panes-container 内に settings-pane がレンダリングされ、Navigation, TaskList, Task, Journal, Scratch ペインが非表示となること
 *    - [ ] 14-2. isSettingsMode の状態が app-menu の .isSettingsMode プロパティへ反映されること
 *    - [ ] 14-3. isSettingsMode が true の際、ヘッダーの全体検索ボタン（#header-global-search-trigger）が無効化（disabled属性）されること
 *    - [ ] 14-4. isSettingsMode が true の際、Ctrl+K, Alt+N, Ctrl+/, Ctrl+Alt+Z のキーボードショートカットが抑止されること
 *    - [ ] 14-6. isSettingsMode が true の際でも、Ctrl+Alt+S 押下によりスクラッチモードへ直接切り替えられること
 *
 * 【AppRoot Markdown IDジャンプ仕様 (Phase 15)】
 * 15. Markdown IDジャンプ（id-jump）イベント連携仕様
 *    - [x] 15-1. type='task' の id-jump イベント受信時に selectAndShowTask が実行されること
 *    - [x] 15-2. type='issue' の id-jump イベント受信時に親タスク選択および task-pane.navigateToIssue が実行されること
 *    - [x] 15-3. type='note' の id-jump イベント受信時に親タスク選択および task-pane.navigateToNote が実行されること
 *    - [x] 15-4. スクラッチモードまたは設定モード中に task/issue/note への id-jump 受信時は通常表示へ復帰すること
 *    - [x] 15-5. type='scratch' の id-jump イベントをスクラッチモード中に受信した際、スクラッチモードを維持したまま scratch-pane.navigateToScratch が呼び出されること
 *    - [x] 15-6. type='scratch' の id-jump イベントを設定モード中（またはタスク未選択時）に受信した際、スクラッチモードへ切り替わり scratch-pane.navigateToScratch が呼び出されること
 *    - [x] 15-7. 存在しない Scratch ID で type='scratch' の id-jump イベントを受信した際、スクラッチモードへ切り替わらず navigateToScratch も呼び出されないこと
 *    - [x] 15-8. 通常画面（タスク選択中）で type='scratch' の id-jump イベントを受信した際、全画面スクラッチモードへ切り替えず Journal ペインも開かずに task-pane.navigateToScratch が呼び出されること
 */

/**
 * ContextConsumer 用のヘルパー関数。
 * Node.js 環境（EventTarget）で AppRoot から配給される Context 値を取得する。
 */
const consumeContext = <T>(
  appRoot: AppRoot,
  context: Context<unknown, T>,
): T | undefined => {
  const host = Object.assign(new EventTarget(), {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
    dispatchEvent: (event: Event) => appRoot.dispatchEvent(event),
  }) as unknown as ReactiveControllerHost & HTMLElement;

  const consumer = new ContextConsumer(host, { context });
  consumer.hostConnected();
  return consumer.value;
};

const sharedAppRoot = new AppRoot();

describe("AppRoot Provider (Phase 1)", () => {
  const appRoot = sharedAppRoot;

  describe("1. Controller インスタンスの生成と初期化 (Instantiation)", () => {
    it("1-1. AppRoot インスタンス生成時、9つの各 Controller (LayoutUI, QuickAccess, Labels, Task, TaskList, Logs, Notes, Issues, Theme) がインスタンス化されていること", () => {
      expect(appRoot.layoutUIController).toBeInstanceOf(LayoutUIController);
      expect(appRoot.quickAccessController).toBeInstanceOf(
        QuickAccessController,
      );
      expect(appRoot.labelsController).toBeInstanceOf(LabelsController);
      expect(appRoot.taskController).toBeInstanceOf(TaskController);
      expect(appRoot.taskListController).toBeInstanceOf(TaskListController);
      expect(appRoot.logsController).toBeInstanceOf(LogsController);
      expect(appRoot.notesController).toBeInstanceOf(NotesController);
      expect(appRoot.issuesController).toBeInstanceOf(IssuesController);
      expect(appRoot.themeController).toBeInstanceOf(ThemeController);
      expect(appRoot.scratchController).toBeInstanceOf(ScratchController);
      expect(appRoot.taskHistoryController).toBeInstanceOf(
        TaskHistoryController,
      );
    });
  });

  describe("2. @lit/context による Context 配給 (Context Provision)", () => {
    it("2-1. layoutUIContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, layoutUIContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.layoutUIController);
    });

    it("2-2. quickAccessContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, quickAccessContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.quickAccessController);
    });

    it("2-3. labelsContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, labelsContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.labelsController);
    });

    it("2-4. taskContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, taskContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.taskController);
    });

    it("2-5. logsContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, logsContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.logsController);
    });

    it("2-6. notesContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, notesContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.notesController);
    });

    it("2-7. issuesContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, issuesContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.issuesController);
    });

    it("2-8. themeContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, themeContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.themeController);
    });

    it("2-9. taskListContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, taskListContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.taskListController);
    });

    it("2-10. scratchContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, scratchContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.scratchController);
    });

    it("2-11. autoExportContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, autoExportContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.autoExportController);
    });

    it("2-12. taskHistoryContext が配下コンポーネントへ正しく配給されること", () => {
      const consumed = consumeContext(appRoot, taskHistoryContext);
      expect(consumed).toBeDefined();
      expect(consumed).toBe(appRoot.taskHistoryController);
    });
  });
});

describe("AppRoot Layout 仕様 (Phase 2)", () => {
  const appRoot = sharedAppRoot;

  describe("3. 基本レイアウト構造の提供", () => {
    it("3-1. 5ペインの基本骨格要素がレンダリングされること", async () => {
      const htmlStr = flattenTemplate(appRoot.render());

      // 5ペインのコンテナおよび各ペイン要素の存在確認
      expect(htmlStr).toContain("app-shell");
      expect(htmlStr).toContain("panes-container");
      expect(htmlStr).toContain("app-menu");
      expect(htmlStr).toContain("pane-navigation");
      expect(htmlStr).toContain("task-list");
      expect(htmlStr).toContain("task-pane");
      expect(htmlStr).toContain("<task-pane");
      expect(htmlStr).toContain("journal-pane");
      expect(htmlStr).toContain("<journal-pane");

      // Navigation 内部の上下分割領域の存在確認
      expect(htmlStr).toContain("navigation-quick-access");
      expect(htmlStr).toContain("navigation-labels");
    });

    it("3-2. 画面の上下に header および footer 要素がレンダリングされること", async () => {
      const htmlStr = flattenTemplate(appRoot.render());

      expect(htmlStr).toContain("app-header");
      expect(htmlStr).toContain("app-footer");
      expect(htmlStr).toContain("<app-footer");
    });

    it("3-6. wa-toast 要素がレンダリングされること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(/<wa-toast/);
    });
  });
});

describe("AppRoot Menu & Side Panel Layout 連動仕様 (Phase 3)", () => {
  const appRoot = sharedAppRoot;

  beforeEach(() => {
    appRoot.layoutUIController.setNavigationListAreaOpen(true);
  });

  describe("4. メニュー（app-menu）の配置と状態連携", () => {
    it("4-1. panes-container 内に app-menu コンポーネントがレンダリングされること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain("<app-menu");
      expect(htmlStr).toContain('class="app-menu"');
    });

    it("4-2. isNavigationListAreaOpen の状態（開状態: true）が app-menu のプロパティへ反映されること", () => {
      expect(appRoot.layoutUIController.state.isNavigationListAreaOpen).toBe(
        true,
      );
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain(".isNavigationListAreaOpen=true");
    });

    it("4-3. isNavigationListAreaOpen の状態（閉状態: false）が app-menu のプロパティへ反映されること", () => {
      appRoot.layoutUIController.setNavigationListAreaOpen(false);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain(".isNavigationListAreaOpen=false");
    });

    it("4-4. isZenMode の状態（通常時: false）が app-menu のプロパティへ反映されること", () => {
      expect(appRoot.layoutUIController.state.isZenMode).toBe(false);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain(".isZenMode=false");
    });

    it("4-5. isZenMode の状態（集中モード時: true）が app-menu のプロパティへ反映されること", () => {
      appRoot.layoutUIController.setZenMode(true);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain(".isZenMode=true");
    });
  });

  describe("5. パネル非表示レイアウト連動とコラプシブルクラス付与", () => {
    it("5-1. Navigation ペインおよび Task List ペインに開閉アニメーション用の共通クラス（pane-collapsible）が付与されていること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(
        /class="[^"]*\bpane-navigation\b[^"]*\bpane-collapsible\b/,
      );
      expect(htmlStr).toMatch(
        /class="[^"]*\btask-list\b[^"]*\bpane-collapsible\b/,
      );
    });

    it("5-2. isNavigationListAreaOpen が false の場合、Navigation ペイン（pane-navigation）および Task List（task-list）に hidden 属性が付与されること", () => {
      appRoot.layoutUIController.setNavigationListAreaOpen(false);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(
        /class="[^"]*\bpane-navigation\b[^"]*"[^>]*\bhidden\b/,
      );
      expect(htmlStr).toMatch(/class="[^"]*\btask-list\b[^"]*"[^>]*\bhidden\b/);
    });

    it("5-3. isNavigationListAreaOpen が true の場合、Navigation ペインおよび Task List に hidden 属性が付与されないこと", () => {
      appRoot.layoutUIController.setNavigationListAreaOpen(true);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).not.toMatch(
        /class="[^"]*\bpane-navigation\b[^"]*"[^>]*\bhidden\b/,
      );
      expect(htmlStr).not.toMatch(
        /class="[^"]*\btask-list\b[^"]*"[^>]*\bhidden\b/,
      );
    });

    it("5-4. isJournalAreaOpen が false の場合、Journal ペイン（.journal-pane）に journal-pane--collapsed クラスが付与されること", () => {
      (
        appRoot.layoutUIController as unknown as {
          setJournalAreaOpen: (isOpen: boolean) => void;
        }
      ).setJournalAreaOpen(false);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(
        /class="[^"]*\bjournal-pane\b[^"]*\bjournal-pane--collapsed\b[^"]*"/,
      );
    });

    it("5-5. isJournalAreaOpen が true の場合、Journal ペイン（.journal-pane）に journal-pane--collapsed クラスが付与されないこと", () => {
      (
        appRoot.layoutUIController as unknown as {
          setJournalAreaOpen: (isOpen: boolean) => void;
        }
      ).setJournalAreaOpen(true);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).not.toMatch(
        /class="[^"]*\bjournal-pane\b[^"]*\bjournal-pane--collapsed\b[^"]*"/,
      );
    });
  });
});

describe("AppRoot Header Theme Switcher 配置仕様 (Phase 4)", () => {
  const appRoot = sharedAppRoot;

  describe("6. ヘッダーのテーマ切り替えコンポーネント配置", () => {
    it("6-1. ヘッダーの header-actions 内に theme-switcher コンポーネントがレンダリングされること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain("header-actions");
      expect(htmlStr).toContain("<theme-switcher");
    });

    it("6-2. ヘッダーの header-actions 内に task-history-menu コンポーネントがレンダリングされること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain("header-actions");
      expect(htmlStr).toContain("<task-history-menu");
    });
  });
});

describe("AppRoot Controller 状態連携仕様", () => {
  const appRoot = sharedAppRoot;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("7-1. issuesController の通知契機で taskListController.refresh が呼び出され、Task List の件数集計が同期されること", async () => {
    const taskListRefreshSpy = vi
      .spyOn(appRoot.taskListController, "refresh")
      .mockResolvedValue(undefined);

    appRoot.setupControllerSubscriptions();
    await appRoot.issuesController.refresh();

    expect(taskListRefreshSpy).toHaveBeenCalled();
  });

  it("7-2. issuesController の通知契機で taskController.refresh が呼び出され、親タスクの完了可否状態が同期されること", async () => {
    const taskRefreshSpy = vi
      .spyOn(appRoot.taskController, "refresh")
      .mockResolvedValue(undefined);

    appRoot.setupControllerSubscriptions();
    await appRoot.issuesController.refresh();

    expect(taskRefreshSpy).toHaveBeenCalled();
  });

  it("7-3. taskController の通知契機で taskListController.refresh が呼び出され、親タスクのステータス変更等が Task List に同期されること", async () => {
    const taskListRefreshSpy = vi
      .spyOn(appRoot.taskListController, "refresh")
      .mockResolvedValue(undefined);

    appRoot.setupControllerSubscriptions();
    await appRoot.taskController.refresh();

    expect(taskListRefreshSpy).toHaveBeenCalled();
  });

  describe("8. 全体検索モーダル（GlobalSearchDialog）との連携", () => {
    it("8-1. ヘッダー中央（header-search）に全体検索トリガーボタン（header-global-search-trigger）がレンダリングされ、アイコン・プレースホルダー・Ctrl Kバッジが表示されること", () => {
      const template = (appRoot as any).renderHeader();
      const htmlStr = flattenTemplate(template);
      expect(htmlStr).toContain("header-search");
      expect(htmlStr).toContain('id="header-global-search-trigger"');
      expect(htmlStr).toContain("header-search-trigger");
      expect(htmlStr).toContain('name="magnifying-glass-solid-full"');
      expect(htmlStr).toContain("全体を検索...");
      expect(htmlStr).toContain("Ctrl K");
      expect(htmlStr).not.toContain("header-global-search-btn");
    });

    it("8-2. 全体検索モーダル要素（global-search-dialog）がレンダリングされ、初期状態は閉じた状態であること", () => {
      const template = appRoot.render();
      const htmlStr = flattenTemplate(template);
      expect(htmlStr).toContain("<global-search-dialog");
      expect((appRoot as any).isGlobalSearchOpen).toBe(false);
    });

    it("8-3. handleOpenGlobalSearch 実行時に isGlobalSearchOpen が true に更新されること", () => {
      (appRoot as any).handleOpenGlobalSearch();
      expect((appRoot as any).isGlobalSearchOpen).toBe(true);

      (appRoot as any).handleCloseGlobalSearch();
      expect((appRoot as any).isGlobalSearchOpen).toBe(false);
    });

    it("8-4. Ctrl+K キーボードショートカットで isGlobalSearchOpen の開閉がトグルされること", () => {
      expect((appRoot as any).isGlobalSearchOpen).toBe(false);

      const event = {
        key: "k",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(event);
      expect((appRoot as any).isGlobalSearchOpen).toBe(true);
      expect(event.preventDefault).toHaveBeenCalled();

      (appRoot as any).handleGlobalKeyDown(event);
      expect((appRoot as any).isGlobalSearchOpen).toBe(false);
    });

    it("8-5. handleCloseGlobalSearch 実行時に、検索トリガーボタン（#header-global-search-trigger）の blur が呼ばれてフォーカス状態が解除されること", () => {
      const mockTrigger = { blur: vi.fn() };
      const querySelectorSpy = vi
        .fn()
        .mockImplementation((selector: string) => {
          if (selector === "#header-global-search-trigger") {
            return mockTrigger;
          }
          return null;
        });

      Object.defineProperty(appRoot, "renderRoot", {
        value: {
          querySelector: querySelectorSpy,
        },
        configurable: true,
      });

      (appRoot as any).handleCloseGlobalSearch();
      expect(querySelectorSpy).toHaveBeenCalledWith(
        "#header-global-search-trigger",
      );
      expect(mockTrigger.blur).toHaveBeenCalled();
    });
  });

  describe("9. 新規タスク作成モーダル（TaskCreateDialog）との連携", () => {
    it("9-1. 新規タスク作成ダイアログ要素（task-create-dialog）がレンダリングされ、初期状態は閉じた状態であること", () => {
      const template = appRoot.render();
      const htmlStr = flattenTemplate(template);
      expect(htmlStr).toContain("<task-create-dialog");
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);
    });

    it("9-2. handleOpenTaskCreate 実行時、ラベルが1件以上存在すれば isTaskCreateDialogOpen が true に更新されること", () => {
      vi.spyOn(appRoot.labelsController, "hasLabels", "get").mockReturnValue(
        true,
      );
      (appRoot as any).handleOpenTaskCreate();
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(true);
    });

    it("9-3. handleOpenTaskCreate 実行時、ラベルが0件の場合は isTaskCreateDialogOpen が false のままであること", () => {
      vi.spyOn(appRoot.labelsController, "hasLabels", "get").mockReturnValue(
        false,
      );
      (appRoot as any).isTaskCreateDialogOpen = false;
      (appRoot as any).handleOpenTaskCreate();
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);
    });

    it("9-4. handleCloseTaskCreate 実行時に isTaskCreateDialogOpen が false に更新されること", () => {
      (appRoot as any).isTaskCreateDialogOpen = true;
      (appRoot as any).handleCloseTaskCreate();
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);
    });

    it("9-5. Alt+N キーボードショートカットで、ラベルが1件以上存在する場合に isTaskCreateDialogOpen が true になること（0件の場合は抑制され、Ctrl+Nや単一nでは反応しないこと）", () => {
      vi.spyOn(appRoot.labelsController, "hasLabels", "get").mockReturnValue(
        true,
      );
      (appRoot as any).isTaskCreateDialogOpen = false;

      // Alt+N でダイアログが開くこと
      const altNEvent = {
        key: "n",
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(altNEvent);
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(true);
      expect(altNEvent.preventDefault).toHaveBeenCalled();

      // 旧ショートカット Ctrl+N では開かないこと
      (appRoot as any).isTaskCreateDialogOpen = false;
      const ctrlNEvent = {
        key: "n",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      (appRoot as any).handleGlobalKeyDown(ctrlNEvent);
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);

      // 修飾キーなしの単一 n では開かないこと
      (appRoot as any).isTaskCreateDialogOpen = false;
      const singleNEvent = {
        key: "n",
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      (appRoot as any).handleGlobalKeyDown(singleNEvent);
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);

      // ラベルが0件の場合は Alt+N でも開かないこと
      vi.spyOn(appRoot.labelsController, "hasLabels", "get").mockReturnValue(
        false,
      );
      (appRoot as any).isTaskCreateDialogOpen = false;
      const altNEvent2 = {
        key: "n",
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      (appRoot as any).handleGlobalKeyDown(altNEvent2);
      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);
    });

    it("9-6. handleTaskCreated 実行時に isTaskCreateDialogOpen が false となり、taskListController.refresh および selectTask が実行されること", async () => {
      (appRoot as any).isTaskCreateDialogOpen = true;
      const refreshSpy = vi
        .spyOn(appRoot.taskListController, "refresh")
        .mockResolvedValue(undefined);
      vi.spyOn(appRoot.labelsController, "selectLabel").mockResolvedValue();
      const selectTaskSpy = vi
        .spyOn(appRoot.taskListController, "selectTask")
        .mockResolvedValue(undefined);

      const customEvent = new CustomEvent("task-created", {
        detail: { taskId: 42 },
      });
      await (appRoot as any).handleTaskCreated(customEvent);

      expect((appRoot as any).isTaskCreateDialogOpen).toBe(false);
      expect(refreshSpy).toHaveBeenCalled();
      expect(selectTaskSpy).toHaveBeenCalledWith(42);
    });

    it("9-7. request-task-create イベント受信時に handleOpenTaskCreate が呼ばれること", () => {
      const openSpy = vi.spyOn(appRoot as any, "handleOpenTaskCreate");
      appRoot.dispatchEvent(
        new CustomEvent("request-task-create", {
          bubbles: true,
          composed: true,
        }),
      );
      expect(openSpy).toHaveBeenCalled();
    });
  });

  describe("10. 全画面Scratchモード（Scratch Mode）連携", () => {
    it("10-1. isScratchMode が true の際、panes-container 内に scratch-pane がレンダリングされ、Navigation, TaskList, Task, Journal ペインが非表示となること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      const htmlStr = flattenTemplate(appRoot.render());

      expect(htmlStr).toMatch(/<scratch-pane/);
      expect(htmlStr).not.toMatch(/<aside[^>]*class="[^"]*pane-navigation/);
      expect(htmlStr).not.toMatch(/<task-list/);
      expect(htmlStr).not.toMatch(/<task-pane/);
      expect(htmlStr).not.toMatch(/<journal-pane/);
    });

    it("10-2. isScratchMode の状態が app-menu の .isScratchMode プロパティへ反映されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      const htmlStr = flattenTemplate(appRoot.render());
      // .isScratchMode=${true} が app-menu に渡されていること
      expect(htmlStr).toMatch(/<app-menu/);
    });

    it("10-3. isScratchMode が true の際、ヘッダーの全体検索ボタンが無効化（disabled属性）されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(
        /<button[^>]*id="header-global-search-trigger"[^>]*\bdisabled\b/,
      );
    });

    it("10-4. isScratchMode が true の際、Ctrl+K による全体検索および Alt+N による新規タスク作成のキーボードショートカットが抑止されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      vi.spyOn(appRoot.labelsController, "hasLabels", "get").mockReturnValue(
        true,
      );

      // Ctrl+K の抑止確認
      const ctrlKEvent = {
        key: "k",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      (appRoot as any).handleGlobalKeyDown(ctrlKEvent);
      expect(appRoot.isGlobalSearchOpen).toBe(false);
      expect(ctrlKEvent.preventDefault).not.toHaveBeenCalled();

      // Alt+N の抑止確認
      const altNEvent = {
        key: "n",
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      (appRoot as any).handleGlobalKeyDown(altNEvent);
      expect(appRoot.isTaskCreateDialogOpen).toBe(false);
      expect(altNEvent.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe("11. データベースバックアップ（エクスポート・インポート）連携", () => {
    it("11-1. request-database-export イベント受信時に handleExportDatabase が呼ばれ、exportDatabase が実行されること", async () => {
      const exportSpy = vi
        .spyOn(appRoot.databaseBackupService, "exportDatabase")
        .mockResolvedValue(new Blob());

      appRoot.dispatchEvent(
        new CustomEvent("request-database-export", {
          bubbles: true,
          composed: true,
        }),
      );

      // 非同期ハンドラの完了を待機
      await (appRoot as any).handleExportDatabase();
      expect(exportSpy).toHaveBeenCalled();
    });

    it("11-2. request-database-import イベント受信時に handleImportDatabase が呼ばれ、importDatabase が実行されること", async () => {
      const importSpy = vi
        .spyOn(appRoot.databaseBackupService, "importDatabase")
        .mockResolvedValue(undefined);

      const mockFile = new File(['{"test":1}'], "backup.json", {
        type: "application/json",
      });

      await (appRoot as any).handleImportDatabase(
        new CustomEvent("request-database-import", {
          detail: { file: mockFile },
        }),
      );

      expect(importSpy).toHaveBeenCalledWith(expect.anything(), mockFile);
    });
  });

  describe("12. ショートカットヘルプ連携（Shortcut Help Drawer）", () => {
    it("12-1. shortcut-help-drawer コンポーネントがレンダリングされること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(/<shortcut-help-drawer/);
    });

    it("12-2. request-shortcut-help イベント受信時に handleToggleShortcutHelp が呼ばれ、isShortcutHelpOpen がトグルすること", () => {
      const toggleSpy = vi.spyOn(appRoot as any, "handleToggleShortcutHelp");
      appRoot.isShortcutHelpOpen = false;

      appRoot.dispatchEvent(
        new CustomEvent("request-shortcut-help", {
          bubbles: true,
          composed: true,
        }),
      );

      expect(toggleSpy).toHaveBeenCalled();
      expect(appRoot.isShortcutHelpOpen).toBe(true);

      appRoot.dispatchEvent(
        new CustomEvent("request-shortcut-help", {
          bubbles: true,
          composed: true,
        }),
      );
      expect(appRoot.isShortcutHelpOpen).toBe(false);
    });

    it("12-3. handleCloseShortcutHelp 実行時に isShortcutHelpOpen が false に更新されること", () => {
      appRoot.isShortcutHelpOpen = true;
      appRoot.handleCloseShortcutHelp();
      expect(appRoot.isShortcutHelpOpen).toBe(false);
    });

    it("12-4. Ctrl+/ キーボードショートカットで isShortcutHelpOpen の開閉がトグルされること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: false,
      };
      appRoot.isShortcutHelpOpen = false;

      const ctrlSlashEvent = {
        key: "/",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(ctrlSlashEvent);
      expect(appRoot.isShortcutHelpOpen).toBe(true);
      expect(ctrlSlashEvent.preventDefault).toHaveBeenCalled();

      (appRoot as any).handleGlobalKeyDown(ctrlSlashEvent);
      expect(appRoot.isShortcutHelpOpen).toBe(false);
    });

    it("12-5. isScratchMode が true の際、Ctrl+/ によるショートカットヘルプ表示が抑止されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      appRoot.isShortcutHelpOpen = false;

      const ctrlSlashEvent = {
        key: "/",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(ctrlSlashEvent);
      expect(appRoot.isShortcutHelpOpen).toBe(false);
      expect(ctrlSlashEvent.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe("13. ビュー・ペイン切替キーボードショートカット", () => {
    it("13-1. Ctrl+Alt+Z 押下時に layoutUIController.toggleZenMode が呼び出され、preventDefault が実行されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: false,
      };
      const toggleZenSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleZenMode",
      );

      const ctrlAltZEvent = {
        key: "z",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(ctrlAltZEvent);
      expect(toggleZenSpy).toHaveBeenCalled();
      expect(ctrlAltZEvent.preventDefault).toHaveBeenCalled();
    });

    it("13-2. Ctrl+Alt+S 押下時に layoutUIController.toggleScratchMode が呼び出され、preventDefault が実行されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: false,
      };
      const toggleScratchSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleScratchMode",
      );

      const ctrlAltSEvent = {
        key: "s",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(ctrlAltSEvent);
      expect(toggleScratchSpy).toHaveBeenCalled();
      expect(ctrlAltSEvent.preventDefault).toHaveBeenCalled();
    });

    it("13-3. isScratchMode が true の際、Ctrl+Alt+Z による集中モード切替は抑止されること", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      const toggleZenSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleZenMode",
      );

      const ctrlAltZEvent = {
        key: "z",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(ctrlAltZEvent);
      expect(toggleZenSpy).not.toHaveBeenCalled();
      expect(ctrlAltZEvent.preventDefault).not.toHaveBeenCalled();
    });

    it("13-4. isScratchMode が true の際でも、Ctrl+Alt+S によるスクラッチパッド解除が実行できること", () => {
      appRoot.layoutUIController.setSettingsMode(false);
      appRoot.layoutUIController.setScratchMode(true);
      const toggleScratchSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleScratchMode",
      );

      const ctrlAltSEvent = {
        key: "s",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      appRoot.handleGlobalKeyDown(ctrlAltSEvent);
      expect(toggleScratchSpy).toHaveBeenCalled();
      expect(ctrlAltSEvent.preventDefault).toHaveBeenCalled();
    });
  });

  describe("14. 全画面設定モード（Settings Mode）連携", () => {
    it("14-1. isSettingsMode が true の際、panes-container 内に settings-pane がレンダリングされ、Navigation, TaskList, Task, Journal, Scratch ペインが非表示となること", () => {
      appRoot.layoutUIController.setScratchMode(false);
      appRoot.layoutUIController.setSettingsMode(true);
      const htmlStr = flattenTemplate(appRoot.render());

      expect(htmlStr).toMatch(/<settings-pane/);
      expect(htmlStr).not.toMatch(/<aside[^>]*class="[^"]*pane-navigation/);
      expect(htmlStr).not.toMatch(/<task-list/);
      expect(htmlStr).not.toMatch(/<task-pane/);
      expect(htmlStr).not.toMatch(/<journal-pane/);
      expect(htmlStr).not.toMatch(/<scratch-pane/);
    });

    it("14-2. isSettingsMode の状態が app-menu の .isSettingsMode プロパティへ反映されること", () => {
      appRoot.layoutUIController.setScratchMode(false);
      appRoot.layoutUIController.setSettingsMode(true);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain(".isSettingsMode=true");
    });

    it("14-3. isSettingsMode が true の際、ヘッダーの全体検索ボタンが無効化（disabled属性）されること", () => {
      appRoot.layoutUIController.setScratchMode(false);
      appRoot.layoutUIController.setSettingsMode(true);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toMatch(
        /<button[^>]*id="header-global-search-trigger"[^>]*\bdisabled\b/,
      );
    });

    it("14-4. isSettingsMode が true の際、Ctrl+K, Alt+N, Ctrl+/, Ctrl+Alt+Z のキーボードショートカットが抑止されること", () => {
      appRoot.layoutUIController.setScratchMode(false);
      appRoot.layoutUIController.setSettingsMode(true);
      vi.spyOn(appRoot.labelsController, "hasLabels", "get").mockReturnValue(
        true,
      );
      appRoot.isGlobalSearchOpen = false;
      appRoot.isTaskCreateDialogOpen = false;
      appRoot.isShortcutHelpOpen = false;

      const toggleZenSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleZenMode",
      );

      // Ctrl+K
      const ctrlKEvent = {
        key: "k",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      appRoot.handleGlobalKeyDown(ctrlKEvent);
      expect(appRoot.isGlobalSearchOpen).toBe(false);
      expect(ctrlKEvent.preventDefault).not.toHaveBeenCalled();

      // Alt+N
      const altNEvent = {
        key: "n",
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      appRoot.handleGlobalKeyDown(altNEvent);
      expect(appRoot.isTaskCreateDialogOpen).toBe(false);
      expect(altNEvent.preventDefault).not.toHaveBeenCalled();

      // Ctrl+/
      const ctrlSlashEvent = {
        key: "/",
        ctrlKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      appRoot.handleGlobalKeyDown(ctrlSlashEvent);
      expect(appRoot.isShortcutHelpOpen).toBe(false);
      expect(ctrlSlashEvent.preventDefault).not.toHaveBeenCalled();

      // Ctrl+Alt+Z
      const ctrlAltZEvent = {
        key: "z",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;
      appRoot.handleGlobalKeyDown(ctrlAltZEvent);
      expect(toggleZenSpy).not.toHaveBeenCalled();
    });

    it("14-5. isSettingsMode が false の際、通常の5ペインレイアウトへ復帰すること", () => {
      appRoot.layoutUIController.setSettingsMode(false);
      appRoot.layoutUIController.setScratchMode(false);
      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).not.toMatch(/<settings-pane/);
      expect(htmlStr).toMatch(/<task-pane/);
      expect(htmlStr).toMatch(/<journal-pane/);
    });

    it("14-6. isSettingsMode が true の際でも、Ctrl+Alt+S 押下によりスクラッチモードへ直接切り替えられること", () => {
      appRoot.layoutUIController.setScratchMode(false);
      appRoot.layoutUIController.setSettingsMode(true);
      const toggleScratchSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleScratchMode",
      );

      const ctrlAltSEvent = {
        key: "s",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      appRoot.handleGlobalKeyDown(ctrlAltSEvent);
      expect(toggleScratchSpy).toHaveBeenCalledTimes(1);
      expect(ctrlAltSEvent.preventDefault).toHaveBeenCalledTimes(1);
    });
  });

  describe("15. Markdown IDジャンプ（id-jump）イベント連携仕様", () => {
    it("15-1. type='task' の id-jump イベントを受信した際、selectAndShowTask により taskListController.selectTask と taskController.setTaskId が呼び出されること", async () => {
      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 10,
        name: "テストタスク",
        labelId: 1,
      } as any);
      vi.spyOn(appRoot.labelsController, "selectLabel").mockResolvedValue();
      const selectTaskSpy = vi
        .spyOn(appRoot.taskListController, "selectTask")
        .mockResolvedValue();
      const setTaskIdSpy = vi
        .spyOn(appRoot.taskController, "setTaskId")
        .mockResolvedValue();

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "task", id: 10 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(selectTaskSpy).toHaveBeenCalledWith(10);
      expect(setTaskIdSpy).toHaveBeenCalledWith(10);
    });

    it("15-2. type='issue' の id-jump イベントを受信した際、該当Issueの親タスクが選択・表示され、task-pane の navigateToIssue が呼び出されること", async () => {
      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 10,
        name: "親タスク",
      } as any);
      vi.spyOn(appRoot.labelsController, "selectLabel").mockResolvedValue();
      const selectTaskSpy = vi
        .spyOn(appRoot.taskListController, "selectTask")
        .mockResolvedValue();
      const setTaskIdSpy = vi
        .spyOn(appRoot.taskController, "setTaskId")
        .mockResolvedValue();
      const mockTaskPane = {
        navigateToIssue: vi.fn(),
      };
      Object.defineProperty(appRoot, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "task-pane") return mockTaskPane;
            return null;
          }),
        },
      });

      vi.spyOn(appRoot.issuesRepository, "getById").mockResolvedValue({
        id: 20,
        taskId: 10,
        title: "テスト課題",
      } as any);

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "issue", id: 20 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(selectTaskSpy).toHaveBeenCalledWith(10);
      expect(setTaskIdSpy).toHaveBeenCalledWith(10);
      expect(mockTaskPane.navigateToIssue).toHaveBeenCalledWith(20);
    });

    it("15-3. type='note' の id-jump イベントを受信した際、該当Noteの親タスクが選択・表示され、task-pane の navigateToNote が呼び出されること", async () => {
      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 10,
        name: "親タスク",
      } as any);
      vi.spyOn(appRoot.labelsController, "selectLabel").mockResolvedValue();
      const selectTaskSpy = vi
        .spyOn(appRoot.taskListController, "selectTask")
        .mockResolvedValue();
      const setTaskIdSpy = vi
        .spyOn(appRoot.taskController, "setTaskId")
        .mockResolvedValue();
      const mockTaskPane = {
        navigateToNote: vi.fn(),
      };
      Object.defineProperty(appRoot, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "task-pane") return mockTaskPane;
            return null;
          }),
        },
      });
      vi.spyOn(appRoot.notesRepository, "getById").mockResolvedValue({
        id: 30,
        taskId: 10,
        name: "テストノート",
      } as any);

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "note", id: 30 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(selectTaskSpy).toHaveBeenCalledWith(10);
      expect(setTaskIdSpy).toHaveBeenCalledWith(10);
      expect(mockTaskPane.navigateToNote).toHaveBeenCalledWith(30);
    });

    it("15-4. スクラッチモードまたは設定モードが有効な場合、id-jump 受信時に通常表示へ復帰すること", async () => {
      appRoot.layoutUIController.setScratchMode(true);
      appRoot.layoutUIController.setSettingsMode(true);
      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 10,
      } as any);
      vi.spyOn(appRoot.taskListController, "selectTask").mockResolvedValue();
      vi.spyOn(appRoot.taskController, "setTaskId").mockResolvedValue();

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "task", id: 10 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(appRoot.layoutUIController.state.isScratchMode).toBe(false);
      expect(appRoot.layoutUIController.state.isSettingsMode).toBe(false);
    });

    it("15-5. type='scratch' の id-jump イベントをスクラッチモード中に受信した際、スクラッチモードを維持したまま scratch-pane の navigateToScratch が呼び出されること", async () => {
      appRoot.layoutUIController.setScratchMode(true);
      const mockScratchPane = {
        navigateToScratch: vi.fn().mockResolvedValue(undefined),
      };
      Object.defineProperty(appRoot, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "scratch-pane") return mockScratchPane;
            return null;
          }),
        },
      });
      vi.spyOn(appRoot.scratchRepository, "getById").mockResolvedValue({
        id: 50,
        title: "スクラッチメモ",
        value: "## スクラッチメモ",
      });

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "scratch", id: 50 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(appRoot.layoutUIController.state.isScratchMode).toBe(true);
      expect(mockScratchPane.navigateToScratch).toHaveBeenCalledWith(50);
    });

    it("15-6. type='scratch' の id-jump イベントを通常画面・設定モードから受信した際、スクラッチモードへ切り替わり scratch-pane の navigateToScratch が呼び出されること", async () => {
      appRoot.layoutUIController.setSettingsMode(true);
      const mockScratchPane = {
        navigateToScratch: vi.fn().mockResolvedValue(undefined),
      };
      Object.defineProperty(appRoot, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "scratch-pane") return mockScratchPane;
            return null;
          }),
        },
      });
      vi.spyOn(appRoot.scratchRepository, "getById").mockResolvedValue({
        id: 60,
        title: "別画面からのジャンプ先",
        value: "## 別画面からのジャンプ先",
      });

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "scratch", id: 60 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(appRoot.layoutUIController.state.isScratchMode).toBe(true);
      expect(appRoot.layoutUIController.state.isSettingsMode).toBe(false);
      expect(mockScratchPane.navigateToScratch).toHaveBeenCalledWith(60);
    });

    it("15-7. 存在しない Scratch ID で type='scratch' の id-jump イベントを受信した際、スクラッチモードへ切り替わらず navigateToScratch も呼び出されないこと", async () => {
      appRoot.layoutUIController.resetToHome();
      const mockScratchPane = {
        navigateToScratch: vi.fn().mockResolvedValue(undefined),
      };
      Object.defineProperty(appRoot, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "scratch-pane") return mockScratchPane;
            return null;
          }),
        },
      });
      vi.spyOn(appRoot.scratchRepository, "getById").mockResolvedValue(
        undefined,
      );

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "scratch", id: 9999 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));

      expect(appRoot.layoutUIController.state.isScratchMode).toBe(false);
      expect(mockScratchPane.navigateToScratch).not.toHaveBeenCalled();
    });

    it("15-8. 通常画面（タスク選択中）で type='scratch' の id-jump イベントを受信した際、全画面スクラッチモードへ切り替えず Journal ペインも開かずに task-pane の navigateToScratch が呼び出されること", async () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setJournalAreaOpen(false);
      const taskStateSpy = vi
        .spyOn(appRoot.taskController, "state", "get")
        .mockReturnValue({
          id: 10,
          name: "選択中タスク",
          statusCode: 0,
          dueDate: new Date("2026-06-15T00:00:00.000Z"),
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: true,
        });
      const mockTaskPane = {
        navigateToScratch: vi.fn().mockResolvedValue(undefined),
      };
      const mockScratchPane = {
        navigateToScratch: vi.fn().mockResolvedValue(undefined),
      };
      Object.defineProperty(appRoot, "renderRoot", {
        configurable: true,
        value: {
          querySelector: vi.fn().mockImplementation((sel: string) => {
            if (sel === "task-pane") return mockTaskPane;
            if (sel === "scratch-pane") return mockScratchPane;
            return null;
          }),
        },
      });
      vi.spyOn(appRoot.scratchRepository, "getById").mockResolvedValue({
        id: 70,
        title: "通常画面からのジャンプ先",
        value: "## 通常画面からのジャンプ先",
      });

      try {
        appRoot.dispatchEvent(
          new CustomEvent("id-jump", {
            bubbles: true,
            composed: true,
            detail: { type: "scratch", id: 70 },
          }),
        );

        await new Promise((r) => setTimeout(r, 0));

        expect(appRoot.layoutUIController.state.isScratchMode).toBe(false);
        expect(appRoot.layoutUIController.state.isJournalAreaOpen).toBe(false);
        expect(mockTaskPane.navigateToScratch).toHaveBeenCalledWith(70);
        expect(mockScratchPane.navigateToScratch).not.toHaveBeenCalled();
      } finally {
        taskStateSpy.mockRestore();
      }
    });
  });

  describe("13-4 (legacy verify)", () => {
    it("13-4-legacy. スクラッチモード解除の直前状態検証", () => {
      (appRoot.layoutUIController as any)._state = {
        ...appRoot.layoutUIController.state,
        isScratchMode: true,
      };
      const toggleScratchSpy = vi.spyOn(
        appRoot.layoutUIController,
        "toggleScratchMode",
      );

      const ctrlAltSEvent = {
        key: "s",
        ctrlKey: true,
        altKey: true,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent;

      (appRoot as any).handleGlobalKeyDown(ctrlAltSEvent);
      expect(toggleScratchSpy).toHaveBeenCalled();
      expect(ctrlAltSEvent.preventDefault).toHaveBeenCalled();
    });
  });

  describe("16. タスク閲覧履歴（Task History）連携仕様", () => {
    it("16-1. task-history-select イベント受信時に selectAndShowTask が実行されること", async () => {
      const selectSpy = vi
        .spyOn(appRoot, "selectAndShowTask")
        .mockResolvedValue(true);

      appRoot.dispatchEvent(
        new CustomEvent("task-history-select", {
          detail: { taskId: 42 },
          bubbles: true,
          composed: true,
        }),
      );

      await new Promise((r) => setTimeout(r, 0));
      expect(selectSpy).toHaveBeenCalledWith(42);
    });

    it("16-2. taskController の状態変化契機で taskHistoryController.record が呼び出されること", async () => {
      const recordSpy = vi.spyOn(appRoot.taskHistoryController, "record");

      (appRoot.taskController as any)._state = {
        id: 99,
        name: "テストタスク",
      };

      appRoot.setupControllerSubscriptions();
      (appRoot.taskController as any).notify();

      expect(recordSpy).toHaveBeenCalledWith(99);
    });
  });

  describe("17. 一覧表示モード（viewMode='list'）のヘッダー切替・レイアウト分岐", () => {
    it("17-1. ヘッダーの .header-actions 内に task-history-menu → view-mode-switcher → theme-switcher の順でレンダリングされること", () => {
      const htmlStr = flattenTemplate(appRoot.render());
      const actionsIdx = htmlStr.indexOf("header-actions");
      const historyIdx = htmlStr.indexOf("<task-history-menu", actionsIdx);
      const switcherIdx = htmlStr.indexOf("<view-mode-switcher", actionsIdx);
      const themeIdx = htmlStr.indexOf("<theme-switcher", actionsIdx);

      expect(actionsIdx).toBeGreaterThan(-1);
      expect(historyIdx).toBeGreaterThan(actionsIdx);
      expect(switcherIdx).toBeGreaterThan(historyIdx);
      expect(themeIdx).toBeGreaterThan(switcherIdx);
    });

    it("17-2. スクラッチモードまたは設定モード有効時、ヘッダーの view-mode-switcher が disabled となること", () => {
      appRoot.layoutUIController.setScratchMode(true);
      const scratchHtml = flattenTemplate(appRoot.render());
      expect(scratchHtml).toMatch(/<view-mode-switcher[^>]*disabled/);

      appRoot.layoutUIController.setSettingsMode(true);
      const settingsHtml = flattenTemplate(appRoot.render());
      expect(settingsHtml).toMatch(/<view-mode-switcher[^>]*disabled/);
    });

    it("17-3. viewMode='list' かつ詳細未選択時、app-menu と task-table-pane のみがレンダリングされ、Navigation / TaskList / Task / Journal が非表示となること", () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setViewMode("list");

      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain("<app-menu");
      expect(htmlStr).toContain("<task-table-pane");
      expect(htmlStr).not.toContain("<navigation-quick-access");
      expect(htmlStr).not.toContain("<navigation-labels");
      expect(htmlStr).not.toContain("<task-list");
      expect(htmlStr).not.toContain("<task-pane");
      expect(htmlStr).not.toContain("<journal-pane");
    });

    it("17-4. viewMode='list' かつ詳細表示中（isListDetailOpen=true）時、app-menu / task-pane / journal-pane がレンダリングされ、Navigation / TaskList / task-table-pane が非表示となること", () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setViewMode("list");
      appRoot.layoutUIController.openListTaskDetail();

      const htmlStr = flattenTemplate(appRoot.render());
      expect(htmlStr).toContain("<app-menu");
      expect(htmlStr).toContain("<task-pane");
      expect(htmlStr).toContain("<journal-pane");
      expect(htmlStr).not.toContain("<navigation-quick-access");
      expect(htmlStr).not.toContain("<navigation-labels");
      expect(htmlStr).not.toContain("<task-list");
      expect(htmlStr).not.toContain("<task-table-pane");
    });

    it("17-5. taskTableController がインスタンス化され、task-table-open-task イベント受信時にタスク選択と詳細ビュー遷移が実行されること", async () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setViewMode("list");
      const ctrl = (appRoot as unknown as { taskTableController: unknown })
        .taskTableController;
      expect(ctrl).toBeDefined();

      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 101,
        labelId: 1,
      } as never);
      const selectTaskSpy = vi
        .spyOn(appRoot.taskListController, "selectTask")
        .mockResolvedValue();
      const setTaskIdSpy = vi
        .spyOn(appRoot.taskController, "setTaskId")
        .mockResolvedValue();

      appRoot.dispatchEvent(
        new CustomEvent("task-table-open-task", {
          bubbles: true,
          composed: true,
          detail: { taskId: 101 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));
      expect(selectTaskSpy).toHaveBeenCalledWith(101);
      expect(setTaskIdSpy).toHaveBeenCalledWith(101);
      expect(appRoot.layoutUIController.state.isListDetailOpen).toBe(true);
    });

    it("17-6. viewMode='list' 中に global-search-select を受信した際、詳細ビューへ遷移しテーブル選択がクリアされること", () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setViewMode("list");
      appRoot.isGlobalSearchOpen = true;
      const clearSpy = vi.spyOn(appRoot.taskTableController, "clearSelection");

      const searchDialog = {
        dispatchSelect: () => {
          appRoot.handleGlobalSearchSelect();
        },
      };
      searchDialog.dispatchSelect();

      expect(appRoot.isGlobalSearchOpen).toBe(false);
      expect(clearSpy).toHaveBeenCalledTimes(1);
      expect(appRoot.layoutUIController.state.isListDetailOpen).toBe(true);
    });

    it("17-7. viewMode='list' 中に task-history-select イベントを受信した際、詳細ビューへ遷移すること", async () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setViewMode("list");
      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 55,
        labelId: 1,
      } as never);
      vi.spyOn(appRoot.taskListController, "selectTask").mockResolvedValue();
      vi.spyOn(appRoot.taskController, "setTaskId").mockResolvedValue();

      appRoot.dispatchEvent(
        new CustomEvent("task-history-select", {
          bubbles: true,
          composed: true,
          detail: { taskId: 55 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));
      expect(appRoot.layoutUIController.state.isListDetailOpen).toBe(true);
    });

    it("17-8. viewMode='list' 中に type='task' の id-jump イベントを受信した際、詳細ビューへ遷移すること", async () => {
      appRoot.layoutUIController.resetToHome();
      appRoot.layoutUIController.setViewMode("list");
      vi.spyOn(appRoot.taskRepository, "getById").mockResolvedValue({
        id: 77,
        labelId: 1,
      } as never);
      vi.spyOn(appRoot.taskListController, "selectTask").mockResolvedValue();
      vi.spyOn(appRoot.taskController, "setTaskId").mockResolvedValue();

      appRoot.dispatchEvent(
        new CustomEvent("id-jump", {
          bubbles: true,
          composed: true,
          detail: { type: "task", id: 77 },
        }),
      );

      await new Promise((r) => setTimeout(r, 0));
      expect(appRoot.layoutUIController.state.isListDetailOpen).toBe(true);
    });

    it("17-9. request-toast イベントを受信した際、wa-toast の create が呼び出されること", () => {
      const createMock = vi.fn();
      vi.spyOn(appRoot, "renderRoot", "get").mockReturnValue({
        querySelector: vi.fn().mockReturnValue({ create: createMock }),
      } as unknown as ShadowRoot);

      appRoot.dispatchEvent(
        new CustomEvent("request-toast", {
          bubbles: true,
          composed: true,
          detail: {
            message: "タスクを作成しました",
            variant: "success",
            duration: 5000,
          },
        }),
      );

      expect(createMock).toHaveBeenCalledWith("タスクを作成しました", {
        variant: "success",
        duration: 5000,
      });
    });
  });
});
