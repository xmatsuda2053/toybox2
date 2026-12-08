import {
  html,
  unsafeCSS,
  type HTMLTemplateResult,
  type PropertyValues,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@shared/components/search-input";
import "@shared/components/datepicker-input";
import { dispatchCustomEvent, getCurrentFiscalYear } from "@shared/utils";
import type { SearchInputEventDetail } from "@shared/components/search-input";
import type { TaskStatusCode } from "@/types/domain/task-status.type";
import type { TaskTableDueFilter, TaskTableSortKey } from "@/types";
import {
  SubscriberElement,
  WithLabelsController,
  WithTaskTableController,
} from "@/utils/controller-consumers.mixin.js";
import { DEFAULT_TASK_TABLE_STATUS_CODES } from "@/utils/task-table.utils.js";
import "@/components/task/task-tag-bar.js";
import {
  renderSelectionFeedbackBar,
  renderTaskTableFilters,
  renderTaskTableHeader,
  renderTaskTableHeaderRow,
  renderTaskTableRow,
  type ActiveEditCell,
  type TagPopoverMode,
  type TaskTableEditableField,
  type TaskTableTemplatesParams,
} from "./task-table-pane.templates.js";
import styles from "./task-table-pane.scss?inline";

type ShadowHostElement = HTMLElement & {
  updateComplete?: Promise<boolean>;
  renderRoot?: ShadowRoot;
};

type PopoverTargetElement = HTMLElement & {
  open?: boolean;
  updateComplete?: Promise<boolean>;
  show?: () => Promise<void> | void;
};

/**
 * タスク一覧表示ペインコンポーネント (TaskTablePane)
 *
 * 一覧モード時（詳細未選択時）に Menu ペインの右側全幅へ表示され、
 * 複合フィルタ・列ソート・チェックボックス選択・タスク詳細遷移を提供する。
 */
@customElement("task-table-pane")
export class TaskTablePane extends WithLabelsController(
  WithTaskTableController(SubscriberElement),
) {
  public static override styles = unsafeCSS(styles);

  @property({ type: String, attribute: "data-theme" })
  public theme: string = "light";

  @state()
  public activeEditCell: ActiveEditCell | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    void this.taskTableController?.refresh();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.subscriber.unsubscribeAll();
  }

  override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has("activeEditCell") && this.activeEditCell) {
      void this.openActiveCellPopup(this.activeEditCell);
    }
  }

  private async openShadowPopover(
    hostSelector: string,
    popoverSelector: string,
    fallbackSelector?: string,
  ): Promise<void> {
    const host =
      this.renderRoot?.querySelector<ShadowHostElement>(hostSelector);
    if (!host) return;
    await host.updateComplete;
    let popover =
      host.renderRoot?.querySelector<PopoverTargetElement>(popoverSelector);
    if (!popover && fallbackSelector) {
      if (typeof requestAnimationFrame === "function") {
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
      }
      await host.updateComplete;
      popover =
        host.renderRoot?.querySelector<PopoverTargetElement>(popoverSelector) ??
        host.renderRoot?.querySelector<PopoverTargetElement>(fallbackSelector);
    }
    if (!popover) return;
    await popover.updateComplete;
    if (typeof popover.show === "function") {
      await popover.show();
    } else {
      popover.open = true;
    }
  }

  private async openActiveCellPopup(cell: ActiveEditCell): Promise<void> {
    if (cell.field === "dueDate") {
      await this.openShadowPopover(
        ".task-table-pane__due-input--active",
        "#calendar-popover",
      );
      return;
    }
    if (cell.field === "tags") {
      const selector =
        cell.tagPopoverMode === "overflow"
          ? ".task-tag-bar__overflow-popover"
          : ".task-tag-bar__add-popover";
      await this.openShadowPopover(
        ".task-table-pane__tag-bar--active",
        selector,
        ".task-tag-bar__add-popover",
      );
    }
  }

  private get hasLabels(): boolean {
    if (this.labelsController) {
      return (
        this.labelsController.hasLabels ??
        (this.labelsController.state?.length ?? 0) > 0
      );
    }
    return (this.taskTableController?.labels.length ?? 0) > 0;
  }

  public handleCreateTask = (): void => {
    if (!this.hasLabels) return;
    dispatchCustomEvent(this, "request-task-create");
  };

  public handleFiscalYearChange = async (value: string): Promise<void> => {
    const next = value === "all" ? "all" : Number(value);
    if (next !== "all" && Number.isNaN(next)) return;
    await this.taskTableController?.setFiscalYearFilter(next);
  };

  public handleKeywordChange = async (keyword: string): Promise<void> => {
    await this.taskTableController?.setKeywordFilter(keyword);
  };

  public handleStatusToggle = (statusCode: TaskStatusCode): void => {
    this.taskTableController?.toggleStatusFilter(statusCode);
  };

  public handleLabelChange = (value: string): void => {
    if (value === "all" || value === "uncategorized") {
      this.taskTableController?.setLabelFilter(value);
      return;
    }
    const num = Number(value);
    if (!Number.isNaN(num)) {
      this.taskTableController?.setLabelFilter(num);
    }
  };

  public handleTagChange = (value: string): void => {
    const next = value === "all" ? "all" : Number(value);
    if (next !== "all" && Number.isNaN(next)) return;
    this.taskTableController?.setTagFilter(next);
  };

  public handleDueChange = (value: string): void => {
    this.taskTableController?.setDueFilter(value as TaskTableDueFilter);
  };

  public handleResetFilters = async (): Promise<void> => {
    await this.taskTableController?.resetFilters();
  };

  public handleToggleSelectAll = (): void => {
    this.taskTableController?.toggleSelectAllFiltered();
  };

  public handleToggleRowSelect = (taskId: number): void => {
    this.taskTableController?.toggleRowSelection(taskId);
  };

  public handleClearSelection = (): void => {
    this.taskTableController?.clearSelection();
  };

  public handleSortClick = (key: TaskTableSortKey): void => {
    this.taskTableController?.toggleSort(key);
  };

  public handleBookmarkClick = async (
    event: MouseEvent,
    taskId: number,
  ): Promise<void> => {
    event.stopPropagation();
    await this.taskTableController?.toggleBookmark(taskId);
  };

  public handleOpenTask = (taskId: number): void => {
    this.taskTableController?.clearSelection();
    dispatchCustomEvent(this, "task-table-open-task", {
      detail: { taskId },
    });
  };

  public handleActivateCell = (
    taskId: number,
    field: TaskTableEditableField,
    tagPopoverMode: TagPopoverMode = "add",
  ): void => {
    this.activeEditCell =
      field === "tags" ? { taskId, field, tagPopoverMode } : { taskId, field };
  };

  public handleDeactivateCell = (): void => {
    this.activeEditCell = null;
  };

  public handleEditPopupAfterHide = (event: Event): void => {
    const origin =
      typeof event.composedPath === "function"
        ? (event.composedPath()[0] as HTMLElement | undefined)
        : (event.target as HTMLElement | undefined);
    const classList = origin?.classList;
    if (!classList) return;
    if (
      classList.contains("datepicker-popover") ||
      classList.contains("task-tag-bar__add-popover") ||
      classList.contains("task-tag-bar__overflow-popover")
    ) {
      this.activeEditCell = null;
    }
  };

  public handleRowStatusUpdate = async (
    taskId: number,
    statusCode: TaskStatusCode,
  ): Promise<void> => {
    this.activeEditCell = null;
    await this.taskTableController?.updateTaskStatus(taskId, statusCode);
  };

  public handleRowLabelUpdate = async (
    taskId: number,
    labelId: number,
  ): Promise<void> => {
    this.activeEditCell = null;
    await this.taskTableController?.updateTaskLabel(taskId, labelId);
  };

  public handleRowDueDateUpdate = async (
    taskId: number,
    date: Date | null,
  ): Promise<void> => {
    this.activeEditCell = null;
    if (!date) return;
    await this.taskTableController?.updateTaskDueDate(taskId, date);
  };

  public handleRowTagsUpdate = async (
    taskId: number,
    tagIds: number[],
  ): Promise<void> => {
    await this.taskTableController?.updateTaskTags(taskId, tagIds);
  };

  private readSelectValue(event: Event): string {
    const target = event.target as HTMLElement & { value?: string };
    return target?.value ?? "";
  }

  private buildToolbarCallbacks() {
    return {
      onCreateTask: this.handleCreateTask,
      onKeywordInput: (e: CustomEvent<SearchInputEventDetail>) => {
        void this.handleKeywordChange(e.detail?.keyword ?? "");
      },
      onFiscalYearSelectChange: (e: Event) => {
        void this.handleFiscalYearChange(this.readSelectValue(e));
      },
      onStatusToggle: (statusCode: TaskStatusCode) => {
        this.handleStatusToggle(statusCode);
      },
      onLabelSelectChange: (e: Event) => {
        this.handleLabelChange(this.readSelectValue(e));
      },
      onTagSelectChange: (e: Event) => {
        this.handleTagChange(this.readSelectValue(e));
      },
      onDueSelectChange: (e: Event) => {
        this.handleDueChange(this.readSelectValue(e));
      },
      onResetFilters: () => {
        void this.handleResetFilters();
      },
      onToggleSelectAll: this.handleToggleSelectAll,
      onClearSelection: this.handleClearSelection,
      onSortClick: this.handleSortClick,
    };
  }

  private buildRowCallbacks() {
    return {
      onToggleRowSelect: (id: number) => {
        this.handleToggleRowSelect(id);
      },
      onBookmarkClick: (e: MouseEvent, id: number) => {
        void this.handleBookmarkClick(e, id);
      },
      onOpenTask: this.handleOpenTask,
      onActivateCell: this.handleActivateCell,
      onDeactivateCell: this.handleDeactivateCell,
      onEditPopupAfterHide: this.handleEditPopupAfterHide,
      onRowStatusUpdate: (id: number, statusCode: TaskStatusCode) => {
        void this.handleRowStatusUpdate(id, statusCode);
      },
      onRowLabelUpdate: (id: number, labelId: number) => {
        void this.handleRowLabelUpdate(id, labelId);
      },
      onRowDueDateUpdate: (id: number, date: Date | null) => {
        void this.handleRowDueDateUpdate(id, date);
      },
      onRowTagsUpdate: (id: number, tagIds: number[]) => {
        void this.handleRowTagsUpdate(id, tagIds);
      },
    };
  }

  private buildTemplateParams(): TaskTableTemplatesParams {
    const ctrl = this.taskTableController;
    return {
      rows: ctrl?.rows ?? [],
      labels: ctrl?.labels ?? [],
      tags: ctrl?.tags ?? [],
      availableFiscalYears: ctrl?.availableFiscalYears ?? [],
      filter: ctrl?.filter ?? {
        fiscalYear: getCurrentFiscalYear(),
        keyword: "",
        statusCodes: [...DEFAULT_TASK_TABLE_STATUS_CODES],
        labelId: "all",
        tagId: "all",
        dueFilter: "all",
      },
      sort: ctrl?.sort ?? { key: "dueDate", direction: "asc" },
      selectedIds: ctrl?.selectedIds ?? new Set<number>(),
      selectedCount: ctrl?.selectedCount ?? 0,
      isAllFilteredSelected: ctrl?.isAllFilteredSelected ?? false,
      isSomeFilteredSelected: ctrl?.isSomeFilteredSelected ?? false,
      hasLabels: this.hasLabels,
      activeEditCell: this.activeEditCell,
      ...this.buildToolbarCallbacks(),
      ...this.buildRowCallbacks(),
    };
  }

  private renderTableBody(
    params: TaskTableTemplatesParams,
  ): HTMLTemplateResult {
    if (params.rows.length === 0) {
      return html`
        <div class="task-table-pane__empty">
          <span>該当するタスクがありません</span>
        </div>
      `;
    }

    return html`
      <div class="task-table-pane__table-wrapper">
        <table class="task-table-pane__table">
          ${renderTaskTableHeaderRow(params)}
          <tbody class="task-table-pane__tbody">
            ${repeat(
              params.rows,
              (row) => row.task.id ?? row,
              (row) => renderTaskTableRow(row, params),
            )}
          </tbody>
        </table>
      </div>
    `;
  }

  public override render(): HTMLTemplateResult {
    const params = this.buildTemplateParams();
    return html`
      <div class="task-table-pane">
        ${renderTaskTableHeader(params)} ${renderTaskTableFilters(params)}
        ${renderSelectionFeedbackBar(params)} ${this.renderTableBody(params)}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "task-table-pane": TaskTablePane;
  }
}
