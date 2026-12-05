import { html, nothing, type TemplateResult } from "lit";
import type { StaffRecord } from "../models/directory.model";
import { formatStaffIdFiveDigits } from "../utils/directory-filter.utils";
import type { RecordCopyFormat } from "../utils/directory-clipboard.utils";
import {
  renderCardActions,
  renderCardNameHeading,
  renderCopyChip,
  renderTextCopyButton,
} from "./directory-card-shared";

export interface StaffCardCallbacks {
  isEmailsExpanded: boolean;
  onToggleEmails: (staff: StaffRecord) => void;
  onJumpToDepartment: (department: string) => void;
  onCopy: (label: string, value: string) => void;
  onCopyRecord?: (staff: StaffRecord, format: RecordCopyFormat) => void;
  onEdit?: (staff: StaffRecord) => void;
  onDelete?: (staff: StaffRecord) => void;
}

function renderEmailToggleButton(
  staff: StaffRecord,
  callbacks: StaffCardCallbacks,
): TemplateResult | typeof nothing {
  if (staff.emails.length === 0) {
    return nothing;
  }

  const toggleLabel = callbacks.isEmailsExpanded
    ? "メールを隠す"
    : `メールを表示 (${staff.emails.length})`;

  return html`
    <button
      type="button"
      class="directory-card__toggle-btn"
      title=${toggleLabel}
      aria-label=${toggleLabel}
      aria-expanded=${String(callbacks.isEmailsExpanded)}
      @click=${() => callbacks.onToggleEmails(staff)}
    >
      <wa-icon name="envelope-solid-full"></wa-icon>
      <wa-icon
        name=${
          callbacks.isEmailsExpanded
            ? "angle-up-solid-full"
            : "angle-down-solid-full"
        }
      ></wa-icon>
    </button>
  `;
}

function renderStaffDepartment(
  staff: StaffRecord,
  callbacks: StaffCardCallbacks,
): TemplateResult {
  const trimmedDepartment = staff.department.trim();
  if (!trimmedDepartment) {
    return html`<span></span>`;
  }

  return html`
    <div class="directory-card__dept-group">
      <button
        type="button"
        class="directory-card__dept-btn"
        title=${`${trimmedDepartment}（組織を検索）`}
        @click=${() => callbacks.onJumpToDepartment(staff.department)}
      >
        <wa-icon
          class="directory-card__dept-icon"
          name="building-solid-full"
        ></wa-icon>
        <span class="directory-card__dept-label">${trimmedDepartment}</span>
      </button>
      <button
        type="button"
        class="directory-card__dept-copy-btn"
        title="所属をコピー"
        aria-label=${`所属 ${trimmedDepartment} をコピー`}
        @click=${() => callbacks.onCopy("所属", trimmedDepartment)}
      >
        <wa-icon name="copy-solid-full"></wa-icon>
      </button>
    </div>
  `;
}

function renderStaffMetaRow(
  staff: StaffRecord,
  callbacks: StaffCardCallbacks,
): TemplateResult | typeof nothing {
  const hasDepartment = staff.department.trim().length > 0;
  if (!hasDepartment && staff.emails.length === 0) {
    return nothing;
  }

  return html`
    <div class="directory-card__meta-row">
      ${renderStaffDepartment(staff, callbacks)}
      ${renderEmailToggleButton(staff, callbacks)}
    </div>
  `;
}

function renderStaffEmails(
  emails: string[],
  isExpanded: boolean,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  if (!isExpanded || emails.length === 0) {
    return nothing;
  }

  return html`
    <div class="directory-card__contacts">
      ${emails.map((email) =>
        renderCopyChip("envelope-solid-full", "メール", email, onCopy),
      )}
    </div>
  `;
}

function renderStaffIdBadge(
  formattedId: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  if (!formattedId) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="directory-card__inline-copy-btn"
      title="職員番号をコピー"
      aria-label=${`職員番号 ${formattedId} をコピー`}
      @click=${() => onCopy("職員番号", formattedId)}
    >
      <wa-badge class="directory-card__staff-id" variant="neutral"
        >${formattedId}</wa-badge
      >
    </button>
  `;
}

function renderStaffName(
  staff: StaffRecord,
  onCopy: (label: string, value: string) => void,
): TemplateResult {
  const trimmedName = staff.name.trim();
  const trimmedFurigana = (staff.furigana ?? "").trim();
  const trimmedTitle = staff.title.trim();

  return html`
    <div class="directory-card__name-stack">
      ${renderTextCopyButton(
        "directory-card__furigana",
        "フリガナ",
        trimmedFurigana,
        onCopy,
      )}
      <div class="directory-card__name-row">
        ${renderCardNameHeading(
          trimmedName,
          "（氏名未設定）",
          "氏名",
          "氏名をコピー",
          onCopy,
        )}
      </div>
      ${renderTextCopyButton(
        "directory-card__sub",
        "役職",
        trimmedTitle,
        onCopy,
        `${trimmedTitle}（役職をコピー）`,
      )}
    </div>
  `;
}

/**
 * 職員カードのテンプレートをレンダリングする
 */
export function renderStaffCard(
  staff: StaffRecord,
  _index: number,
  callbacks: StaffCardCallbacks,
): TemplateResult {
  const formattedId = formatStaffIdFiveDigits(staff.staffId);
  const onCopyRecord = callbacks.onCopyRecord
    ? (format: RecordCopyFormat) => callbacks.onCopyRecord?.(staff, format)
    : undefined;
  const onEdit = callbacks.onEdit ? () => callbacks.onEdit?.(staff) : undefined;
  const onDelete = callbacks.onDelete
    ? () => callbacks.onDelete?.(staff)
    : undefined;

  return html`
    <article class="directory-card">
      <div class="directory-card__header">
        <div
          class="directory-card__title-group directory-card__title-group--staff"
        >
          ${renderStaffIdBadge(formattedId, callbacks.onCopy)}
          ${renderStaffName(staff, callbacks.onCopy)}
        </div>
        ${renderCardActions(onEdit, onDelete, onCopyRecord)}
      </div>
      ${renderStaffMetaRow(staff, callbacks)}
      ${renderStaffEmails(
        staff.emails,
        callbacks.isEmailsExpanded,
        callbacks.onCopy,
      )}
    </article>
  `;
}
