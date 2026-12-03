import { html, type TemplateResult } from "lit";
import type { ReminderRecord, ReminderStatus } from "../models/reminder.model";
import {
  extractReminderTitle,
  extractSummaryPreview,
  formatReminderDisplayDateTime,
} from "../utils/reminder.utils";

export interface ReminderListViewProps {
  readonly activeTab: ReminderStatus;
  readonly items: readonly ReminderRecord[];
  readonly snoozeMinutes: number;
  readonly onEdit: (record: ReminderRecord) => void;
  readonly onSnooze: (id: string) => void;
  readonly onDelete: (id: string) => void;
  readonly onRestore: (id: string) => void;
  readonly onPurge: (id: string) => void;
}

function renderDeletedCardActions(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  return html`
    <div class="reminder-card__actions">
      <wa-button
        id="restore-${record.id}"
        size="xs"
        appearance="outlined"
        variant="neutral"
        aria-label="復元"
        @click=${() => props.onRestore(record.id)}
      >
        <wa-icon name="rotate-left-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="restore-${record.id}" trigger="hover">
        ゴミ箱から復元
      </wa-tooltip>
      <wa-button
        id="purge-${record.id}"
        size="xs"
        appearance="outlined"
        variant="danger"
        aria-label="完全削除"
        @click=${() => props.onPurge(record.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="purge-${record.id}" trigger="hover">
        完全に削除する
      </wa-tooltip>
    </div>
  `;
}

function renderSnoozeActionButton(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  return html`
    <wa-button
      id="snooze-${record.id}"
      size="xs"
      appearance="outlined"
      variant="neutral"
      aria-label="スヌーズ"
      @click=${() => props.onSnooze(record.id)}
    >
      <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="snooze-${record.id}" trigger="hover">
      ${props.snoozeMinutes}分後にスヌーズ
    </wa-tooltip>
  `;
}

function renderActiveCardActions(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  const showSnooze = props.activeTab === "notified";

  return html`
    <div class="reminder-card__actions">
      ${showSnooze ? renderSnoozeActionButton(record, props) : ""}
      <wa-button
        id="edit-${record.id}"
        size="xs"
        appearance="outlined"
        variant="neutral"
        aria-label="編集"
        @click=${() => props.onEdit(record)}
      >
        <wa-icon name="pen-to-square-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="edit-${record.id}" trigger="hover">編集</wa-tooltip>
      <wa-button
        id="delete-${record.id}"
        size="xs"
        appearance="outlined"
        variant="danger"
        aria-label="削除"
        @click=${() => props.onDelete(record.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="delete-${record.id}" trigger="hover">
        ゴミ箱へ移動
      </wa-tooltip>
    </div>
  `;
}

function renderCardActions(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  if (props.activeTab === "deleted") {
    return renderDeletedCardActions(record, props);
  }
  return renderActiveCardActions(record, props);
}

function renderCardMeta(
  record: ReminderRecord,
  activeTab: ReminderStatus,
): TemplateResult {
  const targetTs =
    activeTab === "notified"
      ? (record.notifiedAt ?? record.scheduledAt)
      : activeTab === "deleted"
        ? (record.deletedAt ?? record.updatedAt)
        : record.scheduledAt;
  const dateLabel =
    activeTab === "notified"
      ? `通知: ${formatReminderDisplayDateTime(targetTs)}`
      : activeTab === "deleted"
        ? `削除: ${formatReminderDisplayDateTime(targetTs)}`
        : formatReminderDisplayDateTime(targetTs);

  return html`
    <div class="reminder-card__meta">
      <span class="reminder-card__date">${dateLabel}</span>
      ${
        record.snoozedCount > 0
          ? html`
              <wa-tag size="s" variant="warning">
                スヌーズ ${record.snoozedCount}回
              </wa-tag>
            `
          : ""
      }
    </div>
  `;
}

function renderReminderCard(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  const title = extractReminderTitle(record.description);
  const preview = extractSummaryPreview(record.description);

  return html`
    <article class="reminder-card">
      <div class="reminder-card__header">
        <h3 class="reminder-card__title">${title}</h3>
        ${renderCardActions(record, props)}
      </div>
      ${preview ? html`<p class="reminder-card__preview">${preview}</p>` : ""}
      ${renderCardMeta(record, props.activeTab)}
    </article>
  `;
}

function getEmptyMessage(activeTab: ReminderStatus): string {
  if (activeTab === "notified") {
    return "通知済みのリマインダーはありません。";
  }
  if (activeTab === "deleted") {
    return "ゴミ箱は空です。";
  }
  return "予定されているリマインダーはありません。";
}

/**
 * リマインダー一覧ビューを描画する
 */
export function renderReminderListView(
  props: ReminderListViewProps,
): TemplateResult {
  if (props.items.length === 0) {
    return html`
      <div class="reminder-list__empty">
        <p class="reminder-list__empty-text">
          ${getEmptyMessage(props.activeTab)}
        </p>
      </div>
    `;
  }

  return html`
    <div class="reminder-list">
      ${props.items.map((item) => renderReminderCard(item, props))}
    </div>
  `;
}
