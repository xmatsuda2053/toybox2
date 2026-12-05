import { html, nothing, type TemplateResult } from "lit";
import type { RecordCopyFormat } from "../utils/directory-clipboard.utils";

export function renderCopyChip(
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

export function renderTextCopyButton(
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

export function renderCardNameHeading(
  trimmedValue: string,
  emptyFallback: string,
  copyLabel: string,
  copyTitle: string,
  onCopy: (label: string, value: string) => void,
): TemplateResult {
  if (!trimmedValue) {
    return html`<h3 class="directory-card__name">${emptyFallback}</h3>`;
  }

  return html`
    <h3 class="directory-card__name">
      <button
        type="button"
        class="directory-card__name-copy-btn"
        title=${copyTitle}
        @click=${() => onCopy(copyLabel, trimmedValue)}
      >
        ${trimmedValue}
      </button>
    </h3>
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

export function renderCardActions(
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
