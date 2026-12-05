import {
  html,
  unsafeCSS,
  type HTMLTemplateResult,
  type PropertyValues,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@shared/components";
import type { TaskStatusCode } from "@/types";
import {
  TASK_STATUS_LIST,
  TASK_STATUS_MAP,
  TASK_STATUS_ICON_MAP,
  TASK_STATUS_TYPE_MAP,
} from "@/constants/task-status.constants.js";
import {
  SubscriberElement,
  WithLayoutUIController,
  WithTaskController,
  WithIssuesController,
  WithScratchController,
} from "@/utils/controller-consumers.mixin.js";
import { getIssuesDueStatus } from "@/utils/task-due.utils.js";
import { selectNotesViewItem } from "@/utils/view-state.utils.js";
import "@/components/task/task-summary.js";
import "@/components/task/task-property.js";
import "@/components/task/task-tag-bar.js";
import "@/components/issues/issues-view.js";
import "@/components/notes/notes-view.js";
import styles from "./task-pane.scss?inline";

/**
 * タスクエリア（第4ペイン）コンテナコンポーネント (TaskPane)
 *
 * 画面第4ペインを担当し、タスクの基本ヘッダー（ID、ステータス、IDコピー）および
 * 5つのタブ（Summary, Issues, Notes, Property, Scratch）のコンテナを提供する。
 *
 * @export
 * @class TaskPane
 * @extends {WithScratchController(WithLayoutUIController(WithIssuesController(WithTaskController(SubscriberElement))))}
 */
@customElement("task-pane")
export class TaskPane extends WithScratchController(
  WithLayoutUIController(
    WithIssuesController(WithTaskController(SubscriberElement)),
  ),
) {
  private static readonly VALID_TABS = new Set([
    "summary",
    "issues",
    "notes",
    "property",
    "scratch",
  ]);

  private static readonly TAB_PREVIEW_RESET_SELECTORS: Readonly<
    Record<string, string>
  > = {
    issues: "issues-view",
    notes: ".task-pane__notes-view",
    scratch: ".task-pane__scratch-view",
  };
  public static styles = unsafeCSS(styles);

  /**
   * カラーテーマ ("light" | "dark")
   */
  @property({ type: String, attribute: "data-theme" })
  public theme: string = "light";

  @state()
  public activeTab: string = "summary";

  @state()
  public canComplete: boolean = true;

  @state()
  public isDeleteDialogOpen: boolean = false;

  private lastTaskId?: number;

  override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    this.syncParentTaskState();
    void this.updateCanComplete();
  }

  /** 親タスク切り替え時の状態初期化 */
  private syncParentTaskState(): void {
    const parentTaskId = this.taskController?.state?.id;
    if (this.lastTaskId !== parentTaskId) {
      this.lastTaskId = parentTaskId;
      this.activeTab = "summary";
    }
  }

  /**
   * 完了可否状態を更新する
   */
  public updateCanComplete = async (): Promise<void> => {
    if (this.taskController?.canCompleteTask) {
      this.canComplete = await this.taskController.canCompleteTask();
    } else {
      this.canComplete = true;
    }
  };

  /**
   * ジャンプ用タグ（#{id}{name}）のクリップボードコピーハンドラー
   */
  public handleCopyJumpTag = async (): Promise<void> => {
    const task = this.taskController?.state;
    if (!task) return;

    const copyText = `#{${task.id}}{${task.name}}`;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(copyText);
    }
  };

  /**
   * ステータス更新ハンドラー
   */
  public handleSelectStatus = async (code: TaskStatusCode): Promise<void> => {
    await this.taskController?.updateStatus(code);
  };

  /**
   * 削除確認ダイアログの開閉状態を設定
   */
  private setDeleteDialogOpen(open: boolean): void {
    this.isDeleteDialogOpen = open;
  }

  /**
   * 削除確認ダイアログを開く
   */
  public handleOpenDeleteDialog = (): void => {
    this.setDeleteDialogOpen(true);
  };

  /**
   * 削除確認ダイアログを閉じる
   */
  public handleCloseDeleteDialog = (): void => {
    this.setDeleteDialogOpen(false);
  };

  /**
   * タスク削除の確定ハンドラー
   */
  public handleConfirmDelete = async (): Promise<void> => {
    await this.taskController?.deleteTask();
    this.handleCloseDeleteDialog();
    if (this.layoutUIController?.state.viewMode === "list") {
      this.layoutUIController.closeListTaskDetail();
    }
  };

  /**
   * 一覧表ビューへ戻るハンドラー
   */
  public handleBackToList = (): void => {
    this.layoutUIController?.closeListTaskDetail();
  };

  /**
   * ステータスドロップダウン選択ハンドラー
   */
  public handleDropdownSelect = async (value: string): Promise<void> => {
    if (value === "delete") {
      this.handleOpenDeleteDialog();
    } else {
      await this.handleSelectStatus(Number(value) as TaskStatusCode);
    }
  };

  /**
   * タブ切り替えハンドラー（表示タブの更新および子コンポーネントのプレビューモード初期化）
   */
  public handleTabShow = (e: CustomEvent<{ name: string }>): void => {
    const tabName = e.detail?.name;
    if (!tabName || !TaskPane.VALID_TABS.has(tabName)) {
      return;
    }

    this.activeTab = tabName;
    const targetSelector = TaskPane.TAB_PREVIEW_RESET_SELECTORS[tabName];
    if (!targetSelector) {
      return;
    }

    const targetView = this.renderRoot?.querySelector(targetSelector) as
      (HTMLElement & { resetModesToPreview?: () => void }) | null;
    targetView?.resetModesToPreview?.();
  };

  private async navigateToNotesTabItem(
    tabName: "notes" | "scratch",
    selector: string,
    itemId: number,
  ): Promise<void> {
    this.activeTab = tabName;
    const tabGroup = this.renderRoot?.querySelector("wa-tab-group") as
      (HTMLElement & { show?: (name: string) => void }) | null;
    tabGroup?.show?.(tabName);
    if (this.isConnected) {
      await this.updateComplete;
    }
    await selectNotesViewItem(this.renderRoot, itemId, selector);
  }

  /**
   * 指定した Issue へ切り替えて展開表示する
   */
  public navigateToIssue = async (issueId: number): Promise<void> => {
    this.activeTab = "issues";
    const tabGroup = this.renderRoot?.querySelector("wa-tab-group") as
      (HTMLElement & { show?: (name: string) => void }) | null;
    tabGroup?.show?.("issues");
    if (this.isConnected) {
      await this.updateComplete;
    }
    const issuesView = this.renderRoot?.querySelector("issues-view") as
      | (HTMLElement & {
          expandIssue?: (id: number) => void;
          updateComplete?: Promise<unknown>;
        })
      | null;
    if (issuesView?.isConnected) {
      await issuesView.updateComplete;
    }
    issuesView?.expandIssue?.(issueId);
  };

  /**
   * 指定した Note へ切り替えて選択表示する
   */
  public navigateToNote = async (noteId: number): Promise<void> => {
    await this.navigateToNotesTabItem(
      "notes",
      ".task-pane__notes-view",
      noteId,
    );
  };

  /**
   * 指定した Scratch ノートへ切り替えて選択表示する
   */
  public navigateToScratch = async (scratchId: number): Promise<void> => {
    await this.navigateToNotesTabItem(
      "scratch",
      ".task-pane__scratch-view",
      scratchId,
    );
  };

  /**
   * 空状態テンプレートの描画
   */
  private renderEmptyState(): HTMLTemplateResult {
    return html`
      <div class="task-pane__empty">
        <span>タスクが選択されていません</span>
      </div>
    `;
  }

  /**
   * 一覧モード時のみ表示する「一覧に戻る」ボタンの描画
   */
  private renderBackToListButton(): HTMLTemplateResult | null {
    if (this.layoutUIController?.state.viewMode !== "list") {
      return null;
    }

    return html`
      <wa-tooltip for="task-pane-btn-back-to-list" trigger="hover">
        一覧に戻る
      </wa-tooltip>
      <wa-button
        id="task-pane-btn-back-to-list"
        class="task-pane__btn-back-to-list"
        variant="neutral"
        appearance="plain"
        size="s"
        @click=${this.handleBackToList}
      >
        <wa-icon
          library="my-icons"
          name="angle-left-solid-full"
          label="一覧に戻る"
        ></wa-icon>
      </wa-button>
    `;
  }

  /**
   * ヘッダータイトル（通常時: TASK #ID / 集中モード時: タスク名 #ID）の描画
   */
  private renderHeaderTitle(): HTMLTemplateResult {
    const task = this.taskController?.state;
    const isZenMode = this.layoutUIController?.state.isZenMode ?? false;
    if (!isZenMode) {
      return html`<span class="task-pane__title">TASK #${task?.id}</span>`;
    }

    const taskName = task?.name ?? "";
    return html`
      <span
        id="task-pane-title-zen"
        class="task-pane__title task-pane__title--zen"
      >
        <span class="task-pane__title-name">${taskName}</span>
        <span class="task-pane__title-id">#${task?.id}</span>
      </span>
      <wa-tooltip for="task-pane-title-zen" trigger="hover">
        ${taskName}
      </wa-tooltip>
    `;
  }

  /**
   * ヘッダー左側（一覧戻る・タスク識別子・コピーボタン）の描画
   */
  private renderHeaderLeft(): HTMLTemplateResult {
    return html`
      <div class="task-pane__header-left">
        ${this.renderBackToListButton()} ${this.renderHeaderTitle()}
        <wa-tooltip for="task-pane-btn-copy-tag" trigger="hover">
          ジャンプ用タグをコピー
        </wa-tooltip>
        <wa-button
          id="task-pane-btn-copy-tag"
          class="task-pane__btn-copy-tag"
          variant="neutral"
          appearance="plain"
          size="s"
          @click=${this.handleCopyJumpTag}
        >
          <wa-icon
            library="my-icons"
            name="copy-solid-full"
            label="ジャンプ用タグをコピー"
          ></wa-icon>
        </wa-button>
        <task-tag-bar class="task-pane__tag-bar"></task-tag-bar>
      </div>
    `;
  }

  /**
   * ステータス選択ドロップダウンの各アイテムを描画
   */
  private renderStatusDropdownItem(
    status: (typeof TASK_STATUS_LIST)[number],
    currentCode: TaskStatusCode,
  ): HTMLTemplateResult {
    const isDoneOption = status.code === 9;
    const isDisabled = isDoneOption && !this.canComplete;

    if (isDoneOption) {
      return html`
        <wa-dropdown-item
          id="task-pane-status-done"
          value=${String(status.code)}
          type="checkbox"
          ?checked=${status.code === currentCode}
          ?disabled=${isDisabled}
        >
          <wa-icon
            slot="icon"
            library="my-icons"
            name=${TASK_STATUS_ICON_MAP[status.code]}
            class="task-pane__status-icon type-${TASK_STATUS_TYPE_MAP[status.code]}"
          ></wa-icon>
          ${status.labelJa}
        </wa-dropdown-item>
      `;
    }

    return html`
      <wa-dropdown-item
        value=${String(status.code)}
        type="checkbox"
        ?checked=${status.code === currentCode}
      >
        <wa-icon
          slot="icon"
          library="my-icons"
          name=${TASK_STATUS_ICON_MAP[status.code]}
          class="task-pane__status-icon type-${TASK_STATUS_TYPE_MAP[status.code]}"
        ></wa-icon>
        ${status.labelJa}
      </wa-dropdown-item>
    `;
  }

  /**
   * ドロップダウン内の削除項目の描画
   */
  private renderDropdownDeleteAction(): HTMLTemplateResult {
    return html`
      <wa-divider></wa-divider>
      <wa-dropdown-item value="delete" variant="danger" type="checkbox">
        <wa-icon
          slot="icon"
          library="my-icons"
          name="trash-solid-full"
          class="task-pane__status-icon"
        ></wa-icon>
        削除
      </wa-dropdown-item>
    `;
  }

  /**
   * 完了不可時の案内ツールチップ描画
   */
  private renderCompleteBlockedTooltip(): HTMLTemplateResult | null {
    if (this.canComplete) {
      return null;
    }
    return html`
      <wa-tooltip for="task-pane-status-done" placement="left" trigger="hover">
        未完了のIssueが存在するため完了にできません
      </wa-tooltip>
    `;
  }

  /**
   * ステータス切り替えUI（GitHub Issue風ドロップダウン）の描画
   */
  private renderStatusDropdown(): HTMLTemplateResult {
    const task = this.taskController?.state;
    const currentCode = (task?.statusCode ?? 0) as TaskStatusCode;
    const currentStatus = TASK_STATUS_MAP[currentCode] ?? TASK_STATUS_MAP[0];
    const currentIcon =
      TASK_STATUS_ICON_MAP[currentCode] ?? TASK_STATUS_ICON_MAP[0];
    const currentType =
      TASK_STATUS_TYPE_MAP[currentCode] ?? TASK_STATUS_TYPE_MAP[0];

    return html`
      <div class="task-pane__header-right">
        <wa-dropdown
          class="task-pane__status-dropdown"
          @wa-select=${(e: CustomEvent<{ item: { value: string } }>) =>
            this.handleDropdownSelect(e.detail.item.value)}
        >
          <wa-button
            slot="trigger"
            class="task-pane__status"
            variant="neutral"
            size="s"
            with-caret
            caret
          >
            <wa-icon
              slot="start"
              library="my-icons"
              name=${currentIcon}
              class="task-pane__status-icon type-${currentType}"
            ></wa-icon>
            ${currentStatus.labelJa}
          </wa-button>
          ${TASK_STATUS_LIST.map((status) =>
            this.renderStatusDropdownItem(status, currentCode),
          )}
          ${this.renderDropdownDeleteAction()}
        </wa-dropdown>
        ${this.renderCompleteBlockedTooltip()}
      </div>
    `;
  }

  /**
   * ヘッダー部の描画
   */
  private renderHeader(): HTMLTemplateResult {
    return html`
      <div class="task-pane__header">
        ${this.renderHeaderLeft()}
        ${this.activeTab === "summary" ? this.renderStatusDropdown() : null}
      </div>
    `;
  }

  /**
   * 削除確認ダイアログの描画
   */
  private renderDeleteDialog(): HTMLTemplateResult {
    return html`
      <wa-dialog
        class="task-pane__delete-dialog"
        label="タスクの削除確認"
        ?open=${this.isDeleteDialogOpen}
        @wa-after-hide=${this.handleCloseDeleteDialog}
      >
        <div class="task-pane__delete-dialog-body">
          このタスクを削除してもよろしいですか？<br />
          ※この操作は取り消せません。
        </div>
        <div slot="footer" class="task-pane__delete-dialog-footer">
          <wa-button
            variant="neutral"
            appearance="plain"
            size="s"
            @click=${this.handleCloseDeleteDialog}
          >
            キャンセル
          </wa-button>
          <wa-button
            variant="danger"
            size="s"
            @click=${this.handleConfirmDelete}
          >
            削除
          </wa-button>
        </div>
      </wa-dialog>
    `;
  }

  /**
   * Scratch パネルの描画
   */
  private renderScratchPanel(): HTMLTemplateResult {
    return html`
      <wa-tab-panel name="scratch" class="task-pane__tab-panel">
        <notes-view
          class="task-pane__scratch-view"
          .theme=${this.theme}
          data-theme=${this.theme}
          .showTabId=${false}
          .jumpTagType=${"scratch"}
          .controller=${this.scratchController}
        ></notes-view>
      </wa-tab-panel>
    `;
  }

  /**
   * タブ領域内のパネル群の描画
   */
  private renderTabPanels(): HTMLTemplateResult {
    return html`
      <wa-tab-panel name="summary" class="task-pane__tab-panel">
        <task-summary .theme=${this.theme}></task-summary>
      </wa-tab-panel>

      <wa-tab-panel name="issues" class="task-pane__tab-panel">
        <issues-view .theme=${this.theme}></issues-view>
      </wa-tab-panel>

      <wa-tab-panel name="notes" class="task-pane__tab-panel">
        <notes-view
          class="task-pane__notes-view"
          .theme=${this.theme}
        ></notes-view>
      </wa-tab-panel>

      <wa-tab-panel name="property" class="task-pane__tab-panel">
        <task-property .theme=${this.theme}></task-property>
      </wa-tab-panel>

      ${this.renderScratchPanel()}
    `;
  }

  /**
   * タブ領域の描画
   */
  private renderTabGroup(): HTMLTemplateResult {
    const issuesDueInfo = getIssuesDueStatus(
      this.issuesController?.state ?? [],
    );

    return html`
      <wa-tab-group
        class="task-pane__tab-group"
        active=${this.activeTab}
        @wa-tab-show=${this.handleTabShow}
      >
        <wa-tab slot="nav" panel="summary">Summary</wa-tab>
        <wa-tab slot="nav" panel="issues"
          >Issues${
            issuesDueInfo
              ? html`<wa-icon
                  class="task-pane__tab-due-icon task-pane__tab-due-icon--${issuesDueInfo.status}"
                  library="my-icons"
                  name=${issuesDueInfo.icon}
                ></wa-icon>`
              : null
          }</wa-tab
        >
        <wa-tab slot="nav" panel="notes">Notes</wa-tab>
        <wa-tab slot="nav" panel="property">Property</wa-tab>
        <wa-tab class="task-pane__tab--scratch" slot="nav" panel="scratch"
          >Scratch</wa-tab
        >

        ${this.renderTabPanels()}
      </wa-tab-group>
    `;
  }

  /**
   * メインレンダリング
   */
  public render(): HTMLTemplateResult {
    const task = this.taskController?.state;
    if (!task) {
      return this.renderEmptyState();
    }

    return html`
      <div class="task-pane">
        ${this.renderHeader()} ${this.renderTabGroup()}
        ${this.renderDeleteDialog()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "task-pane": TaskPane;
  }
}
