import { html, nothing, type TemplateResult } from "lit";
import type { OrganizationRecord } from "../models/directory.model";
import { getOrganizationKey } from "../utils/directory-filter.utils";
import type { RecordCopyFormat } from "../utils/directory-clipboard.utils";
import {
  renderCardActions,
  renderCardNameHeading,
  renderCopyChip,
} from "./directory-card-shared";
import {
  renderStaffCard,
  type StaffCardCallbacks,
} from "./staff-card.template";
import {
  renderOtherCard,
  type OtherCardCallbacks,
} from "./other-card.template";

export {
  renderOtherCard,
  renderStaffCard,
  type OtherCardCallbacks,
  type StaffCardCallbacks,
};

export interface OrganizationCardCallbacks {
  onCopy: (label: string, value: string) => void;
  onCopyRecord?: (org: OrganizationRecord, format: RecordCopyFormat) => void;
  onEdit?: (org: OrganizationRecord) => void;
  onDelete?: (org: OrganizationRecord) => void;
}

function renderOrganizationContacts(
  org: OrganizationRecord,
  onCopy: (label: string, value: string) => void,
): TemplateResult {
  return html`
    <div class="directory-card__contacts">
      ${renderCopyChip(
        "hashtag-solid-full",
        "内線",
        org.extensionNumber,
        onCopy,
      )}
      ${renderCopyChip("phone-solid-full", "外線", org.phoneNumber, onCopy)}
      ${renderCopyChip("fax-solid-full", "FAX", org.faxNumber, onCopy)}
    </div>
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
        ${renderCardNameHeading(
          org.department.trim(),
          "（所属未設定）",
          "組織名",
          "組織名をコピー",
          callbacks.onCopy,
        )}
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
