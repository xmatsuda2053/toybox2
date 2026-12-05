import { html, nothing, type TemplateResult } from "lit";
import type {
  OrganizationRecord,
  StaffRecord,
} from "../models/directory.model";
import {
  formatStaffIdFiveDigits,
  getOrganizationKey,
} from "../utils/directory-filter.utils";
import type { RecordCopyFormat } from "../utils/directory-clipboard.utils";

export interface StaffCardCallbacks {
  isEmailsExpanded: boolean;
  onToggleEmails: (staff: StaffRecord) => void;
  onJumpToDepartment: (department: string) => void;
  onCopy: (label: string, value: string) => void;
  onCopyRecord?: (staff: StaffRecord, format: RecordCopyFormat) => void;
  onEdit?: (staff: StaffRecord) => void;
  onDelete?: (staff: StaffRecord) => void;
}

export interface OrganizationCardCallbacks {
  onCopy: (label: string, value: string) => void;
  onCopyRecord?: (org: OrganizationRecord, format: RecordCopyFormat) => void;
  onEdit?: (org: OrganizationRecord) => void;
  onDelete?: (org: OrganizationRecord) => void;
}

function renderCopyChip(
  iconName: string,
  label: string,
  value: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  if (value.trim().length === 0) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="directory-card__copy-btn"
      title=${`${label}をコピー`}
      aria-label=${`${label} ${value} をコピー`}
      @click=${() => onCopy(label, value)}
    >
      <wa-icon name=${iconName}></wa-icon>
      <span class="directory-card__copy-value">${value}</span>
    </button>
  `;
}

function handleCardActionSelect(
  event: CustomEvent<{ item?: { value?: string } }>,
  onEdit?: () => void,
  onDelete?: () => void,
): void {
  const action = event?.detail?.item?.value;
  if (action === "edit") {
    onEdit?.();
  } else if (action === "delete") {
    onDelete?.();
  }
}

function handleRecordCopySelect(
  event: CustomEvent<{ item?: { value?: string } }>,
  onCopyRecord?: (format: RecordCopyFormat) => void,
): void {
  const format = event?.detail?.item?.value;
  if (format === "labeled" || format === "tsv") {
    onCopyRecord?.(format);
  }
}

function renderCardMenuItem(
  value: string,
  iconName: string,
  label: string,
  variant: "default" | "danger" = "default",
): TemplateResult {
  return html`
    <wa-dropdown-item value="${value}" variant="${variant}">
      <wa-icon slot="icon" name="${iconName}"></wa-icon>
      ${label}
    </wa-dropdown-item>
  `;
}

function renderRecordCopyDropdown(
  onCopyRecord?: (format: RecordCopyFormat) => void,
): TemplateResult | typeof nothing {
  if (!onCopyRecord) {
    return nothing;
  }

  return html`
    <wa-dropdown
      class="directory-card__menu"
      placement="bottom-end"
      @wa-select=${(e: CustomEvent<{ item?: { value?: string } }>) =>
        handleRecordCopySelect(e, onCopyRecord)}
    >
      <button
        slot="trigger"
        type="button"
        class="directory-card__action-btn"
        title="コピー"
        aria-label="コピー"
      >
        <wa-icon name="copy-solid-full"></wa-icon>
      </button>
      ${renderCardMenuItem(
        "labeled",
        "list-ul-solid-full",
        "ラベル付きテキスト",
      )}
      ${renderCardMenuItem("tsv", "table-solid-full", "TSV（見出し付き）")}
    </wa-dropdown>
  `;
}

function renderHamburgerDropdown(
  onEdit?: () => void,
  onDelete?: () => void,
): TemplateResult | typeof nothing {
  if (!onEdit && !onDelete) {
    return nothing;
  }

  return html`
    <wa-dropdown
      class="directory-card__menu"
      placement="bottom-end"
      @wa-select=${(e: CustomEvent<{ item?: { value?: string } }>) =>
        handleCardActionSelect(e, onEdit, onDelete)}
    >
      <button
        slot="trigger"
        type="button"
        class="directory-card__action-btn"
        title="メニュー"
        aria-label="メニュー"
      >
        <wa-icon name="bars-solid-full"></wa-icon>
      </button>
      ${
        onEdit
          ? renderCardMenuItem("edit", "pen-to-square-solid-full", "編集")
          : nothing
      }
      ${
        onDelete
          ? renderCardMenuItem("delete", "trash-solid-full", "削除", "danger")
          : nothing
      }
    </wa-dropdown>
  `;
}

function renderCardActions(
  onEdit?: () => void,
  onDelete?: () => void,
  onCopyRecord?: (format: RecordCopyFormat) => void,
): TemplateResult | typeof nothing {
  if (!onEdit && !onDelete && !onCopyRecord) {
    return nothing;
  }

  return html`
    <div class="directory-card__actions">
      ${renderRecordCopyDropdown(onCopyRecord)}
      ${renderHamburgerDropdown(onEdit, onDelete)}
    </div>
  `;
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

function renderOrganizationContacts(
  org: OrganizationRecord,
  onCopy: (label: string, value: string) => void,
): TemplateResult {
  return html`
    <div class="directory-card__contacts">
      ${renderCopyChip("hashtag-solid-full", "内線", org.extensionNumber, onCopy)}
      ${renderCopyChip("phone-solid-full", "外線", org.phoneNumber, onCopy)}
      ${renderCopyChip("fax-solid-full", "FAX", org.faxNumber, onCopy)}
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

function renderStaffNameHeading(
  trimmedName: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult {
  if (!trimmedName) {
    return html`<h3 class="directory-card__name">（氏名未設定）</h3>`;
  }

  return html`
    <h3 class="directory-card__name">
      <button
        type="button"
        class="directory-card__name-copy-btn"
        title="氏名をコピー"
        @click=${() => onCopy("氏名", trimmedName)}
      >
        ${trimmedName}
      </button>
    </h3>
  `;
}

function renderTextCopyButton(
  className: string,
  label: string,
  value: string,
  onCopy: (label: string, value: string) => void,
  title = `${label}をコピー`,
): TemplateResult | typeof nothing {
  const trimmed = value.trim();
  if (!trimmed) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="${className}"
      title=${title}
      aria-label=${`${label} ${trimmed} をコピー`}
      @click=${() => onCopy(label, trimmed)}
    >
      ${trimmed}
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
        ${renderStaffNameHeading(trimmedName, onCopy)}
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

function renderOrganizationName(
  department: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult {
  const trimmedDepartment = department.trim();
  if (!trimmedDepartment) {
    return html`<h3 class="directory-card__name">（所属未設定）</h3>`;
  }

  return html`
    <h3 class="directory-card__name">
      <button
        type="button"
        class="directory-card__name-copy-btn"
        title="組織名をコピー"
        @click=${() => onCopy("組織名", trimmedDepartment)}
      >
        ${trimmedDepartment}
      </button>
    </h3>
  `;
}

function renderOrganizationTitleTag(
  title: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="directory-card__inline-copy-btn"
      title="役職をコピー"
      aria-label=${`役職 ${trimmedTitle} をコピー`}
      @click=${() => onCopy("役職", trimmedTitle)}
    >
      <wa-tag size="s">${trimmedTitle}</wa-tag>
    </button>
  `;
}

function renderOrganizationHeader(
  org: OrganizationRecord,
  callbacks: OrganizationCardCallbacks,
): TemplateResult {
  const onCopyRecord = callbacks.onCopyRecord
    ? (format: RecordCopyFormat) => callbacks.onCopyRecord?.(org, format)
    : undefined;
  const onEdit = callbacks.onEdit ? () => callbacks.onEdit?.(org) : undefined;
  const onDelete = callbacks.onDelete
    ? () => callbacks.onDelete?.(org)
    : undefined;

  return html`
    <div class="directory-card__header">
      <div class="directory-card__title-group">
        ${renderOrganizationName(org.department, callbacks.onCopy)}
        ${renderOrganizationTitleTag(org.title, callbacks.onCopy)}
      </div>
      ${renderCardActions(onEdit, onDelete, onCopyRecord)}
    </div>
  `;
}

function renderOrganizationPlace(
  org: OrganizationRecord,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  const placeInfo = [org.location.trim(), org.extra.trim()]
    .filter(Boolean)
    .join(" / ");
  if (!placeInfo) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="directory-card__place"
      title="場所をコピー"
      aria-label=${`場所 ${placeInfo} をコピー`}
      @click=${() => onCopy("場所", placeInfo)}
    >
      <wa-icon
        class="directory-card__place-icon"
        name="location-dot-solid-full"
      ></wa-icon>
      <span>${placeInfo}</span>
    </button>
  `;
}

function renderOrganizationNotes(
  notes: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  const trimmedNotes = notes.trim();
  if (!trimmedNotes) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="directory-card__notes"
      title="備考をコピー"
      aria-label=${`備考 ${trimmedNotes} をコピー`}
      @click=${() => onCopy("備考", trimmedNotes)}
    >
      <wa-icon
        class="directory-card__notes-icon"
        name="note-sticky-solid-full"
      ></wa-icon>
      <span class="directory-card__notes-text">${trimmedNotes}</span>
    </button>
  `;
}

/**
 * 組織カードのテンプレートをレンダリングする
 */
export function renderOrganizationCard(
  org: OrganizationRecord,
  _index: number,
  callbacks: OrganizationCardCallbacks,
): TemplateResult {
  const orgKey = getOrganizationKey(org);

  return html`
    <article class="directory-card" data-org-key=${orgKey}>
      ${renderOrganizationHeader(org, callbacks)}
      ${renderOrganizationContacts(org, callbacks.onCopy)}
      ${renderOrganizationPlace(org, callbacks.onCopy)}
      ${renderOrganizationNotes(org.notes, callbacks.onCopy)}
    </article>
  `;
}
