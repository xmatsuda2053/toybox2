import { LitElement, html, unsafeCSS, type TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import {
  renderIconActionButton,
  renderReminderCardActionButtons,
} from "./components/reminder-action-buttons";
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
        ${renderIconActionButton({
          id: "popup-dismiss-all-btn",
          icon: "xmark-solid-full",
          buttonClass: "reminder-action-btn--notified",
          label: "すべて閉じる",
          disabled: count === 0,
          onClick: () => {
            void this.controller.dismissAll();
          },
        })}
      </header>
    `;
  }

  private renderCardActions(record: ReminderRecord): TemplateResult {
    return html`
      <div class="notification-card__actions">
        ${renderReminderCardActionButtons({
          recordId: record.id,
          idPrefix: "popup-",
          snoozeMinutes: this.controller.settings.snoozeMinutes,
          showSnooze: true,
          onSnooze: () => {
            void this.controller.snooze(record.id);
          },
          onEdit: () => {
            void this.controller.openEditInBoard(record.id);
          },
          onDismiss: () => {
            void this.controller.dismiss(record.id);
          },
        })}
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
