import { html, nothing, type TemplateResult } from "lit";
import type { OtherRecord } from "../models/directory.model";
import type { RecordCopyFormat } from "../utils/directory-clipboard.utils";
import {
  renderCardActions,
  renderCardNameHeading,
  renderCopyChip,
  renderTextCopyButton,
} from "./directory-card-shared";

export interface OtherCardCallbacks {
  onCopy: (label: string, value: string) => void;
  onCopyRecord?: (other: OtherRecord, format: RecordCopyFormat) => void;
  onEdit?: (other: OtherRecord) => void;
  onDelete?: (other: OtherRecord) => void;
}

function renderOtherTitleTag(
  title: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  const trimmed = title.trim();
  if (!trimmed) {
    return nothing;
  }

  return html`
    <button
      type="button"
      class="directory-card__inline-copy-btn directory-card__inline-copy-btn--center"
      title="役職をコピー"
      aria-label=${`役職 ${trimmed} をコピー`}
      @click=${() => onCopy("役職", trimmed)}
    >
      <wa-tag size="s">${trimmed}</wa-tag>
    </button>
  `;
}

function renderOtherDepartmentMeta(
  other: OtherRecord,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  const dept = other.department.trim();
  const title = other.title.trim();
  if (!dept && !title) {
    return nothing;
  }

  return html`
    <div class="directory-card__meta-row">
      <div class="directory-card__dept-group directory-card__dept-group--other">
        ${
          dept
            ? renderTextCopyButton(
                "directory-card__sub directory-card__sub--inline",
                "所属",
                dept,
                onCopy,
                `${dept}（所属をコピー）`,
              )
            : nothing
        }
        ${renderOtherTitleTag(title, onCopy)}
      </div>
    </div>
  `;
}

function renderOtherContacts(
  other: OtherRecord,
  onCopy: (label: string, value: string) => void,
): TemplateResult | typeof nothing {
  const hasPhone = other.phoneNumber.trim().length > 0;
  const hasFax = other.faxNumber.trim().length > 0;
  const emails = other.emails.filter((email) => email.trim().length > 0);
  if (!hasPhone && !hasFax && emails.length === 0) {
    return nothing;
  }

  return html`
    <div class="directory-card__contacts">
      ${renderCopyChip(
        "phone-solid-full",
        "電話番号",
        other.phoneNumber,
        onCopy,
      )}
      ${renderCopyChip("fax-solid-full", "FAX", other.faxNumber, onCopy)}
      ${emails.map((email) =>
        renderCopyChip("envelope-solid-full", "メール", email, onCopy),
      )}
    </div>
  `;
}

/**
 * その他（外部業者等）カードのテンプレートをレンダリングする
 */
export function renderOtherCard(
  other: OtherRecord,
  _index: number,
  callbacks: OtherCardCallbacks,
): TemplateResult {
  const onCopyRecord = callbacks.onCopyRecord
    ? (format: RecordCopyFormat) => callbacks.onCopyRecord?.(other, format)
    : undefined;
  const onEdit = callbacks.onEdit ? () => callbacks.onEdit?.(other) : undefined;
  const onDelete = callbacks.onDelete
    ? () => callbacks.onDelete?.(other)
    : undefined;
  const trimmedCompany = other.companyName.trim();

  return html`
    <article class="directory-card">
      <div class="directory-card__header">
        <div class="directory-card__name-stack">
          ${renderCardNameHeading(
            other.contactName.trim(),
            "（担当者名未設定）",
            "担当者名",
            "担当者名をコピー",
            callbacks.onCopy,
          )}
          ${renderTextCopyButton(
            "directory-card__sub",
            "会社名",
            trimmedCompany,
            callbacks.onCopy,
            `${trimmedCompany}（会社名をコピー）`,
          )}
        </div>
        ${renderCardActions(onEdit, onDelete, onCopyRecord)}
      </div>
      ${renderOtherDepartmentMeta(other, callbacks.onCopy)}
      ${renderOtherContacts(other, callbacks.onCopy)}
    </article>
  `;
}
