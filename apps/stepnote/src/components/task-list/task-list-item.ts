import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type HTMLTemplateResult,
} from "lit";
import { customElement, property } from "lit/decorators.js";
import { format, dispatchCustomEvent } from "@shared/utils";
import type { TaskRecord } from "@/db/models/task.model";
import type { TagRecord } from "@/db/models/tag.model";
import {
  resolveWaTagVariant,
  splitVisibleAndOverflowTags,
} from "@/utils/tag.utils";
import {
  getTaskDueIconInfo,
  type TaskDueIconInfo,
} from "@/utils/task-due.utils";
import taskListItemStyles from "./task-list-item.scss?inline";

/**
 * タスク一覧アイテム（カード）コンポーネント (TaskListItem)
 *
 * Task List ペインの仮想スクロール内に描画される単一タスクカード。
 * 2行構成（1行目: ステータス・タスク名・Issue進捗、2行目: ブックマーク・期限・ラベル名）
 * のレイアウトを提供し、選択やブックマークのトグル操作を管理する。
 *
 * @export
 * @class TaskListItem
 * @extends {LitElement}
 */
@customElement("task-list-item")
export class TaskListItem extends LitElement {
  public static override styles = unsafeCSS(taskListItemStyles);

  /**
   * 表示対象のタスクレコード
   *
   * @type {TaskRecord}
   * @memberof TaskListItem
   */
  @property({ type: Object })
  public task?: TaskRecord;

  /**
   * 所属ラベル名
   *
   * @type {string}
   * @memberof TaskListItem
   */
  @property({ type: String })
  public labelName: string = "";

  /**
   * 完了Issue数
   *
   * @type {number}
   * @memberof TaskListItem
   */
  @property({ type: Number })
  public issuesDone: number = 0;

  /**
   * 総Issue数
   *
   * @type {number}
   * @memberof TaskListItem
   */
  @property({ type: Number })
  public issuesTotal: number = 0;

  /**
   * 紐づく未完了Issueの最優先期限アイコン情報
   *
   * @type {TaskDueIconInfo | null}
   * @memberof TaskListItem
   */
  @property({ type: Object })
  public issuesDueInfo?: TaskDueIconInfo | null;

  /**
   * タスクに付与されたタグ一覧
   *
   * @type {TagRecord[]}
   * @memberof TaskListItem
   */
  @property({ type: Array })
  public tags: TagRecord[] = [];

  /**
   * カード本体クリックハンドラー（タスク選択）
   */
  public handleCardClick = (): void => {
    if (this.task?.id !== undefined) {
      dispatchCustomEvent(this, "task-select", {
        detail: { taskId: this.task.id },
      });
    }
  };

  /**
   * ブックマークボタントグルハンドラー
   *
   * @param {MouseEvent} event
   */
  public handleBookmarkClick = (event: MouseEvent): void => {
    event.stopPropagation();
    if (this.task?.id !== undefined) {
      dispatchCustomEvent(this, "bookmark-toggle", {
        detail: { taskId: this.task.id, bookmark: Boolean(this.task.bookmark) },
      });
    }
  };

  /**
   * ステータスコードに応じたアイコン名を取得する
   */
  private getStatusIconName(): string {
    const code = this.task?.statusCode ?? 0;
    switch (code) {
      case 9:
        return "circle-check-solid-full";
      case 5:
        return "circle-play-solid-full";
      case 0:
      default:
        return "circle-stop-solid-full";
    }
  }

  /**
   * ステータスコードに応じた修飾子クラス名を取得する
   */
  private getStatusModifierClass(): string {
    const code = this.task?.statusCode ?? 0;
    switch (code) {
      case 9:
        return "task-list-item__status-icon--done";
      case 5:
        return "task-list-item__status-icon--progress";
      case 0:
      default:
        return "task-list-item__status-icon--pending";
    }
  }

  /**
   * 期限の状態に応じたアイコン名を取得する
   */
  private getDueIconName(): string {
    if (!this.task?.dueDate || this.task.statusCode === 9) {
      return "calendar-solid-full";
    }
    const dueInfo = getTaskDueIconInfo(this.task.dueDate);
    return dueInfo?.icon ?? "calendar-solid-full";
  }

  /**
   * 期限の状態に応じた修飾子クラス名を取得する
   */
  private getDueModifierClass(): string {
    if (!this.task?.dueDate || this.task.statusCode === 9) {
      return "";
    }
    const dueInfo = getTaskDueIconInfo(this.task.dueDate);
    return dueInfo ? `task-list-item__due-icon--${dueInfo.status}` : "";
  }

