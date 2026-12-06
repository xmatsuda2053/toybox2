import { html, nothing, type HTMLTemplateResult } from "lit";
import { TAG_COLOR_VARIANTS } from "../../constants/template.constants";
import type { ListSetRecord, TagRecord } from "../../db/models/index";
import type { TagColorVariant } from "../../types/domain/template.type";

const TAG_COLOR_LABELS: Record<TagColorVariant, string> = {
  neutral: "グレー",
  brand: "ブルー",
  success: "グリーン",
  warning: "イエロー",
  danger: "レッド",
  purple: "パープル",
  pink: "ピンク",
  cyan: "シアン",
  orange: "オレンジ",
  indigo: "インディゴ",
};

export interface TagTabCallbacks {
  onChangeDraftName: (name: string) => void;
  onChangeDraftColor: (color: TagColorVariant) => void;
  onCreateTag: () => void;
  onUpdateTag: (
    id: number,
    patch: { name?: string; colorVariant?: TagColorVariant },
  ) => void;
  onMoveTag: (id: number, dir: -1 | 1) => void;
  onRequestDeleteTag: (tag: TagRecord) => void;
}

export interface ListSetTabCallbacks {
  onChangeDraftName: (name: string) => void;
  onCreateListSet: () => void;
  onUpdateListSetName: (id: number, name: string) => void;
  onAddOptionToSet: (listSet: ListSetRecord, label: string) => void;
  onMoveOptionInSet: (
    listSet: ListSetRecord,
    index: number,
    dir: -1 | 1,
  ) => void;
  onRemoveOptionFromSet: (listSet: ListSetRecord, index: number) => void;
  onRequestDeleteListSet: (listSet: ListSetRecord) => void;
}

function readValue(e: Event): string {
  const target = e.target as { value?: string } | null;
  return target?.value ?? "";
}

function renderColorSelect(
  selected: TagColorVariant,
  ariaLabel: string,
  onChange: (color: TagColorVariant) => void,
): HTMLTemplateResult {
  return html`
    <wa-select
      size="s"
      aria-label="${ariaLabel}"
      .value=${selected}
      @change=${(e: Event) => onChange(readValue(e) as TagColorVariant)}
    >
      ${TAG_COLOR_VARIANTS.map(
        (variant) =>
          html`<wa-option value="${variant}"
            >${TAG_COLOR_LABELS[variant]}</wa-option
          >`,
      )}
    </wa-select>
  `;
}

