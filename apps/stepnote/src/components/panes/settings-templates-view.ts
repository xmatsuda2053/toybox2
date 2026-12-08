import { html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@shared/components/markdown";
import type { MarkdownDisplayMode } from "@shared/components/markdown";
import {
  SubscriberElement,
  WithTaskTemplateController,
} from "@/utils/controller-consumers.mixin.js";
import {
  reorderTemplateIssues,
  isTemplateDirty,
} from "@/utils/task-template.utils.js";
import type {
  TaskTemplateRecord,
  TaskTemplateIssue,
} from "@/db/models/template.model.js";
import {
  renderTemplateDetailForm,
  renderTemplateDetailPane,
  renderTemplateIssueDetail,
  renderTemplateIssueMasterItem,
  renderTemplateIssueMasterPane,
  renderTemplateIssueMenuItems,
  renderTemplateMasterPane,
} from "./settings-templates-view.templates.js";
import styles from "./settings-templates-view.scss?inline";

/**
 * 設定画面用テンプレート管理コンポーネント (SettingsTemplatesView)
 *
 * タスクテンプレートの一覧表示、新規作成・編集・複製・削除、
 * およびテンプレートに紐づくIssueの順序管理・本文編集・期日設定を提供する。
 */
@customElement("settings-templates-view")
export class SettingsTemplatesView extends WithTaskTemplateController(
  SubscriberElement,
) {
  public static override styles = unsafeCSS(styles);

  /** カラーテーマ ("light" | "dark") */
  @property({ type: String, attribute: "data-theme" })
  public theme: string = "light";

  /** 編集中のテンプレートID（未選択時 undefined） */
  @state()
  public editingTemplateId?: number;

  /** フォーム状態: テンプレート名 */
  @state()
  public formName: string = "";

  /** フォーム状態: 概要（Markdown） */
  @state()
  public formDescription: string = "";

  /** 概要Markdownの表示モード */
  @state()
  public descMode: MarkdownDisplayMode = "edit";

  /** フォーム状態: Issue一覧 */
  @state()
  public formIssues: TaskTemplateIssue[] = [];

  /** 選択中Issueのインデックス */
  @state()
  public selectedIssueIndex: number = 0;

  /** Issue本文Markdownの表示モード */
  @state()
  public issueDescMode: MarkdownDisplayMode = "edit";

  /** 新規作成中フラグ */
  @state()
  public isCreatingNew: boolean = false;

  /** 編集元テンプレート（未保存判定用） */
  @state()
  public originalTemplate?: TaskTemplateRecord;

  /**
   * フォームに入力・編集された内容に変更（未保存差分）があるかどうか
   */
  public get isDirty(): boolean {
    const original =
      this.originalTemplate ??
      this.taskTemplateController?.state.find(
        (t) => t.id === this.editingTemplateId,
      );
    return isTemplateDirty(
      {
        name: this.formName,
        description: this.formDescription,
        issues: this.formIssues,
      },
      original,
    );
  }

  /**
   * テンプレートを選択して編集を開始する
   */
  public selectTemplate(template: TaskTemplateRecord): void {
    this.editingTemplateId = template.id;
    this.originalTemplate = template;
    this.formName = template.name;
    this.formDescription = template.description;
    this.descMode = template.description?.trim() ? "preview" : "edit";
    this.formIssues = (template.issues ?? []).map((issue) => ({ ...issue }));
    this.selectedIssueIndex = 0;
    this.issueDescMode = "edit";
    this.isCreatingNew = false;
  }

  /**
   * 編集対象のIssueを選択する
   */
  public selectIssue = (index: number): void => {
    this.selectedIssueIndex = index;
    this.issueDescMode = "edit";
  };

  /**
   * 新規テンプレート作成フォームを開始する
   */
  public startNewTemplate = (): void => {
    this.editingTemplateId = undefined;
    this.originalTemplate = undefined;
    this.formName = "";
    this.formDescription = "";
    this.descMode = "edit";
    this.formIssues = [];
    this.selectedIssueIndex = 0;
    this.issueDescMode = "edit";
    this.isCreatingNew = true;
  };

  /**
   * テンプレートの保存ハンドラー
   */
  public handleSave = async (): Promise<void> => {
    if (!this.formName.trim() || !this.taskTemplateController) {
      return;
    }

    const payload = {
      name: this.formName.trim(),
      description: this.formDescription,
      issues: this.formIssues,
    };

    if (this.isCreatingNew || this.editingTemplateId === undefined) {
      const newId = await this.taskTemplateController.createTemplate(payload);
      this.editingTemplateId = newId;
      this.isCreatingNew = false;
      this.originalTemplate = { id: newId, ...payload };
    } else {
      await this.taskTemplateController.updateTemplate(
        this.editingTemplateId,
        payload,
      );
      this.originalTemplate = { id: this.editingTemplateId, ...payload };
    }
  };

  /**
   * テンプレート複製ハンドラー
   */
  public handleClone = async (id: number): Promise<void> => {
    if (!this.taskTemplateController) return;
    const clonedId = await this.taskTemplateController.cloneTemplate(id);
    const cloned = this.taskTemplateController.state.find(
      (t) => t.id === clonedId,
    );
    if (cloned) {
      this.selectTemplate(cloned);
    }
  };

  /**
   * テンプレート削除ハンドラー
   */
  public handleDelete = async (id: number): Promise<void> => {
    if (!this.taskTemplateController) return;
    await this.taskTemplateController.deleteTemplate(id);
    if (this.editingTemplateId === id) {
      this.editingTemplateId = undefined;
      this.isCreatingNew = false;
    }
  };

  /**
   * テンプレートメニュー操作ハンドラー
   */
  public handleMenuSelect = async (
    action: string,
    id: number,
  ): Promise<void> => {
    if (action === "clone") {
      await this.handleClone(id);
    } else if (action === "delete") {
      await this.handleDelete(id);
    }
  };

  /** 新規Issueを生成して末尾へ追加する */
  public addIssue = (): void => {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `tpl-iss-${Date.now()}-${Math.random()}`;
    this.formIssues = [
      ...this.formIssues,
      {
        id,
        order: this.formIssues.length + 1,
        value: "### New Issue",
        dayOffset: undefined,
      },
    ];
    this.selectedIssueIndex = this.formIssues.length - 1;
    this.issueDescMode = "edit";
  };

  /** 指定インデックスのIssueを削除し選択位置を調整する */
  public removeIssue = (index: number): void => {
    this.formIssues = this.formIssues
      .filter((_, idx) => idx !== index)
      .map((iss, idx) => ({ ...iss, order: idx + 1 }));
    this.selectedIssueIndex = Math.min(
      this.selectedIssueIndex,
      Math.max(0, this.formIssues.length - 1),
    );
  };

  /** 指定インデックスのIssueを上下に移動する */
  private moveIssue(index: number, delta: -1 | 1): void {
    const nextIndex = index + delta;
    this.formIssues = reorderTemplateIssues(this.formIssues, index, nextIndex);
    if (this.selectedIssueIndex === index) {
      this.selectedIssueIndex = nextIndex;
    } else if (this.selectedIssueIndex === nextIndex) {
      this.selectedIssueIndex = index;
    }
  }

  public moveIssueUp = (index: number): void => this.moveIssue(index, -1);
  public moveIssueDown = (index: number): void => this.moveIssue(index, 1);

  public handleIssueMenuSelect = (action: string, index: number): void => {
    if (action === "move-up") this.moveIssueUp(index);
    else if (action === "move-down") this.moveIssueDown(index);
    else if (action === "delete") this.removeIssue(index);
  };

  public handleIssueItemKeyDown = (e: KeyboardEvent, index: number): void => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      this.selectIssue(index);
    }
  };

  private updateIssueAt(
    index: number,
    patch: Partial<TaskTemplateIssue>,
  ): void {
    this.formIssues = this.formIssues.map((iss, idx) =>
      idx === index ? { ...iss, ...patch } : iss,
    );
  }

  public handleIssueValueChange = (index: number, value: string): void =>
    this.updateIssueAt(index, { value });

  public handleIssueOffsetChange = (
    index: number,
    dayOffset: number | undefined,
  ): void => this.updateIssueAt(index, { dayOffset });

  public handleToggleOffsetEnabled = (index: number, enabled: boolean): void =>
    this.updateIssueAt(index, { dayOffset: enabled ? 0 : undefined });

  public handleMasterItemKeyDown = (
    e: KeyboardEvent,
    template: TaskTemplateRecord,
  ): void => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      this.selectTemplate(template);
    }
  };

  /**
   * Issueドロップダウンメニューの描画
   */
  private renderIssueItemDropdown(
    index: number,
    isFirst: boolean,
    isLast: boolean,
  ): HTMLTemplateResult {
    return html`
      <wa-dropdown
        class="settings-templates-view__issue-dropdown"
        placement="bottom-end"
        @click=${(e: MouseEvent) => e.stopPropagation()}
        @wa-select=${(e: CustomEvent<{ item: { value: string } }>) => {
          e.stopPropagation();
          this.handleIssueMenuSelect(e.detail.item.value, index);
        }}
      >
        <wa-button
          slot="trigger"
          class="settings-templates-view__btn-menu"
          variant="neutral"
          appearance="plain"
          size="s"
          aria-label="Issueメニュー"
          title="Issueメニュー"
        >
          <wa-icon library="my-icons" name="bars-solid-full"></wa-icon>
        </wa-button>
        ${renderTemplateIssueMenuItems(isFirst, isLast)}
      </wa-dropdown>
    `;
  }

  /**
   * Issue一覧編集セクション（左右分割）の描画
   */
  private renderIssueSection(): HTMLTemplateResult {
    const themeMode = this.theme === "dark" ? "dark" : "light";
    const issueList = repeat(
      this.formIssues,
      (issue) => issue.id,
      (issue, index) =>
        renderTemplateIssueMasterItem(
          issue,
          this.selectedIssueIndex === index,
          () => this.selectIssue(index),
          (e) => this.handleIssueItemKeyDown(e, index),
          this.renderIssueItemDropdown(
            index,
            index === 0,
            index === this.formIssues.length - 1,
          ),
        ),
    );

    return html`
      <div class="settings-templates-view__issue-section">
        ${renderTemplateIssueMasterPane(this.addIssue, issueList)}
        ${renderTemplateIssueDetail(
          this.formIssues[this.selectedIssueIndex],
          this.issueDescMode,
          themeMode,
          {
            onModeChange: (mode) => {
              this.issueDescMode = mode;
            },
            onValueChange: (val) => {
              this.handleIssueValueChange(this.selectedIssueIndex, val);
            },
            onToggleOffsetEnabled: (enabled) => {
              this.handleToggleOffsetEnabled(this.selectedIssueIndex, enabled);
            },
            onOffsetChange: (dayOffset) => {
              this.handleIssueOffsetChange(this.selectedIssueIndex, dayOffset);
            },
          },
        )}
      </div>
    `;
  }

  public override render(): HTMLTemplateResult {
    const templates = this.taskTemplateController?.state ?? [];
    const hasSelection =
      this.isCreatingNew || this.editingTemplateId !== undefined;
    const themeMode = this.theme === "dark" ? "dark" : "light";

    return html`
      <div class="settings-templates-view">
        ${renderTemplateMasterPane(
          templates,
          this.editingTemplateId,
          this.isCreatingNew,
          {
            onCreateNew: this.startNewTemplate,
            onSelect: (t) => this.selectTemplate(t),
            onKeyDown: this.handleMasterItemKeyDown,
            onMenuSelect: (action, id) => {
              void this.handleMenuSelect(action, id);
            },
          },
        )}
        ${renderTemplateDetailPane(hasSelection, () =>
          renderTemplateDetailForm({
            formName: this.formName,
            formDescription: this.formDescription,
            descMode: this.descMode,
            themeMode,
            isSaveDisabled: !this.formName.trim(),
            isDirty: this.isDirty,
            issueSection: this.renderIssueSection(),
            onNameInput: (name) => {
              this.formName = name;
            },
            onDescModeChange: (mode) => {
              this.descMode = mode;
            },
            onDescriptionChange: (value) => {
              this.formDescription = value;
            },
            onSave: this.handleSave,
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "settings-templates-view": SettingsTemplatesView;
  }
}