  /**
   * yy-MM-dd 形式でフォーマットされた期限日を取得する
   */
  private getFormattedDueDate(): string {
    if (!this.task?.dueDate) {
      return "";
    }
    const fullDate = format(new Date(this.task.dueDate), "yyyy-MM-dd");
    return fullDate.slice(2);
  }

  /**
   * 1行目: ステータスアイコン、タスク名、Issue進捗を描画する
   */
  private renderHeaderRow(): HTMLTemplateResult {
    const task = this.task;
    const statusIcon = this.getStatusIconName();
    const statusModifier = this.getStatusModifierClass();

    return html`
      <div class="task-list-item__row task-list-item__row--header">
        <wa-icon
          class="task-list-item__status-icon ${statusModifier}"
          library="my-icons"
          name=${statusIcon}
        ></wa-icon>
        <span class="task-list-item__title" title=${task?.name ?? ""}>
          ${task?.name ?? ""}
        </span>
        <span class="task-list-item__issues-progress">
          ${
            this.issuesDueInfo
              ? html`<wa-icon
                  class="task-list-item__issues-due-icon task-list-item__issues-due-icon--${this.issuesDueInfo.status}"
                  library="my-icons"
                  name=${this.issuesDueInfo.icon}
                ></wa-icon>`
              : null
          }
          ${this.issuesDone}/${this.issuesTotal}
        </span>
      </div>
    `;
  }

  /**
   * 2行目: ブックマークボタン、期限日および期限状態、所属ラベルを描画する
   */
  private renderMetaRow(): HTMLTemplateResult {
    const task = this.task;
    const isBookmarked = Boolean(task?.bookmark);
    const labelText = this.labelName.trim() || "未分類";
    const dueIcon = this.getDueIconName();
    const dueModifier = this.getDueModifierClass();
    const dueDateStr = this.getFormattedDueDate();

    return html`
      <div class="task-list-item__row task-list-item__row--meta">
        <button
          type="button"
          class="task-list-item__btn-bookmark ${
            isBookmarked ? "task-list-item__btn-bookmark--active" : ""
          }"
          title=${isBookmarked ? "ブックマーク解除" : "ブックマーク追加"}
          @click=${this.handleBookmarkClick}
        >
          <wa-icon
            class="task-list-item__bookmark-icon ${
              isBookmarked ? "task-list-item__bookmark-icon--active" : ""
            }"
            library="my-icons"
            name="bookmark-solid-full"
          ></wa-icon>
        </button>

        <wa-divider
          orientation="vertical"
          class="task-list-item__divider"
        ></wa-divider>

        <wa-icon
          class="task-list-item__due-icon ${dueModifier}"
          library="my-icons"
          name=${dueIcon}
        ></wa-icon>
        <span class="task-list-item__due-date">${dueDateStr}</span>

        <wa-divider
          orientation="vertical"
          class="task-list-item__divider"
        ></wa-divider>

        <span class="task-list-item__label" title=${labelText}>
          ${labelText}
        </span>
      </div>
    `;
  }

  /**
   * 3行目: タグ一覧（タグ設定時のみ描画・1行固定・溢れ時は +N 省略表示）を描画する
   */
  private renderTagsRow(): HTMLTemplateResult | typeof nothing {
    const { visibleTags, hiddenCount } = splitVisibleAndOverflowTags(this.tags);
    if (visibleTags.length === 0 && hiddenCount === 0) {
      return nothing;
    }

    return html`
      <div class="task-list-item__row task-list-item__row--tags">
        ${visibleTags.map(
          (tag) => html`
            <wa-tag
              class="task-list-item__tag stepnote-tag stepnote-tag--${tag.variant}"
              size="xs"
              pill
              appearance="filled"
              variant=${resolveWaTagVariant(tag.variant)}
              title=${tag.description || tag.name}
            >
              ${tag.name}
            </wa-tag>
          `,
        )}
        ${
          hiddenCount > 0
            ? html`
                <wa-tag
                  class="task-list-item__tags-overflow stepnote-tag stepnote-tag--neutral"
                  size="xs"
                  pill
                  appearance="filled"
                  variant="neutral"
                >
                  +${hiddenCount}
                </wa-tag>
              `
            : null
        }
      </div>
    `;
  }

  override render(): HTMLTemplateResult {
    const isSelected = Boolean(this.task?.selected);

    return html`
      <div
        class="task-list-item ${isSelected ? "task-list-item--selected" : ""}"
        role="button"
        tabindex="0"
        @click=${this.handleCardClick}
      >
        ${this.renderHeaderRow()} ${this.renderMetaRow()}
        ${this.renderTagsRow()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "task-list-item": TaskListItem;
  }
}
