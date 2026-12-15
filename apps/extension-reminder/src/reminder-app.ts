import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement } from "lit/decorators.js";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import { ReminderPanelController } from "./controllers/reminder-panel.controller";
import {
  renderDragOverlayCard,
  renderReminderListView,
} from "./components/reminder-list-view";
import {
  ensureSettingsViewLoaded,
  renderSettingsView,
} from "./components/settings-view";
import type { ReminderRecord, ReminderStatus } from "./models/reminder.model";
import { formatReminderDateTimeValue } from "./utils/reminder.utils";
import appStyles from "./reminder-app.scss?inline";
import settingsStyles from "./components/settings-view.scss?inline";

interface KanbanColumnConfig {
  readonly status: ReminderStatus;
  readonly label: string;
  readonly icon: string;
  readonly items: readonly ReminderRecord[];
}

interface PendingPointerDrag {
  readonly pointerId: number;
  readonly record: ReminderRecord;
  readonly status: ReminderStatus;
  readonly startX: number;
  readonly startY: number;
  readonly rect: { left: number; top: number; width: number };
}

const DRAG_THRESHOLD_PX = 6;
const INTERACTIVE_SELECTOR = "wa-button, button, a, input, textarea";

/**
 * Reminder 独自タブ管理画面アプリケーションルートコンポーネント
 */
@customElement("reminder-app")
export class ReminderApp extends LitElement {
  static styles = [unsafeCSS(appStyles), unsafeCSS(settingsStyles)];

  readonly controller = new ReminderPanelController(this);
  private editorAssetsLoadPromise: Promise<void> | undefined;
  private pendingDrag: PendingPointerDrag | null = null;
  private listenersAttached = false;

  private ensureEditorAssetsLoaded(): void {
    if (this.editorAssetsLoadPromise) {
      return;
    }
    this.editorAssetsLoadPromise = Promise.all([
      import("@awesome.me/webawesome/dist/components/dialog/dialog.js"),
      import("@shared/components/datepicker-input"),
    ]).then(() => undefined);
  }

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (this.controller.isSettingsOpen) {
      void ensureSettingsViewLoaded();
    }
    if (this.controller.isEditorOpen) {
      this.ensureEditorAssetsLoaded();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cleanupDragSession();
  }

