import { LitElement, html, unsafeCSS, type TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import { NotificationPopupController } from "./controllers/notification-popup.controller";
import type { ReminderRecord } from "./models/reminder.model";
import {
  extractNotificationBody,
  extractReminderTitle,
  formatReminderDisplayDateTime,
} from "./utils/reminder.utils";
import styles from "./notification-popup-app.scss?inline";

/**
 * 常駐型通知ポップアップウィンドウのルートコンポーネント
 *
 * @element notification-popup-app
 */
@customElement("notification-popup-app")
export class NotificationPopupApp extends LitElement {
  static styles = unsafeCSS(styles);

  public readonly controller = new NotificationPopupController(this);

  private renderHeader(): TemplateResult {
    const count = this.controller.items.length;

    return html`
      <header class="notification-popup__bar">
        <div class="notification-popup__title-group">
          <wa-icon
            class="notification-popup__bell"
            name="bell-solid-full"
          ></wa-icon>
          <span class="notification-popup__title">リマインダー通知</span>
          <wa-badge variant="brand" pill>${count}</wa-badge>
        </div>
        <wa-button
          id="popup-dismiss-all-btn"
          size="s"
          appearance="outlined"
          variant="neutral"
          aria-label="すべて閉じる"
          ?disabled=${count === 0}
          @click=${() => {
            void this.controller.dismissAll();
          }}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-dismiss-all-btn" trigger="hover">
          すべて閉じる
        </wa-tooltip>
      </header>
    `;
  }

  private renderSnoozeButton(record: ReminderRecord): TemplateResult {
    const snoozeMin = this.controller.settings.snoozeMinutes;

    return html`
      <wa-button
        id="popup-snooze-${record.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        @click=${() => {
          void this.controller.snooze(record.id);
        }}
      >
        <wa-icon slot="start" name="clock-rotate-left-solid-full"></wa-icon>
        ${snoozeMin}分スヌーズ
      </wa-button>
      <wa-tooltip for="popup-snooze-${record.id}" trigger="hover">
        ${snoozeMin}分後に再通知します
      </wa-tooltip>
    `;
  }

  private renderRescheduleButton(record: ReminderRecord): TemplateResult {
    return html`
      <wa-button
        id="popup-reschedule-${record.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        aria-label="日時を指定して再通知"
        @click=${() => {
          void this.controller.openEditInBoard(record.id);
        }}
      >
        <wa-icon name="calendar-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="popup-reschedule-${record.id}" trigger="hover">
        日時を指定して再通知
      </wa-tooltip>
    `;
  }

  private renderCardActions(record: ReminderRecord): TemplateResult {
    return html`
      <div class="notification-card__actions">
        ${this.renderSnoozeButton(record)}
        ${this.renderRescheduleButton(record)}
        <wa-button
          id="popup-dismiss-${record.id}"
          size="s"
          variant="brand"
          aria-label="閉じる"
          @click=${() => {
            void this.controller.dismiss(record.id);
          }}
        >
          <wa-icon name="check-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-dismiss-${record.id}" trigger="hover">
          確認して閉じる
        </wa-tooltip>

        <wa-button
          id="popup-delete-${record.id}"
          size="s"
          appearance="outlined"
          variant="neutral"
          aria-label="完了へ移動"
          @click=${() => {
            void this.controller.deleteItem(record.id);
          }}
        >
          <wa-icon name="calendar-check-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-delete-${record.id}" trigger="hover">
          完了へ移動
        </wa-tooltip>
      </div>
    `;
  }

  private renderCard(record: ReminderRecord): TemplateResult {
    const title = extractReminderTitle(record.description);
    const body = extractNotificationBody(record.description);
    const targetTs = record.notifiedAt ?? record.scheduledAt;
    const timeLabel =
      targetTs !== null
        ? formatReminderDisplayDateTime(targetTs)
        : "日時未設定";

    return html`
      <article class="notification-card">
        <div class="notification-card__header">
          <div class="notification-card__title">${title}</div>
          <div class="notification-card__meta">
            <span>${timeLabel}</span>
            ${
              record.snoozedCount > 0
                ? html`<wa-tag size="s" variant="warning">
                    スヌーズ ${record.snoozedCount}回
                  </wa-tag>`
                : ""
            }
          </div>
        </div>
        <div class="notification-card__body">${body}</div>
        ${this.renderCardActions(record)}
      </article>
    `;
  }

  private renderEmpty(): TemplateResult {
    return html`
      <div class="notification-popup__empty">
        未確認のリマインダー通知はありません。
      </div>
    `;
  }

  override render(): TemplateResult {
    const { items } = this.controller;

    return html`
      <div class="notification-popup">
        ${this.renderHeader()}
        <main class="notification-popup__list">
          ${
            items.length === 0
              ? this.renderEmpty()
              : items.map((item) => this.renderCard(item))
          }
        </main>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "notification-popup-app": NotificationPopupApp;
  }
}
