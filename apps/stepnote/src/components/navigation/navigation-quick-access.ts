import { unsafeCSS, html, type HTMLTemplateResult, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { QuickAccessTaskCounts } from "@/types/view/navigation-view.type.js";
import {
  SubscriberElement,
  WithLabelsController,
  WithLayoutUIController,
  WithQuickAccessController,
  WithTaskListController,
} from "@/utils/controller-consumers.mixin.js";
import {
  renderQuickAccessContent,
  renderQuickAccessHeader,
} from "./navigation-quick-access.templates.js";
import quickAccessStyles from "./navigation-quick-access.scss?inline";

/**
 * Quick Access コンポーネント (NavigationQuickAccess)
 *
 * Navigation ペイン上部に配置され、タスク一覧の各種絞り込み条件（ブックマーク、未分類、
 * 期限切れ/当日/間近、完了/対応中/開始待ち）をトグル制御する。
 * タイトル部に開閉トグルボタンを備え、アコーディオンアニメーションによる折りたたみが可能。
 */
@customElement("navigation-quick-access")
export class NavigationQuickAccess extends WithLayoutUIController(
  WithQuickAccessController(
    WithTaskListController(WithLabelsController(SubscriberElement)),
  ),
) {
  public static override styles = unsafeCSS(quickAccessStyles);

  private _taskCounts?: QuickAccessTaskCounts;

  /**
   * 外部から注入されるタスク件数（View Props）
   * 明示的な指定がない場合は TaskListController の quickAccessTaskCounts を参照する。
   */
  @property({ attribute: false })
  public get taskCounts(): QuickAccessTaskCounts {
    return (
      this._taskCounts ?? this.taskListController?.quickAccessTaskCounts ?? {}
    );
  }

  public set taskCounts(counts: QuickAccessTaskCounts) {
    this._taskCounts = counts;
    this.requestUpdate();
  }

  /** QUICK ACCESS の開閉トグルボタン押下ハンドラー */
  public handleToggleQuickAccess = (): void => {
    this.layoutUIController?.toggleQuickAccess();
  };

  /** 「ブックマーク」フィルターボタン押下ハンドラー */
  public handleToggleBookmark = (): void => {
    this.quickAccessController?.toggleBookmarkSelected();
  };

  /** 「未分類」フィルターボタン押下ハンドラー */
  public handleToggleUncategorized = (): void => {
    this.quickAccessController?.toggleUncategorizedSelected();
  };

  /**
   * 期限系フィルターを排他トグルし、有効化時に選択中ラベルを自動解除する共通ヘルパー
   */
  private async toggleDueFilterWithLabelClear(
    isCurrentlySelected: boolean | undefined,
    toggle: (() => Promise<void>) | undefined,
  ): Promise<void> {
    const isSelecting = !isCurrentlySelected;
    await toggle?.();
    if (isSelecting) {
      await this.labelsController?.clearAllSelected();
    }
  }

  /** 「期限切れ」フィルターボタン押下ハンドラー */
  public handleToggleOverdue = async (): Promise<void> => {
    await this.toggleDueFilterWithLabelClear(
      this.quickAccessController?.state?.isOverdueSelected,
      this.quickAccessController?.toggleOverdueSelected,
    );
  };

  /** 「期限当日」フィルターボタン押下ハンドラー */
  public handleToggleAsap = async (): Promise<void> => {
    await this.toggleDueFilterWithLabelClear(
      this.quickAccessController?.state?.isAsapSelected,
      this.quickAccessController?.toggleAsapSelected,
    );
  };

  /** 「期限間近」フィルターボタン押下ハンドラー */
  public handleToggleUpcoming = async (): Promise<void> => {
    await this.toggleDueFilterWithLabelClear(
      this.quickAccessController?.state?.isUpcomingSelected,
      this.quickAccessController?.toggleUpcomingSelected,
    );
  };

  /** 「完了」フィルターボタン押下ハンドラー */
  public handleToggleDone = (): void => {
    this.quickAccessController?.toggleDoneSelected();
  };

  /** 「対応中」フィルターボタン押下ハンドラー */
  public handleToggleProgress = (): void => {
    this.quickAccessController?.toggleProgressSelected();
  };

  /** 「開始待ち」フィルターボタン押下ハンドラー */
  public handleTogglePending = (): void => {
    this.quickAccessController?.togglePendingSelected();
  };

  override render(): HTMLTemplateResult | typeof nothing {
    const isOpen = this.layoutUIController?.state.isQuickAccessOpen ?? true;
    const toggleLabel = isOpen ? "Close" : "Expand";

    return html`
      <div class="quick-access">
        ${renderQuickAccessHeader({
          isOpen,
          toggleLabel,
          onToggle: this.handleToggleQuickAccess,
        })}
        ${renderQuickAccessContent({
          isOpen,
          qaState: this.quickAccessController?.state,
          taskCounts: this.taskCounts,
          handlers: {
            bookmark: this.handleToggleBookmark,
            uncategorized: this.handleToggleUncategorized,
            overdue: this.handleToggleOverdue,
            asap: this.handleToggleAsap,
            upcoming: this.handleToggleUpcoming,
            done: this.handleToggleDone,
            progress: this.handleToggleProgress,
            pending: this.handleTogglePending,
          },
        })}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "navigation-quick-access": NavigationQuickAccess;
  }
}