  private readonly onWindowPointerMove = (e: PointerEvent): void => {
    const pending = this.pendingDrag;
    if (!pending || e.pointerId !== pending.pointerId) {
      return;
    }
    const dx = e.clientX - pending.startX;
    const dy = e.clientY - pending.startY;
    if (this.controller.draggingId === null) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
        return;
      }
      if (typeof window !== "undefined") {
        window.getSelection()?.removeAllRanges();
      }
      this.controller.startDragging(pending.record.id, pending.status);
      this.controller.setDragOverlay({
        record: pending.record,
        status: pending.status,
        left: pending.rect.left,
        top: pending.rect.top,
        width: pending.rect.width,
        dx,
        dy,
      });
    } else {
      this.controller.updateDragOffset(dx, dy);
    }
    this.updateDropTargetAtPoint(e.clientX, e.clientY);
  };

  private readonly onWindowPointerUp = (e: PointerEvent): void => {
    const pending = this.pendingDrag;
    if (!pending || e.pointerId !== pending.pointerId) {
      return;
    }
    const draggedId = this.controller.draggingId;
    const targetStatus = this.controller.dropTargetStatus;
    this.cleanupDragSession();
    if (draggedId && targetStatus) {
      void this.controller.handleDropOnColumn(targetStatus, draggedId);
    }
  };

  private readonly onWindowKeyDown = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      this.cleanupDragSession();
    }
  };

  private attachDragListeners(): void {
    if (this.listenersAttached || typeof window === "undefined") {
      return;
    }
    this.listenersAttached = true;
    window.addEventListener("pointermove", this.onWindowPointerMove);
    window.addEventListener("pointerup", this.onWindowPointerUp);
    window.addEventListener("pointercancel", this.onWindowPointerUp);
    window.addEventListener("keydown", this.onWindowKeyDown);
  }

  private detachDragListeners(): void {
    if (!this.listenersAttached || typeof window === "undefined") {
      return;
    }
    this.listenersAttached = false;
    window.removeEventListener("pointermove", this.onWindowPointerMove);
    window.removeEventListener("pointerup", this.onWindowPointerUp);
    window.removeEventListener("pointercancel", this.onWindowPointerUp);
    window.removeEventListener("keydown", this.onWindowKeyDown);
  }

  private cleanupDragSession(): void {
    this.pendingDrag = null;
    this.detachDragListeners();
    this.controller.endDragging();
  }

  private updateDropTargetAtPoint(clientX: number, clientY: number): void {
    const columns =
      this.shadowRoot?.querySelectorAll<HTMLElement>(".kanban-column");
    if (!columns) {
      return;
    }
    let matched: ReminderStatus | null = null;
    for (const col of columns) {
      const rect = col.getBoundingClientRect();
      const insideX = clientX >= rect.left && clientX <= rect.right;
      const insideY = clientY >= rect.top && clientY <= rect.bottom;
      if (insideX && insideY) {
        matched = (col.dataset.status as ReminderStatus | undefined) ?? null;
        break;
      }
    }
    this.controller.setDropTarget(matched);
  }

  private handleCardPointerDown(
    e: PointerEvent,
    record: ReminderRecord,
    status: ReminderStatus,
  ): void {
    if (e.button !== 0) {
      return;
    }
    if (
      e.target instanceof Element &&
      e.target.closest(INTERACTIVE_SELECTOR) !== null
    ) {
      return;
    }
    const cardEl = e.currentTarget as HTMLElement | null;
    if (!cardEl) {
      return;
    }
    const rect = cardEl.getBoundingClientRect();
    this.pendingDrag = {
      pointerId: e.pointerId,
      record,
      status,
      startX: e.clientX,
      startY: e.clientY,
      rect: { left: rect.left, top: rect.top, width: rect.width },
    };
    this.attachDragListeners();
  }

  private renderSettingsButton(isSettings: boolean): TemplateResult {
    return html`
      <wa-button
        id="reminder-settings-btn"
        size="s"
        variant=${isSettings ? "brand" : "neutral"}
        appearance=${isSettings ? "filled" : "outlined"}
        aria-label="設定"
        aria-pressed=${String(isSettings)}
        @click=${() => this.controller.toggleSettings()}
      >
        <wa-icon name="gear-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="reminder-settings-btn" trigger="hover">設定</wa-tooltip>
    `;
  }

  private renderAddButton(): TemplateResult {
    return html`
      <wa-button
        id="reminder-add-btn"
        size="s"
        variant="brand"
        aria-label="新規登録"
        @click=${() => this.controller.openCreateEditor()}
      >
        <wa-icon slot="start" name="plus-solid-full"></wa-icon>
        新規登録
      </wa-button>
      <wa-tooltip for="reminder-add-btn" trigger="hover">
        新規リマインダー作成
      </wa-tooltip>
    `;
  }

  private renderHeader(): TemplateResult {
    const isSettings = this.controller.isSettingsOpen;

    return html`
      <header class="reminder-shell__bar">
        <div class="reminder-shell__title-group">
          <img
            class="reminder-shell__app-icon"
            src="icons/icon-48.png"
            alt=""
            aria-hidden="true"
            width="24"
            height="24"
          />
          <span class="reminder-shell__title">Re:Minder</span>
        </div>
        <search-input
          class="reminder-shell__search"
          placeholder="リマインドを検索..."
          .value=${this.controller.searchQuery}
          @search-input=${(e: Event) => {
            const detail = (e as CustomEvent<{ value: string }>).detail;
            this.controller.setSearchQuery(detail.value);
          }}
        ></search-input>
        <div class="reminder-shell__bar-actions">
          ${this.renderAddButton()} ${this.renderSettingsButton(isSettings)}
        </div>
      </header>
    `;
  }

  private renderColumnList(column: KanbanColumnConfig): TemplateResult {
    return renderReminderListView({
      status: column.status,
      items: column.items,
      snoozeMinutes: this.controller.settings.snoozeMinutes,
      draggingId: this.controller.draggingId,
      onCardPointerDown: (e, record, status) =>
        this.handleCardPointerDown(e, record, status),
      onEdit: (record) =>
        this.controller.openEditEditor(
          record,
          record.scheduledAt !== null
            ? formatReminderDateTimeValue(record.scheduledAt)
            : "",
        ),
      onSnooze: (id) => void this.controller.snoozeByDefault(id),
      onDelete: (id) => void this.controller.moveToTrash(id),
      onRestore: (id) => void this.controller.restoreFromTrash(id),
      onPurge: (id) => void this.controller.purgePermanently(id),
    });
  }

  private renderKanbanColumn(column: KanbanColumnConfig): TemplateResult {
    const isDropTarget =
      this.controller.draggingId !== null &&
      this.controller.draggingFromStatus !== column.status &&
      this.controller.dropTargetStatus === column.status;
    const columnClass = isDropTarget
      ? "kanban-column kanban-column--drop-target"
      : "kanban-column";
    const iconClass = `kanban-column__icon kanban-column__icon--${column.status}`;

    return html`
      <section
        class=${columnClass}
        data-status=${column.status}
        aria-label=${column.label}
      >
        <header class="kanban-column__header">
          <div class="kanban-column__title-group">
            <wa-icon class=${iconClass} name=${column.icon}></wa-icon>
            <h2 class="kanban-column__title">${column.label}</h2>
          </div>
          <wa-badge class="kanban-column__count" variant="brand" pill>
            ${column.items.length}
          </wa-badge>
        </header>
        <div class="kanban-column__body">${this.renderColumnList(column)}</div>
      </section>
    `;
  }

  private renderBoard(): TemplateResult {
    const columns: readonly KanbanColumnConfig[] = [
      {
        status: "scheduled",
        label: "予定",
        icon: "calendar-solid-full",
        items: this.controller.filteredScheduledReminders,
      },
      {
        status: "notified",
        label: "通知済",
        icon: "bell-solid-full",
        items: this.controller.filteredNotifiedReminders,
      },
      {
        status: "deleted",
        label: "完了",
        icon: "calendar-check-solid-full",
        items: this.controller.filteredDeletedReminders,
      },
    ];

    return html`
      <div class="reminder-board">
        ${columns.map((column) => this.renderKanbanColumn(column))}
      </div>
    `;
  }

  private renderDragOverlay(): TemplateResult | typeof nothing {
    const overlay = this.controller.dragOverlay;
    if (!overlay) {
      return nothing;
    }
    return renderDragOverlayCard({
      ...overlay,
      snoozeMinutes: this.controller.settings.snoozeMinutes,
    });
  }

  private renderEditorPresets(): TemplateResult {
    return html`
      <div class="reminder-editor__presets">
        <wa-button
          size="xs"
          appearance="outlined"
          variant="neutral"
          @click=${() => this.controller.applyEditorPresetMinutes(10)}
        >
          10分後
        </wa-button>
        <wa-button
          size="xs"
          appearance="outlined"
          variant="neutral"
          @click=${() => this.controller.applyEditorPresetMinutes(60)}
        >
          1時間後
        </wa-button>
        <wa-button
          size="xs"
          appearance="outlined"
          variant="neutral"
          @click=${() => this.controller.applyEditorTomorrowNine()}
        >
          明日 9:00
        </wa-button>
      </div>
    `;
  }

  private renderEditorFields(): TemplateResult {
    const { editorDescription, editorDateTimeValue, editorError } =
      this.controller;

    return html`
      <div class="reminder-editor">
        <div class="reminder-editor__datetime">
          <datepicker-input
            label="通知日時"
            enable-time
            default-now
            placeholder="未設定（メモとして保存可）"
            .value=${editorDateTimeValue}
            @datepicker-change=${(e: Event) => {
              const detail = (e as CustomEvent<DatePickerChangeEventDetail>)
                .detail;
              this.controller.setEditorDateTimeValue(detail.value);
            }}
          ></datepicker-input>
          ${this.renderEditorPresets()}
        </div>
        <wa-textarea
          label="説明"
          hint="1行目がタイトルとして表示されます"
          rows="6"
          resize="vertical"
          placeholder="リマインド内容を入力..."
          .value=${editorDescription}
          @input=${(e: Event) => {
            const target = e.target as HTMLTextAreaElement;
            this.controller.setEditorDescription(target.value);
          }}
        ></wa-textarea>
        ${
          editorError
            ? html`
                <wa-callout variant="danger" size="s">
                  <wa-icon
                    slot="icon"
                    name="circle-exclamation-solid-full"
                  ></wa-icon>
                  ${editorError}
                </wa-callout>
              `
            : ""
        }
      </div>
    `;
  }

  private renderEditorFooter(isEdit: boolean): TemplateResult {
    const submitLabel = isEdit ? "保存" : "登録";

    return html`
      <div slot="footer" class="reminder-editor__footer">
        <wa-button
          id="reminder-editor-cancel-btn"
          size="s"
          appearance="outlined"
          variant="neutral"
          aria-label="キャンセル"
          @click=${() => this.controller.closeEditor()}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-editor-cancel-btn" trigger="hover">
          キャンセル
        </wa-tooltip>
        <wa-button
          id="reminder-editor-submit-btn"
          size="s"
          variant="brand"
          aria-label=${submitLabel}
          @click=${() =>
            void this.controller.saveReminderForm({
              description: this.controller.editorDescription,
              dateTimeValue: this.controller.editorDateTimeValue,
            })}
        >
          <wa-icon name="floppy-disk-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-editor-submit-btn" trigger="hover">
          ${submitLabel}
        </wa-tooltip>
      </div>
    `;
  }

  private renderEditorDialog(): TemplateResult | typeof nothing {
    if (!this.controller.isEditorOpen) {
      return nothing;
    }

    const isEdit = this.controller.editingId !== null;

    return html`
      <wa-dialog
        class="reminder-shell__editor-dialog"
        label=${isEdit ? "リマインダーを編集" : "リマインダーを新規登録"}
        ?open=${this.controller.isEditorOpen}
        @wa-after-hide=${(e: Event) => {
          if (e.target !== e.currentTarget) return;
          this.controller.closeEditor();
        }}
      >
        ${this.renderEditorFields()} ${this.renderEditorFooter(isEdit)}
      </wa-dialog>
    `;
  }

  private renderSettingsDrawer(): TemplateResult | typeof nothing {
    if (!this.controller.isSettingsOpen) {
      return nothing;
    }

    return html`
      <wa-drawer
        class="reminder-shell__settings-drawer"
        label="設定"
        placement="end"
        light-dismiss
        ?open=${this.controller.isSettingsOpen}
        @wa-after-hide=${(e: Event) => {
          if (e.target !== e.currentTarget) {
            return;
          }
          this.controller.closeSettings();
        }}
      >
        ${renderSettingsView({
          settings: this.controller.settings,
          themeMode: this.controller.themeMode,
          onSaveSettings: (next) => void this.controller.updateSettings(next),
          onChangeTheme: (mode) => void this.controller.setThemeMode(mode),
        })}
      </wa-drawer>
    `;
  }

  private renderBody(): TemplateResult {
    return html`
      ${this.renderHeader()}
      <main class="reminder-shell__body">${this.renderBoard()}</main>
    `;
  }

  override render(): TemplateResult {
    const shellClass =
      this.controller.draggingId !== null
        ? "reminder-shell reminder-shell--dragging"
        : "reminder-shell";

    return html`
      <div class=${shellClass}>
        ${this.renderBody()} ${this.renderDragOverlay()}
        ${this.renderEditorDialog()} ${this.renderSettingsDrawer()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "reminder-app": ReminderApp;
  }
}