function renderTagRowActions(
  tag: TagRecord,
  id: number,
  index: number,
  total: number,
  cb: TagTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__actions">
      <wa-button
        size="s"
        appearance="plain"
        aria-label="上へ移動"
        ?disabled=${index === 0}
        @click=${() => cb.onMoveTag(id, -1)}
      >
        <wa-icon name="angle-up-solid-full"></wa-icon>
      </wa-button>
      <wa-button
        size="s"
        appearance="plain"
        aria-label="下へ移動"
        ?disabled=${index === total - 1}
        @click=${() => cb.onMoveTag(id, 1)}
      >
        <wa-icon name="angle-down-solid-full"></wa-icon>
      </wa-button>
      <wa-button
        class="settings-view__delete-btn"
        size="s"
        appearance="plain"
        aria-label="タグを削除"
        @click=${() => cb.onRequestDeleteTag(tag)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
    </div>
  `;
}

function renderTagRow(
  tag: TagRecord,
  index: number,
  total: number,
  cb: TagTabCallbacks,
): HTMLTemplateResult {
  const id = tag.id;
  if (id === undefined) return html``;
  return html`
    <div class="settings-view__item">
      <wa-tag size="s" class="fillcraft-tag fillcraft-tag--${tag.colorVariant}">
        ${tag.name}
      </wa-tag>
      <wa-input
        class="settings-view__grow"
        size="s"
        aria-label="${tag.name} の名前"
        .value=${tag.name}
        @change=${(e: Event) => cb.onUpdateTag(id, { name: readValue(e) })}
      ></wa-input>
      ${renderColorSelect(tag.colorVariant, `${tag.name} の色`, (color) =>
        cb.onUpdateTag(id, { colorVariant: color }),
      )}
      ${renderTagRowActions(tag, id, index, total, cb)}
    </div>
  `;
}

function renderNewTagCard(
  draftName: string,
  draftColor: TagColorVariant,
  cb: TagTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__card settings-view__card--create">
      <div class="settings-view__card-title settings-view__card-title--create">
        <wa-icon name="plus-solid-full"></wa-icon>
        <span>タグを追加</span>
      </div>
      <div class="settings-view__row">
        <wa-input
          id="settings-new-tag-name"
          class="settings-view__grow"
          size="s"
          placeholder="タグ名..."
          .value=${draftName}
          @input=${(e: Event) => cb.onChangeDraftName(readValue(e))}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            cb.onCreateTag();
          }}
        ></wa-input>
        ${renderColorSelect(draftColor, "新規タグの色", cb.onChangeDraftColor)}
        <wa-button
          id="btn-create-tag"
          size="s"
          variant="brand"
          ?disabled=${draftName.trim().length === 0}
          @click=${cb.onCreateTag}
        >
          追加
        </wa-button>
      </div>
    </div>
  `;
}

/** タグ設定タブの内容を描画する */
export function renderTagsSettingsPanel(
  tags: readonly TagRecord[],
  draftName: string,
  draftColor: TagColorVariant,
  cb: TagTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__panel">
      ${renderNewTagCard(draftName, draftColor, cb)}
      <div class="settings-view__card">
        <div class="settings-view__card-title">登録済みタグ一覧</div>
        ${
          tags.length === 0
            ? html`<div class="settings-view__empty">
                タグが登録されていません
              </div>`
            : html`<div class="settings-view__list">
                ${tags.map((tag, idx) =>
                  renderTagRow(tag, idx, tags.length, cb),
                )}
              </div>`
        }
      </div>
    </div>
  `;
}

function renderListSetOptionRow(
  listSet: ListSetRecord,
  opt: string,
  idx: number,
  cb: ListSetTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__option-row">
      <span>${opt}</span>
      <div class="settings-view__actions">
        <wa-button
          size="s"
          appearance="plain"
          aria-label="上へ移動"
          ?disabled=${idx === 0}
          @click=${() => cb.onMoveOptionInSet(listSet, idx, -1)}
        >
          <wa-icon name="angle-up-solid-full"></wa-icon>
        </wa-button>
        <wa-button
          size="s"
          appearance="plain"
          aria-label="下へ移動"
          ?disabled=${idx === listSet.options.length - 1}
          @click=${() => cb.onMoveOptionInSet(listSet, idx, 1)}
        >
          <wa-icon name="angle-down-solid-full"></wa-icon>
        </wa-button>
        <wa-button
          class="settings-view__delete-btn"
          size="s"
          appearance="plain"
          aria-label="項目を削除"
          @click=${() => cb.onRemoveOptionFromSet(listSet, idx)}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
      </div>
    </div>
  `;
}

function renderListSetOptionAddRow(
  listSet: ListSetRecord,
  inputId: string,
  cb: ListSetTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__row">
      <wa-input
        id="${inputId}"
        class="settings-view__grow"
        size="s"
        placeholder="項目を追加..."
        @keydown=${(e: KeyboardEvent) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          const input = e.target as HTMLInputElement & { value: string };
          cb.onAddOptionToSet(listSet, input.value);
          input.value = "";
        }}
      ></wa-input>
      <wa-button
        size="s"
        variant="brand"
        appearance="outlined"
        aria-label="項目を追加"
        @click=${(e: Event) => {
          const parent = (e.currentTarget as HTMLElement).parentElement;
          const input = parent?.querySelector<HTMLInputElement>(`#${inputId}`);
          if (!input) return;
          cb.onAddOptionToSet(listSet, input.value);
          input.value = "";
        }}
      >
        <wa-icon name="plus-solid-full"></wa-icon>
      </wa-button>
    </div>
  `;
}

function renderListSetCard(
  listSet: ListSetRecord,
  cb: ListSetTabCallbacks,
): HTMLTemplateResult {
  const id = listSet.id;
  if (id === undefined) return html``;
  const inputId = `listset-add-opt-${id}`;
  return html`
    <div class="settings-view__listset-item">
      <div class="settings-view__listset-header">
        <wa-input
          class="settings-view__grow"
          size="s"
          aria-label="リストセット名"
          .value=${listSet.name}
          @change=${(e: Event) => cb.onUpdateListSetName(id, readValue(e))}
        ></wa-input>
        <wa-button
          class="settings-view__delete-btn"
          size="s"
          appearance="plain"
          aria-label="リストセットを削除"
          @click=${() => cb.onRequestDeleteListSet(listSet)}
        >
          <wa-icon name="trash-solid-full"></wa-icon>
        </wa-button>
      </div>
      ${renderListSetOptionAddRow(listSet, inputId, cb)}
      ${
        listSet.options.length > 0
          ? html`<div class="settings-view__option-list">
              ${listSet.options.map((opt, idx) =>
                renderListSetOptionRow(listSet, opt, idx, cb),
              )}
            </div>`
          : nothing
      }
    </div>
  `;
}

function renderNewListSetCard(
  draftName: string,
  cb: ListSetTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__card settings-view__card--create">
      <div class="settings-view__card-title settings-view__card-title--create">
        <wa-icon name="plus-solid-full"></wa-icon>
        <span>リストセットを追加</span>
      </div>
      <div class="settings-view__row">
        <wa-input
          id="settings-new-listset-name"
          class="settings-view__grow"
          size="s"
          placeholder="リストセット名..."
          .value=${draftName}
          @input=${(e: Event) => cb.onChangeDraftName(readValue(e))}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            cb.onCreateListSet();
          }}
        ></wa-input>
        <wa-button
          id="btn-create-listset"
          size="s"
          variant="brand"
          ?disabled=${draftName.trim().length === 0}
          @click=${cb.onCreateListSet}
        >
          作成
        </wa-button>
      </div>
    </div>
  `;
}

/** リストセット設定タブの内容を描画する */
export function renderListSetsSettingsPanel(
  listSets: readonly ListSetRecord[],
  draftName: string,
  cb: ListSetTabCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="settings-view__panel">
      ${renderNewListSetCard(draftName, cb)}
      <div class="settings-view__card">
        <div class="settings-view__card-title">登録済みリストセット一覧</div>
        ${
          listSets.length === 0
            ? html`<div class="settings-view__empty">
                リストセットが登録されていません
              </div>`
            : html`<div class="settings-view__list">
                ${listSets.map((ls) => renderListSetCard(ls, cb))}
              </div>`
        }
      </div>
    </div>
  `;
}
