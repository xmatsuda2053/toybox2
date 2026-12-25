import { html, nothing, type TemplateResult } from "lit";

export interface IconActionButtonParams {
  readonly id: string;
  readonly icon: string;
  readonly buttonClass?: string;
  readonly label: string;
  readonly tooltip?: string;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}

export interface ReminderCardActionButtonsParams {
  readonly recordId: string;
  readonly idPrefix?: string;
  readonly snoozeMinutes: number;
  readonly showSnooze: boolean;
  readonly onSnooze: () => void;
  readonly onEdit: () => void;
  readonly onComplete?: () => void;
  readonly onDismiss?: () => void;
}

/**
 * 共通仕様（size="s" / outlined / trigger="hover"）のアイコン操作ボタンを描画する
 */
export function renderIconActionButton(
  params: IconActionButtonParams,
): TemplateResult {
  const tooltip = params.tooltip ?? params.label;

  return html`
    <wa-button
      id=${params.id}
      class=${params.buttonClass ?? ""}
      size="s"
      appearance="outlined"
      variant="neutral"
      aria-label=${params.label}
      ?disabled=${Boolean(params.disabled)}
      @click=${params.onClick}
    >
      <wa-icon name=${params.icon}></wa-icon>
    </wa-button>
    <wa-tooltip for=${params.id} trigger="hover">${tooltip}</wa-tooltip>
  `;
}

/**
 * 予定・通知済・通知ポップアップ間で共通化したカード操作ボタン群を描画する
 */
export function renderReminderCardActionButtons(
  params: ReminderCardActionButtonsParams,
): TemplateResult {
  const prefix = params.idPrefix ?? "";

  return html`
    ${
      params.showSnooze
        ? renderIconActionButton({
            id: `${prefix}snooze-${params.recordId}`,
            icon: "clock-rotate-left-solid-full",
            buttonClass: "reminder-action-btn--scheduled",
            label: "スヌーズ",
            tooltip: `${params.snoozeMinutes}分後にスヌーズ`,
            onClick: params.onSnooze,
          })
        : nothing
    }
    ${renderIconActionButton({
      id: `${prefix}edit-${params.recordId}`,
      icon: "pen-to-square-solid-full",
      label: "編集",
      onClick: params.onEdit,
    })}
    ${
      params.onComplete
        ? renderIconActionButton({
            id: `${prefix}delete-${params.recordId}`,
            icon: "calendar-check-solid-full",
            buttonClass: "reminder-action-btn--deleted",
            label: "完了にする",
            onClick: params.onComplete,
          })
        : nothing
    }
    ${
      params.onDismiss
        ? renderIconActionButton({
            id: `${prefix}dismiss-${params.recordId}`,
            icon: "xmark-solid-full",
            buttonClass: "reminder-action-btn--notified",
            label: "閉じる",
            onClick: params.onDismiss,
          })
        : nothing
    }
  `;
}
