import { html, nothing, type TemplateResult } from "lit";
import type { ReminderRecord, ReminderStatus } from "../models/reminder.model";
import {
  extractReminderTitle,
  extractSummaryPreview,
  formatReminderDisplayDateTime,
} from "../utils/reminder.utils";

export interface ReminderListViewProps {
  readonly status: ReminderStatus;
  readonly items: readonly ReminderRecord[];
  readonly snoozeMinutes: number;
  readonly draggingId?: string | null;
  readonly onCardPointerDown?: (
    e: PointerEvent,
    record: ReminderRecord,
    status: ReminderStatus,
  ) => void;
  readonly onEdit: (record: ReminderRecord) => void;
  readonly onSnooze: (id: string) => void;
  readonly onDelete: (id: string) => void;
  readonly onRestore: (id: string) => void;
  readonly onPurge: (id: string) => void;
}

export interface DragOverlayCardProps {
  readonly record: ReminderRecord;
  readonly status: ReminderStatus;
  readonly snoozeMinutes: number;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly dx: number;
  readonly dy: number;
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
        完了から復元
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
  const showSnooze = props.status === "notified";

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
        variant="neutral"
        aria-label="完了"
        @click=${() => props.onDelete(record.id)}
      >
        <wa-icon name="circle-check-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="delete-${record.id}" trigger="hover">
        完了へ移動
      </wa-tooltip>
    </div>
  `;
}

function renderCardActions(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  if (props.status === "deleted") {
    return renderDeletedCardActions(record, props);
  }
  return renderActiveCardActions(record, props);
}

function renderCardMeta(
  record: ReminderRecord,
  status: ReminderStatus,
): TemplateResult {
  const targetTs =
    status === "notified"
      ? (record.notifiedAt ?? record.scheduledAt)
      : status === "deleted"
        ? (record.deletedAt ?? record.updatedAt)
        : record.scheduledAt;
  const dateLabel =
    status === "notified"
      ? `通知: ${formatReminderDisplayDateTime(targetTs)}`
      : status === "deleted"
        ? `完了: ${formatReminderDisplayDateTime(targetTs)}`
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

function renderCardBody(
  record: ReminderRecord,
  status: ReminderStatus,
  actions: TemplateResult | typeof nothing,
): TemplateResult {
  const title = extractReminderTitle(record.description);
  const preview = extractSummaryPreview(record.description);

  return html`
    <div class="reminder-card__header">
      <h3 class="reminder-card__title">${title}</h3>
      ${actions}
    </div>
    ${preview ? html`<p class="reminder-card__preview">${preview}</p>` : ""}
    ${renderCardMeta(record, status)}
  `;
}

function renderReminderCard(
  record: ReminderRecord,
  props: ReminderListViewProps,
): TemplateResult {
  const cardClass =
    props.draggingId === record.id
      ? "reminder-card reminder-card--dragging"
      : "reminder-card";

  return html`
    <article
      class=${cardClass}
      @pointerdown=${(e: PointerEvent) =>
        props.onCardPointerDown?.(e, record, props.status)}
    >
      ${renderCardBody(record, props.status, renderCardActions(record, props))}
    </article>
  `;
}

/**
 * ドラッグ中にポインタに追従する不透明の浮遊カードを描画する
 */
export function renderDragOverlayCard(
  props: DragOverlayCardProps,
): TemplateResult {
  const overlayStyle = [
    `left: ${props.left}px`,
    `top: ${props.top}px`,
    `width: ${props.width}px`,
    `transform: translate3d(${props.dx}px, ${props.dy}px, 0) scale(1.02)`,
  ].join("; ");

  return html`
    <article
      class="reminder-card reminder-card-overlay"
      aria-hidden="true"
      style=${overlayStyle}
    >
      ${renderCardBody(props.record, props.status, nothing)}
    </article>
  `;
}

function getEmptyMessage(status: ReminderStatus): string {
  if (status === "notified") {
    return "通知済みのリマインダーはありません。";
  }
  if (status === "deleted") {
    return "完了したリマインダーはありません。";
  }
  return "予定されているリマインダーはありません。";
}

/**
 * カンバンペイン内のリマインダー一覧を描画する
 */
export function renderReminderListView(
  props: ReminderListViewProps,
): TemplateResult {
  if (props.items.length === 0) {
    return html`
      <div class="reminder-list__empty">
        <p class="reminder-list__empty-text">
          ${getEmptyMessage(props.status)}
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
