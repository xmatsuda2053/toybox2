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
import { renderReminderListView } from "./components/reminder-list-view";
import {
  ensureSettingsViewLoaded,
  renderSettingsView,
} from "./components/settings-view";
import type { ReminderStatus } from "./models/reminder.model";
import { formatReminderDateTimeValue } from "./utils/reminder.utils";
import appStyles from "./reminder-app.scss?inline";
import settingsStyles from "./components/settings-view.scss?inline";

interface TabItemConfig {
  readonly id: ReminderStatus;
  readonly label: string;
  readonly icon: string;
  readonly count: number;
}

/**
 * Reminder Side Panel アプリケーションルートコンポーネント
 */
@customElement("reminder-app")
export class ReminderApp extends LitElement {
  static styles = [unsafeCSS(appStyles), unsafeCSS(settingsStyles)];

  readonly controller = new ReminderPanelController(this);
  private editorAssetsLoadPromise: Promise<void> | undefined;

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
    if (this.controller.activeView === "settings") {
      void ensureSettingsViewLoaded();
    }
    if (this.controller.isEditorOpen) {
      this.ensureEditorAssetsLoaded();
    }
  }

  private renderHeaderActions(isSettings: boolean): TemplateResult {
    return html`
      <div class="reminder-shell__bar-actions">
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
        <wa-tooltip for="reminder-settings-btn" trigger="hover"
          >設定</wa-tooltip
        >
      </div>
    `;
  }

  private renderFloatingAddButton(): TemplateResult | string {
    const isScheduledList =
      this.controller.activeView === "list" &&
      this.controller.activeTab === "scheduled";
    if (!isScheduledList) {
      return "";
    }

    return html`
      <div class="reminder-shell__fab">
        <wa-button
          id="reminder-add-btn"
          class="reminder-shell__fab-button"
          pill
          size="l"
          variant="brand"
          aria-label="新規リマインダー作成"
          @click=${() => this.controller.openCreateEditor()}
        >
          <wa-icon name="plus-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-add-btn" trigger="hover" placement="left">
          新規登録
        </wa-tooltip>
      </div>
    `;
  }

  private renderTabButton(tab: TabItemConfig): TemplateResult {
    const isActive = this.controller.activeTab === tab.id;
    return html`
      <wa-button
        class="reminder-shell__tab-button"
        size="s"
        variant=${isActive ? "brand" : "neutral"}
        appearance=${isActive ? "filled-outlined" : "outlined"}
        aria-pressed=${String(isActive)}
        @click=${() => this.controller.setActiveTab(tab.id)}
      >
        <wa-icon
          class="reminder-shell__tab-icon"
          slot="start"
          name=${tab.icon}
        ></wa-icon>
        ${tab.label}
        <span slot="end" class="reminder-shell__tab-badge">
          <wa-badge class="reminder-shell__tab-count" variant="neutral" pill>
            ${tab.count}
          </wa-badge>
        </span>
      </wa-button>
    `;
  }

  private renderTabsAndSearch(): TemplateResult {
    const tabs: TabItemConfig[] = [
      {
        id: "scheduled",
        label: "予定",
        icon: "calendar-solid-full",
        count: this.controller.scheduledReminders.length,
      },
      {
        id: "notified",
        label: "通知済",
        icon: "bell-solid-full",
        count: this.controller.notifiedReminders.length,
      },
      {
        id: "deleted",
        label: "ゴミ箱",
        icon: "trash-solid-full",
        count: this.controller.deletedReminders.length,
      },
    ];

    return html`
      <div class="reminder-shell__toolbar">
        <div class="reminder-shell__tabs-row">
          <wa-button-group class="reminder-shell__tabs" label="一覧切り替え">
            ${tabs.map((tab) => this.renderTabButton(tab))}
          </wa-button-group>
          ${this.renderHeaderActions(false)}
        </div>
        <search-input
          placeholder="リマインドを検索..."
          .value=${this.controller.searchQuery}
          @search-input=${(e: Event) => {
            const detail = (e as CustomEvent<{ value: string }>).detail;
            this.controller.setSearchQuery(detail.value);
          }}
        ></search-input>
      </div>
    `;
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
            required
            placeholder="日時を選択..."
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
          rows="4"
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

  private renderBody(): TemplateResult {
    if (this.controller.activeView === "settings") {
      return html`
        <header class="reminder-shell__bar">
          <span class="reminder-shell__title">設定</span>
          ${this.renderHeaderActions(true)}
        </header>
        <main class="reminder-shell__body">
          ${renderSettingsView({
            settings: this.controller.settings,
            themeMode: this.controller.themeMode,
            onSaveSettings: (next) => void this.controller.updateSettings(next),
            onChangeTheme: (mode) => void this.controller.setThemeMode(mode),
          })}
        </main>
      `;
    }

    const listScrollClass =
      this.controller.activeTab === "scheduled"
        ? "reminder-shell__list-scroll reminder-shell__list-scroll--with-fab"
        : "reminder-shell__list-scroll";

    return html`
      <main class="reminder-shell__body">
        ${this.renderTabsAndSearch()}
        <div class=${listScrollClass}>
          ${renderReminderListView({
            activeTab: this.controller.activeTab,
            items: this.controller.filteredActiveReminders,
            snoozeMinutes: this.controller.settings.snoozeMinutes,
            onEdit: (record) =>
              this.controller.openEditEditor(
                record,
                formatReminderDateTimeValue(record.scheduledAt),
              ),
            onSnooze: (id) => void this.controller.snoozeByDefault(id),
            onDelete: (id) => void this.controller.moveToTrash(id),
            onRestore: (id) => void this.controller.restoreFromTrash(id),
            onPurge: (id) => void this.controller.purgePermanently(id),
          })}
        </div>
      </main>
    `;
  }

  override render(): TemplateResult {
    return html`
      <div class="reminder-shell">
        ${this.renderBody()} ${this.renderFloatingAddButton()}
        ${this.renderEditorDialog()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "reminder-app": ReminderApp;
  }
}
