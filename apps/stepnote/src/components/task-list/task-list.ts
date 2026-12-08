import { html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { consume } from "@lit/context";
import "@shared/components/search-input";
import type { SearchInputEventDetail } from "@shared/components/search-input";
import {
  getCurrentFiscalYear,
  getFiscalYearRange,
  dispatchCustomEvent,
} from "@shared/utils";
import type { TaskRecord } from "@/db/models/task.model";
import type { TagRecord } from "@/db/models/tag.model";
import {
  taskListContext,
  labelsContext,
  quickAccessContext,
} from "@/contexts/index.js";
import type { TaskListController } from "@/controllers/task-list.controller.js";
import type { LabelsController } from "@/controllers/labels.controller.js";
import type { QuickAccessController } from "@/controllers/quick-access.controller.js";
import {
  SubscriberElement,
  WithTaskController,
  WithIssuesController,
  WithTagsController,
} from "@/utils/controller-consumers.mixin.js";
import {
  DEFAULT_TASK_SORT_MODE,
  type TaskSortMode,
} from "@/utils/task-filter.utils.js";
import "./task-create-button.js";
import "./task-list-item.js";
import taskListStyles from "./task-list.scss?inline";

/**
 * Task List コンポーネント (TaskList)
 *
 * タスク一覧領域を担当する。
 * ヘッダ部（タイトル・年度指定・追加）、検索部（search-input）、リスト部（repeat）
 * の3つの領域で構成される。
 *
 * @export
 * @class TaskList
 * @extends {WithIssuesController(WithTaskController(SubscriberElement))}
 */
@customElement("task-list")
export class TaskList extends WithTagsController(
  WithIssuesController(WithTaskController(SubscriberElement)),
) {
  public static styles = unsafeCSS(taskListStyles);

  private _taskListController?: TaskListController;
  private _labelsController?: LabelsController;
  private _quickAccessController?: QuickAccessController;

  /**
   * タスク一覧管理コントローラー
   */
  public get taskListController(): TaskListController | undefined {
    return this._taskListController;
  }

  @consume({ context: taskListContext, subscribe: true })
  @property({ attribute: false })
  public set taskListController(value: TaskListController | undefined) {
    const current = this._taskListController;
    if (current === value) return;
    this._taskListController = this.subscriber.bind("taskList", current, value);
    this.syncLabelFilter();
    this.syncQuickAccessFilter();
  }

  /**
   * ラベル管理コントローラー
   */
  public get labelsController(): LabelsController | undefined {
    return this._labelsController;
  }

  @consume({ context: labelsContext, subscribe: true })
  @property({ attribute: false })
  public set labelsController(controller: LabelsController | undefined) {
    if (this._labelsController === controller) return;
    this._labelsController = this.subscriber.bind(
      "labels",
      this._labelsController,
      controller,
      () => {
        this.syncLabelFilter();
        this.requestUpdate();
      },
    );
    this.syncLabelFilter();
  }

  /**
   * クイックアクセス管理コントローラー
   */
  public get quickAccessController(): QuickAccessController | undefined {
    return this._quickAccessController;
  }

  @consume({ context: quickAccessContext, subscribe: true })
  @property({ attribute: false })
  public set quickAccessController(
    controller: QuickAccessController | undefined,
  ) {
    if (this._quickAccessController === controller) return;
    this._quickAccessController = this.subscriber.bind(
      "quickAccess",
      this._quickAccessController,
      controller,
      () => {
        this.syncQuickAccessFilter();
        if (!this.taskListController) {
          this.requestUpdate();
        }
      },
    );
    this.syncQuickAccessFilter();
  }

  /**
   * ラベルコントローラーの選択ラベルIDをタスク一覧コントローラーへ同期する
   */
  private syncLabelFilter(): void {
    if (this.taskListController && this.labelsController) {
      this.taskListController.setLabelFilter(
        this.labelsController.selectedLabelId,
      );
    }
  }

  /**
   * クイックアクセスコントローラーの状態をタスク一覧コントローラーへ同期する
   */
  private syncQuickAccessFilter(): void {
    if (this.taskListController && this.quickAccessController) {
      this.taskListController.setQuickAccessFilter(
        this.quickAccessController.state,
      );
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.subscriber.unsubscribeAll();
  }

  /**
   * 表示対象の会計年度
   * デフォルトは現在日付に基づく当年度
   *
   * @type {number}
   * @memberof TaskList
   */
  @property({ type: Number })
  public fiscalYear: number = getCurrentFiscalYear();

  /**
   * 現在有効な表示会計年度
   * コントローラーが接続されている場合はコントローラーの年度を優先
   *
   * @readonly
   * @type {number}
   * @memberof TaskList
   */
  public get currentFiscalYear(): number {
    return this.taskListController?.fiscalYear ?? this.fiscalYear;
  }

  /**
   * 選択可能な会計年度リスト
   *
   * @readonly
   * @type {number[]}
   * @memberof TaskList
   */
  public get fiscalYears(): number[] {
    return getFiscalYearRange();
  }

  /**
   * 表示対象のタスク一覧
   *
   * @type {TaskRecord[]}
   * @memberof TaskList
   */
  @property({ type: Array })
  public tasks: TaskRecord[] = [];

  /**
   * 現在有効なタスク一覧
   * コントローラーが接続されている場合はコントローラーのタスク一覧を優先
   *
   * @readonly
   * @type {readonly TaskRecord[]}
   * @memberof TaskList
   */
  public get currentTasks(): readonly TaskRecord[] {
    return this.taskListController?.state ?? this.tasks;
  }

  /**
   * 検索キーワード
   *
   * @type {string}
   * @memberof TaskList
   */
  @property({ type: String })
  public searchKeyword: string = "";

  /**
   * ソートモード（コントローラー未接続時のフォールバック用）
   *
   * @type {TaskSortMode}
   * @memberof TaskList
   */
  @property({ type: String })
  public sortMode: TaskSortMode = DEFAULT_TASK_SORT_MODE;

  /**
   * 現在有効なソートモード
   * コントローラーが接続されている場合はコントローラーのソートモードを優先
   *
   * @readonly
   * @type {TaskSortMode}
   * @memberof TaskList
   */
  public get currentSortMode(): TaskSortMode {
    return this.taskListController?.sortMode ?? this.sortMode;
  }

  /**
   * 登録済みのラベルが存在するか判定する
   *
   * @readonly
   * @type {boolean}
   * @memberof TaskList
   */
  /**
   * ラベルが選択されているか判定する
   *
   * @readonly
   * @type {boolean}
   * @memberof TaskList
   */
  public get hasSelectedLabel(): boolean {
    return this.labelsController?.hasSelectedLabels ?? false;
  }

  /**
   * 検索入力ハンドラー（共通 search-input の search-input カスタムイベント）
   *
   * @param {CustomEvent<SearchInputEventDetail>} event
   * @memberof TaskList
   */
  public handleSearchInput = async (
    event: CustomEvent<SearchInputEventDetail>,
  ): Promise<void> => {
    const keyword = event.detail?.keyword ?? "";
    this.searchKeyword = keyword;
    if (this.taskListController) {
      await this.taskListController.setSearchKeyword(keyword);
      return;
    }
    this.requestUpdate();
  };

  /**
   * 年度ドロップダウン選択ハンドラー
   *
   * @param {CustomEvent<{ item: { value: string } }>} event
   * @memberof TaskList
   */
  public handleFiscalYearSelect = async (
    event: CustomEvent<{ item: { value: string } }>,
  ): Promise<void> => {
    const selectedYear = Number(event.detail?.item?.value);
    if (isNaN(selectedYear)) {
      return;
    }
    this.fiscalYear = selectedYear;
    if (this.taskListController) {
      await this.taskListController.setFiscalYear(selectedYear);
    }
    dispatchCustomEvent(this, "fiscal-year-change", {
      detail: { fiscalYear: selectedYear },
    });
    this.requestUpdate();
  };

  /**
   * 年度選択ドロップダウンを描画する
   */
  private renderFiscalYearDropdown(
    currentYear: number = this.currentFiscalYear,
  ): HTMLTemplateResult {
    return html`
      <wa-dropdown
        placement="bottom-start"
        @wa-select=${this.handleFiscalYearSelect}
      >
        <wa-tooltip for="task-list-btn-year" placement="bottom" trigger="hover">
          年度を選択
        </wa-tooltip>
        <wa-button
          id="task-list-btn-year"
          class="task-list__btn-year"
          slot="trigger"
          variant="neutral"
          appearance="plain"
          size="m"
        >
          <wa-icon
            library="my-icons"
            name="sliders-solid-full"
            label="年度を選択"
          ></wa-icon>
        </wa-button>
        ${this.fiscalYears.map(
          (fy) => html`
            <wa-dropdown-item
              value="${fy}"
              type="checkbox"
              .checked=${currentYear === fy}
              ?checked=${currentYear === fy}
            >
              ${fy}年度
            </wa-dropdown-item>
          `,
        )}
      </wa-dropdown>
    `;
  }

  /**
   * ソートモードトグルハンドラー
   *
   * @return {Promise<void>}
   * @memberof TaskList
   */
  public handleSortModeToggle = async (): Promise<void> => {
    let nextMode: TaskSortMode;
    if (this.taskListController) {
      await this.taskListController.toggleSortMode();
      nextMode = this.taskListController.sortMode;
      this.sortMode = nextMode;
    } else {
      nextMode = this.sortMode === "dueDate" ? "name" : "dueDate";
      this.sortMode = nextMode;
    }
    dispatchCustomEvent(this, "sort-mode-change", {
      detail: { sortMode: nextMode },
    });
    this.requestUpdate();
  };

  /**
   * ソートモード切替トグルボタンを描画する
   */
  private renderSortModeButton(
    currentSortMode: TaskSortMode = this.currentSortMode,
  ): HTMLTemplateResult {
    const isNameSort = currentSortMode === "name";
    const iconName = isNameSort
      ? "arrow-down-a-z-solid-full"
      : "arrow-down-1-9-solid-full";
    const tooltipText = isNameSort
      ? "並び替え：タスク名順（クリックで期限日順に切替）"
      : "並び替え：期限日順（クリックでタスク名順に切替）";
    const iconLabel = isNameSort
      ? "タスク名順で並び替え中"
      : "期限日順で並び替え中";

    return html`
      <wa-tooltip for="task-list-btn-sort" placement="bottom" trigger="hover">
        ${tooltipText}
      </wa-tooltip>
      <wa-button
        id="task-list-btn-sort"
        class="task-list__btn-sort"
        variant="neutral"
        appearance="plain"
        size="m"
        @click=${this.handleSortModeToggle}
      >
        <wa-icon
          library="my-icons"
          name="${iconName}"
          label="${iconLabel}"
        ></wa-icon>
      </wa-button>
    `;
  }

  /**
   * ヘッダー部（タイトルおよび操作ボタン）を描画する
   */
  private renderHeader(): HTMLTemplateResult {
    const currentYear = this.currentFiscalYear;

    return html`
      <header class="task-list__header">
        <span class="task-list__title">LIST ${currentYear}</span>
        <div class="task-list__actions">
          ${this.renderFiscalYearDropdown(currentYear)}
          ${this.renderSortModeButton()}
          <task-create-button
            buttonId="task-list-btn-add"
            size="m"
            placement="bottom"
          ></task-create-button>
        </div>
      </header>
    `;
  }

  /**
   * 検索部（共通 search-input）を描画する
   */
  private renderSearch(): HTMLTemplateResult {
    return html`
      <div class="task-list__search">
        <search-input
          class="task-list__search-input"
          size="s"
          placeholder="検索 (#タグ / -#タグ 除外)..."
          .value=${this.searchKeyword}
          @search-input=${this.handleSearchInput}
        ></search-input>
      </div>
    `;
  }

  /**
   * 指定したラベルIDに対応するラベル名を取得する
   *
   * @param {(number | undefined)} labelId
   * @return {string}
   * @memberof TaskList
   */
  public getLabelName(labelId?: number): string {
    if (labelId === undefined) {
      return "未分類";
    }
    const label = this.labelsController?.state.find((l) => l.id === labelId);
    return label?.name ?? "未分類";
  }

  /**
   * タスク選択ハンドラー
   *
   * @param {CustomEvent<{ taskId: number }>} event
   * @memberof TaskList
   */
  public handleTaskSelect = async (
    event: CustomEvent<{ taskId: number }>,
  ): Promise<void> => {
    const taskId = event.detail?.taskId;
    if (taskId === undefined) {
      return;
    }
    if (this.taskListController) {
      await this.taskListController.selectTask(taskId);
    }
    if (this.taskController) {
      await this.taskController.setTaskId(taskId);
    }
    dispatchCustomEvent(this, "task-select", { detail: { taskId } });
  };

  /**
   * ブックマークトグルハンドラー
   *
   * @param {CustomEvent<{ taskId: number; bookmark: boolean }>} event
   * @memberof TaskList
   */
  public handleBookmarkToggle = async (
    event: CustomEvent<{ taskId: number; bookmark: boolean }>,
  ): Promise<void> => {
    const detail = event.detail;
    if (detail?.taskId === undefined) {
      return;
    }
    if (this.taskListController) {
      await this.taskListController.toggleBookmark(
        detail.taskId,
        detail.bookmark,
      );
    }
    dispatchCustomEvent(this, "bookmark-toggle", { detail });
  };

  /**
   * 指定したタグID配列に対応するタグレコード一覧を取得する
   */
  public getTaskTags(tagIds?: readonly number[]): TagRecord[] {
    if (!this.tagsController || !Array.isArray(tagIds) || tagIds.length === 0) {
      return [];
    }
    return this.tagsController.getTagsByIds(tagIds);
  }

  /**
   * 単一タスクアイテムの描画
   */
  public renderTaskItem = (task: TaskRecord): HTMLTemplateResult => {
    const counts =
      task.id !== undefined && this.taskListController
        ? this.taskListController.getTaskIssueCount(task.id)
        : { done: 0, total: 0 };
    return html`
      <task-list-item
        class="task-list__item"
        data-task-id=${task.id ?? ""}
        .task=${task}
        .labelName=${this.getLabelName(task.labelId)}
        .issuesDone=${counts.done}
        .issuesTotal=${counts.total}
        .issuesDueInfo=${counts.dueIconInfo}
        .tags=${this.getTaskTags(task.tagIds)}
        @task-select=${this.handleTaskSelect}
        @bookmark-toggle=${this.handleBookmarkToggle}
      ></task-list-item>
    `;
  };

  /**
   * リスト部（repeat 描画または空状態）を描画する
   */
  private renderList(): HTMLTemplateResult {
    const tasks = this.currentTasks;
    if (tasks.length === 0) {
      return html`
        <div class="task-list__list">
          <div class="task-list__empty">タスクがありません</div>
        </div>
      `;
    }

    return html`
      <div class="task-list__list">
        <div class="task-list__items">
          ${repeat(
            tasks,
            (task) => task.id ?? task,
            (task) => this.renderTaskItem(task),
          )}
        </div>
      </div>
    `;
  }

  override render(): HTMLTemplateResult {
    return html`
      <div class="task-list">
        ${this.renderHeader()} ${this.renderSearch()} ${this.renderList()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "task-list": TaskList;
  }
}
