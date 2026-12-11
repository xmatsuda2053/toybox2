import {
  html,
  unsafeCSS,
  type HTMLTemplateResult,
  type PropertyValues,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import "@shared/components/datepicker-input";
import "@shared/components/markdown";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import type { MarkdownDisplayMode } from "@shared/components/markdown";
import { debounce, format } from "@shared/utils";
import type { Contact } from "@/types";
import { taskContext } from "@/contexts/index.js";
import type { TaskController } from "@/controllers/task.controller.js";
import {
  SubscriberElement,
  WithTaskController,
} from "@/utils/controller-consumers.mixin.js";
import { getTaskDueIconInfo } from "@/utils/task-due.utils.js";
import "./task-contact.js";
import styles from "./task-summary.scss?inline";

/**
 * Summary タブコンポーネント (TaskSummary)
 *
 * タスクの主要情報（タスク名、期日、関係者、詳細説明）の表示およびインライン編集を提供する。
 *
 * @export
 * @class TaskSummary
 * @extends {WithTaskController(SubscriberElement)}
 */
@customElement("task-summary")
export class TaskSummary extends WithTaskController(SubscriberElement) {
  public static styles = unsafeCSS(styles);

  /**
   * カラーテーマ ("light" | "dark")
   */
  @property({ type: String, attribute: "data-theme" })
  public theme: string = "light";

  /**
   * Markdown 詳細説明の表示モード
   */
  @state()
  public descriptionMode: MarkdownDisplayMode = "edit";

  /**
   * 関係者アコーディオン（2件目以降）の展開状態
   */
  @state()
  public isContactsExpanded: boolean = false;

  private _lastTaskId?: number;

  private debouncedUpdateName = debounce((name: string) => {
    if (this.taskController?.state?.name === name) {
      return;
    }
    this.taskController?.updateSummary({ name });
  }, 300);

  private debouncedUpdateDescription = debounce((description: string) => {
    if (this.taskController?.state?.description === description) {
      return;
    }
    this.taskController?.updateSummary({ description });
  }, 300);

  @consume({ context: taskContext, subscribe: true })
  @property({ attribute: false })
  public override set taskController(controller: TaskController | undefined) {
    super.taskController = controller;
    this.syncDescriptionMode();
  }

  public override get taskController(): TaskController | undefined {
    return super.taskController;
  }

  /**
   * 詳細説明の有無に応じて表示モード（edit / preview）を同期する。
   */
  public syncDescriptionMode(): void {
    const task = this.taskController?.state;
    if (!task) {
      this.descriptionMode = "edit";
      this.isContactsExpanded = false;
      this._lastTaskId = undefined;
      return;
    }

    if (this._lastTaskId !== task.id) {
      this._lastTaskId = task.id;
      this.isContactsExpanded = false;
      const desc = task.description ?? "";
      this.descriptionMode = desc.trim() !== "" ? "preview" : "edit";
    }
  }

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    this.syncDescriptionMode();
  }

  public override disconnectedCallback(): void {
    this.debouncedUpdateName.cancel();
    this.debouncedUpdateDescription.cancel();
    super.disconnectedCallback();
  }

  /**
   * タスク名入力ハンドラー
   */
  public handleNameInput = (name: string): void => {
    if (this.taskController?.state?.name === name) {
      return;
    }
    this.debouncedUpdateName(name);
  };

  /**
   * 期限日変更ハンドラー
   */
  public handleDueDateChange = (dueDate: Date | null): void => {
    if (!dueDate) return;
    this.taskController?.updateSummary({ dueDate });
  };

  /**
   * 関係者一覧変更ハンドラー
   */
  public handleContactsChange = (contacts: Contact[]): void => {
    if (contacts.length <= 1) {
      this.isContactsExpanded = false;
    }
    this.taskController?.updateSummary({ contacts });
  };

  /**
   * 関係者アコーディオン開閉変更ハンドラー
   */
  public handleContactsExpandedChange = (expanded: boolean): void => {
    this.isContactsExpanded = expanded;
  };

  /**
   * 関係者追加ハンドラー
   */
  public handleAddContact = (): void => {
    const currentContacts = this.taskController?.state?.contacts ?? [];
    const nextContacts: Contact[] = [
      ...currentContacts,
      { div: "", name: "", tel: "" },
    ];
    if (nextContacts.length > 1) {
      this.isContactsExpanded = true;
    }
    this.taskController?.updateSummary({ contacts: nextContacts });
  };

  /**
   * 詳細説明変更ハンドラー
   */
  public handleDescriptionChange = (description: string): void => {
    if (this.taskController?.state?.description === description) {
      return;
    }
    this.debouncedUpdateDescription(description);
  };

  /**
   * タスクの期限情報（アイコン名および修飾クラス）を取得する
   */
  private getTaskDueDisplay(): { icon: string; modifierClass: string } {
    const task = this.taskController?.state;
    if (!task?.dueDate || task.statusCode === 9) {
      return { icon: "calendar-solid-full", modifierClass: "" };
    }
    const dueInfo = getTaskDueIconInfo(task.dueDate);
    if (!dueInfo) {
      return { icon: "calendar-solid-full", modifierClass: "" };
    }
    return {
      icon: dueInfo.icon,
      modifierClass: `task-summary__due-date--${dueInfo.status}`,
    };
  }

  /**
   * タスク名フィールドの描画
   */
  private renderNameField(): HTMLTemplateResult {
    const task = this.taskController?.state;
    return html`
      <div class="task-summary__field">
        <label class="task-summary__label">タスク名</label>
        <div class="task-summary__control">
          <wa-input
            class="task-summary__name-input"
            size="s"
            placeholder="タスク名を入力..."
            .value=${task?.name ?? ""}
            @input=${(e: Event) =>
              this.handleNameInput((e.target as HTMLInputElement).value)}
          >
            <wa-icon
              slot="start"
              library="my-icons"
              name="note-sticky-solid-full"
              class="task-summary__name-icon"
            ></wa-icon>
          </wa-input>
        </div>
      </div>
    `;
  }

  /**
   * 期限日フィールドの描画
   */
  private renderDueDateField(): HTMLTemplateResult {
    const task = this.taskController?.state;
    const formattedDueDate = task?.dueDate
      ? format(new Date(task.dueDate), "yyyy-MM-dd")
      : "";
    const { icon, modifierClass } = this.getTaskDueDisplay();
    const className = modifierClass
      ? `task-summary__due-date ${modifierClass}`
      : "task-summary__due-date";

    return html`
      <div class="task-summary__field">
        <label class="task-summary__label">期限日</label>
        <div class="task-summary__control">
          <datepicker-input
            class="${className}"
            size="s"
            icon="${icon}"
            .value=${formattedDueDate}
            @datepicker-change=${(
              e: CustomEvent<DatePickerChangeEventDetail>,
            ) => this.handleDueDateChange(e.detail.date)}
          ></datepicker-input>
        </div>
      </div>
    `;
  }

  /**
   * 関係者フィールドの描画
   */
  private renderContactsField(): HTMLTemplateResult {
    const task = this.taskController?.state;
    return html`
      <div class="task-summary__field">
        <label class="task-summary__label task-summary__label--contacts">
          <span>関係者</span>
          <wa-icon
            class="task-summary__btn-add-contact"
            library="my-icons"
            name="circle-plus"
            aria-label="関係者を追加"
            role="button"
            tabindex="0"
            @click=${this.handleAddContact}
            @keydown=${(e: KeyboardEvent) =>
              (e.key === "Enter" || e.key === " ") && this.handleAddContact()}
          ></wa-icon>
        </label>
        <div class="task-summary__control">
          <task-contact
            class="task-summary__contacts"
            .contacts=${task?.contacts ?? []}
            .taskId=${task?.id}
            .expanded=${this.isContactsExpanded}
            @contacts-change=${(e: CustomEvent<{ contacts: Contact[] }>) =>
              this.handleContactsChange(e.detail.contacts)}
            @expanded-change=${(e: CustomEvent<{ expanded: boolean }>) =>
              this.handleContactsExpandedChange(e.detail.expanded)}
          ></task-contact>
        </div>
      </div>
    `;
  }

  /**
   * 詳細説明（Markdown）フィールドの描画
   */
  private renderDescriptionField(): HTMLTemplateResult {
    const task = this.taskController?.state;
    const themeMode = this.theme === "dark" ? "dark" : "light";
    return html`
      <div class="task-summary__field task-summary__field--description">
        <markdown-editor-preview
          class="task-summary__description"
          .titleText=${"概要"}
          .value=${task?.description ?? ""}
          .mode=${this.descriptionMode}
          .themeMode=${themeMode}
          .darkTheme=${"soft"}
          @markdown-change=${(e: CustomEvent<{ value: string }>) =>
            this.handleDescriptionChange(e.detail.value)}
        ></markdown-editor-preview>
      </div>
    `;
  }

  /**
   * 空状態の描画
   */
  private renderEmptyState(): HTMLTemplateResult {
    return html`
      <div class="task-summary task-summary--empty">
        <span>タスクが選択されていません</span>
      </div>
    `;
  }

  /**
   * メインレンダリング
   */
  public render(): HTMLTemplateResult {
    if (!this.taskController?.state) {
      return this.renderEmptyState();
    }

    return html`
      <div class="task-summary">
        ${this.renderNameField()} ${this.renderDueDateField()}
        ${this.renderContactsField()} ${this.renderDescriptionField()}
      </div>
    `;
  }
}
