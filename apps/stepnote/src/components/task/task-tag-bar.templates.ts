import { html, nothing, type HTMLTemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import "@shared/components";
import { TAG_VARIANT_LIST } from "@/constants/tag.constants.js";
import type {
  TagRecord,
  TagSetRecord,
  TagVariant,
} from "@/db/models/tag.model.js";
import {
  normalizeTagName,
  normalizeTagVariant,
  resolveWaTagVariant,
} from "@/utils/tag.utils.js";
import { canCreateNewTag } from "./task-tag-bar.utils.js";

/**
 * タグチップ1件を描画する
 */
export function renderTagChip(
  tag: TagRecord,
  onRemove: (tagId?: number) => void,
): HTMLTemplateResult {
  return html`
    <wa-tag
      class="task-tag-bar__tag stepnote-tag stepnote-tag--${tag.variant}"
      size="s"
      pill
      appearance="filled"
      variant=${resolveWaTagVariant(tag.variant)}
      with-remove
      title=${tag.description || tag.name}
      @wa-remove=${() => onRemove(tag.id)}
    >
      ${tag.name}
    </wa-tag>
  `;
}

/**
 * 省略表示 (+N) ボタンおよび全タグ確認ポップオーバーを描画する
 */
export function renderTagBarOverflowControl(
  assigned: readonly TagRecord[],
  hiddenCount: number,
  onRemove: (tagId?: number) => void,
): HTMLTemplateResult | typeof nothing {
  if (hiddenCount <= 0) {
    return nothing;
  }

  return html`
    <wa-button
      id="task-tag-bar-overflow-btn"
      class="task-tag-bar__overflow-btn"
      variant="neutral"
      appearance="outlined"
      size="xs"
      pill
      aria-label="すべてのタグを表示"
    >
      +${hiddenCount}
    </wa-button>
    <wa-popover
      for="task-tag-bar-overflow-btn"
      class="task-tag-bar__overflow-popover"
      placement="bottom-start"
    >
      <div class="task-tag-bar__popover-body">
        <div class="task-tag-bar__popover-header">
          付与中のタグ（${assigned.length}件）
        </div>
        <div class="task-tag-bar__overflow-list">
          ${assigned.map((tag) => renderTagChip(tag, onRemove))}
        </div>
      </div>
    </wa-popover>
  `;
}

/**
 * ポップオーバー内の既存タグチェックリストを描画する
 */
export function renderTagChecklist(
  filteredTags: readonly TagRecord[],
  assignedIdSet: ReadonlySet<number>,
  onToggleTag: (tagId?: number) => void,
): HTMLTemplateResult {
  if (filteredTags.length === 0) {
    return html`<div class="task-tag-bar__empty">
      一致するタグがありません
    </div>`;
  }

  return html`
    <div class="task-tag-bar__checklist">
      ${filteredTags.map((tag) => {
        const checked = tag.id !== undefined && assignedIdSet.has(tag.id);
        return html`
          <div class="task-tag-bar__check-item">
            <wa-checkbox
              size="s"
              class="task-tag-bar__checkbox"
              .checked=${live(checked)}
              @change=${() => onToggleTag(tag.id)}
            >
              <wa-tag
                size="xs"
                pill
                appearance="filled"
                class="stepnote-tag stepnote-tag--${tag.variant}"
                variant=${resolveWaTagVariant(tag.variant)}
                title=${tag.description}
              >
                ${tag.name}
              </wa-tag>
            </wa-checkbox>
          </div>
        `;
      })}
    </div>
  `;
}

/**
 * 新規タグのカラー選択セレクトを描画する
 */
export function renderTagVariantSelect(
  newTagVariant: TagVariant,
  onStopPopupEvent: (e: Event) => void,
  onVariantChange: (variant: TagVariant) => void,
): HTMLTemplateResult {
  return html`
    <wa-select
      size="s"
      class="task-tag-bar__variant-select task-tag-bar__variant-select--${newTagVariant}"
      .value=${newTagVariant}
      @wa-show=${onStopPopupEvent}
      @wa-after-show=${onStopPopupEvent}
      @wa-hide=${onStopPopupEvent}
      @wa-after-hide=${onStopPopupEvent}
      @change=${(e: Event) => {
        const target = e.target as HTMLElement & { value?: string };
        onVariantChange(normalizeTagVariant(target.value));
      }}
    >
      ${TAG_VARIANT_LIST.map(
        (opt) => html`
          <wa-option
            class="task-tag-bar__variant-option task-tag-bar__variant-option--${opt.value}"
            value=${opt.value}
            >${opt.label}</wa-option
          >
        `,
      )}
    </wa-select>
  `;
}

/** 新規タグ作成セクション用オプション */
export interface CreateTagSectionOptions {
  allTags: readonly TagRecord[];
  searchKeyword: string;
  newTagDescription: string;
  newTagVariant: TagVariant;
  onStopPopupEvent: (e: Event) => void;
  onDescriptionInput: (value: string) => void;
  onVariantChange: (variant: TagVariant) => void;
  onCreateAndAttach: () => void | Promise<void>;
}

/**
 * ポップオーバー内の新規タグ作成セクションを描画する
 */
export function renderCreateTagSection(
  options: CreateTagSectionOptions,
): HTMLTemplateResult | typeof nothing {
  const normalized = normalizeTagName(options.searchKeyword);
  if (!canCreateNewTag(options.allTags, normalized)) {
    return nothing;
  }

  return html`
    <div class="task-tag-bar__create-section">
      <span class="task-tag-bar__create-title">
        新規タグ「#${normalized}」を作成
      </span>
      <wa-input
        size="s"
        class="task-tag-bar__desc-input"
        placeholder="説明（任意）"
        .value=${options.newTagDescription}
        @input=${(e: Event) => {
          options.onDescriptionInput((e.target as HTMLInputElement).value);
        }}
      ></wa-input>
      <div class="task-tag-bar__create-row">
        ${renderTagVariantSelect(
          options.newTagVariant,
          options.onStopPopupEvent,
          options.onVariantChange,
        )}
        <wa-button size="s" variant="brand" @click=${options.onCreateAndAttach}>
          追加
        </wa-button>
      </div>
    </div>
  `;
}

/** タグセット一括追加セクション用オプション */
export interface TagSetSectionOptions {
  tagSets: readonly TagSetRecord[];
  selectedTagSetId: string;
  onStopPopupEvent: (e: Event) => void;
  onSelectTagSet: (id: string) => void;
  onApplyTagSet: () => void | Promise<void>;
}

/**
 * ポップオーバー内のタグセット一括追加セクションを描画する
 */
export function renderTagSetSection(
  options: TagSetSectionOptions,
): HTMLTemplateResult | typeof nothing {
  if (options.tagSets.length === 0) {
    return nothing;
  }

  return html`
    <div class="task-tag-bar__tagset-section">
      <span class="task-tag-bar__create-title">タグセットから一括追加</span>
      <div class="task-tag-bar__tagset-row">
        <wa-select
          size="s"
          class="task-tag-bar__tagset-select"
          placeholder="セットを選択..."
          .value=${options.selectedTagSetId}
          @wa-show=${options.onStopPopupEvent}
          @wa-after-show=${options.onStopPopupEvent}
          @wa-hide=${options.onStopPopupEvent}
          @wa-after-hide=${options.onStopPopupEvent}
          @change=${(e: Event) => {
            const target = e.target as HTMLElement & { value?: string };
            options.onSelectTagSet(target.value ?? "");
          }}
        >
          ${options.tagSets.map(
            (set) => html`
              <wa-option value=${String(set.id ?? "")}>${set.name}</wa-option>
            `,
          )}
        </wa-select>
        <wa-button
          size="s"
          variant="brand"
          class="task-tag-bar__tagset-apply-btn"
          ?disabled=${!options.selectedTagSetId}
          @click=${options.onApplyTagSet}
        >
          適用
        </wa-button>
      </div>
    </div>
  `;
}

/**
 * タグ検索／新規作成入力欄を描画する
 */
export function renderAddSearchInput(
  searchKeyword: string,
  onInput: (keyword: string) => void,
  onEnter: () => void | Promise<void>,
): HTMLTemplateResult {
  return html`
    <wa-input
      size="s"
      class="task-tag-bar__search-input"
      placeholder="タグを検索または新規作成..."
      .value=${searchKeyword}
      @input=${(e: Event) => {
        onInput((e.target as HTMLInputElement).value);
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === "Enter") {
          e.preventDefault();
          void onEnter();
        }
      }}
    ></wa-input>
  `;
}

/** タグ追加・編集ポップオーバー描画オプション */
export interface TagBarAddControlOptions {
  onAfterHide: (e: Event) => void;
  tagSetSectionContent: HTMLTemplateResult | typeof nothing;
  searchInputContent: HTMLTemplateResult;
  checklistContent: HTMLTemplateResult;
  createSectionContent: HTMLTemplateResult | typeof nothing;
}

/**
 * タグ追加・編集トリガーボタンおよびポップオーバーを描画する
 */
export function renderTagBarAddControl(
  options: TagBarAddControlOptions,
): HTMLTemplateResult {
  return html`
    <wa-tooltip for="task-tag-bar-add-btn" placement="bottom" trigger="hover">
      タグを追加・編集
    </wa-tooltip>
    <wa-button
      id="task-tag-bar-add-btn"
      class="task-tag-bar__btn-add"
      variant="neutral"
      appearance="plain"
      size="s"
      aria-label="タグを追加・編集"
    >
      <wa-icon
        class="task-tag-bar__btn-add-icon"
        library="my-icons"
        name="tags-solid-full"
        label="タグを追加・編集"
      ></wa-icon>
    </wa-button>
    <wa-popover
      for="task-tag-bar-add-btn"
      class="task-tag-bar__add-popover"
      placement="bottom-start"
      @wa-after-hide=${options.onAfterHide}
    >
      <div class="task-tag-bar__popover-body">
        ${options.tagSetSectionContent} ${options.searchInputContent}
        ${options.checklistContent} ${options.createSectionContent}
      </div>
    </wa-popover>
  `;
}

/**
 * 幅計測用の非表示タグ一覧を描画する
 */
export function renderTagBarMeasureLayer(
  assigned: readonly TagRecord[],
  skipMeasure: boolean = false,
): HTMLTemplateResult | typeof nothing {
  if (skipMeasure || assigned.length === 0) {
    return nothing;
  }

  return html`
    <div class="task-tag-bar__measure" aria-hidden="true">
      ${assigned.map(
        (tag) => html`
          <wa-tag
            class="task-tag-bar__measure-item stepnote-tag"
            size="s"
            pill
            appearance="filled"
            with-remove
          >
            ${tag.name}
          </wa-tag>
        `,
      )}
    </div>
  `;
}
