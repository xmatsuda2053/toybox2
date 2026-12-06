import {
  LitElement,
  html,
  unsafeCSS,
  nothing,
  type HTMLTemplateResult,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import { fillCraftContext, layoutUiContext } from "../../contexts/index";
import { ControllerSubscriber } from "../../controllers/base-reactive.controller";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { TagRecord, TemplateRecord } from "../../db/models/index";
import styles from "./category-pane.scss?inline";

const UNCATEGORIZED_FILTER_VALUE = "__uncategorized__";

function readSelectValues(target: EventTarget | null): string[] {
  const select = target as { value?: string | string[] } | null;
  if (Array.isArray(select?.value)) return select.value;
  return select?.value ? [select.value] : [];
}

/**
 * 第2ペイン：タグフィルタ＋定型文一覧ペイン
 */
@customElement("category-pane")
export class CategoryPane extends LitElement {
  public static override styles = unsafeCSS(styles);

  private readonly subscriber = new ControllerSubscriber(this);
  private _fillCraftController?: FillCraftController;
  private _layoutUiController?: LayoutUIController;

  @state()
  private deleteTarget: TemplateRecord | null = null;

  @consume({ context: fillCraftContext, subscribe: true })
  @property({ attribute: false })
  public set fillCraftController(controller: FillCraftController | undefined) {
    this._fillCraftController = this.subscriber.bind(
      "fillCraft",
      this._fillCraftController,
      controller,
    );
  }

  public get fillCraftController(): FillCraftController | undefined {
    return this._fillCraftController;
  }

  @consume({ context: layoutUiContext, subscribe: true })
  @property({ attribute: false })
  public set layoutUiController(controller: LayoutUIController | undefined) {
    this._layoutUiController = this.subscriber.bind(
      "layoutUi",
      this._layoutUiController,
      controller,
    );
  }

  public get layoutUiController(): LayoutUIController | undefined {
    return this._layoutUiController;
  }

  public handleCreateTemplate = async (): Promise<void> => {
    if (!this.fillCraftController) return;
    await this.fillCraftController.createTemplate();
    this.layoutUiController?.setTemplateMode("edit");
  };

  public handleSelectTemplate = (templateId: number | undefined): void => {
    if (templateId === undefined) return;
    this.fillCraftController?.selectTemplate(templateId);
    this.layoutUiController?.setTemplateMode("create");
  };

  public handleEditTemplate = (
    e: Event,
    templateId: number | undefined,
  ): void => {
    e.stopPropagation();
    if (templateId === undefined) return;
    if (this.fillCraftController?.state.selectedTemplateId !== templateId) {
      this.fillCraftController?.selectTemplate(templateId);
    }
    this.layoutUiController?.setTemplateMode("edit");
  };

  public handleClearTagFilter = async (): Promise<void> => {
    await this.fillCraftController?.setTagFilter([], false);
  };

  public handleTagFilterChange = async (
    rawValues: readonly string[],
  ): Promise<void> => {
    if (!this.fillCraftController) return;
    const wasUncategorized = this.fillCraftController.state.uncategorizedOnly;
    const hasUncategorized = rawValues.includes(UNCATEGORIZED_FILTER_VALUE);
    const tagIds = rawValues
      .filter((v) => v !== UNCATEGORIZED_FILTER_VALUE)
      .map((v) => Number(v))
      .filter((n) => Number.isFinite(n));

    if (hasUncategorized && !wasUncategorized) {
      await this.fillCraftController.setTagFilter([], true);
      return;
    }
    if (hasUncategorized && tagIds.length === 0) {
      await this.fillCraftController.setTagFilter([], true);
      return;
    }
    await this.fillCraftController.setTagFilter(tagIds, false);
  };

  private handleRequestDelete = (e: Event, template: TemplateRecord): void => {
    e.stopPropagation();
    this.deleteTarget = template;
  };

  private handleCancelDelete = (): void => {
    this.deleteTarget = null;
  };

  private handleConfirmDelete = async (): Promise<void> => {
    const id = this.deleteTarget?.id;
    this.deleteTarget = null;
    if (id !== undefined) {
      await this.fillCraftController?.deleteTemplate(id);
    }
  };

  private renderTagFilterSelect(): HTMLTemplateResult {
    const state = this.fillCraftController?.state;
    const tags = state?.tags ?? [];
    const selectedTagIds = state?.selectedTagIds ?? [];
    const uncategorizedOnly = state?.uncategorizedOnly ?? false;
    const selectedValues = uncategorizedOnly
      ? [UNCATEGORIZED_FILTER_VALUE]
      : selectedTagIds.map((id) => String(id));

    return html`
      <div class="category-pane__filters" aria-label="タグフィルタ">
        <wa-select
          id="category-tag-filter"
          class="category-pane__filter-select"
          size="s"
          placeholder="タグで絞り込み（すべて）"
          multiple
          with-clear
          max-options-visible="3"
          .value=${selectedValues}
          @change=${(e: Event) =>
            void this.handleTagFilterChange(readSelectValues(e.target))}
          @wa-clear=${() => void this.handleClearTagFilter()}
        >
          <wa-option
            value="${UNCATEGORIZED_FILTER_VALUE}"
            ?selected=${uncategorizedOnly}
          >
            未分類
          </wa-option>
          ${tags.length > 0 ? html`<wa-divider></wa-divider>` : nothing}
          ${tags.map(
            (tag) => html`
              <wa-option
                value="${String(tag.id ?? "")}"
                ?selected=${
                  !uncategorizedOnly &&
                  tag.id !== undefined &&
                  selectedTagIds.includes(tag.id)
                }
              >
                ${tag.name}
              </wa-option>
            `,
          )}
        </wa-select>
      </div>
    `;
  }

  private renderTemplateTags(
    tagIds: readonly number[],
    tagMap: ReadonlyMap<number, TagRecord>,
  ): HTMLTemplateResult | typeof nothing {
    if (tagIds.length === 0) return nothing;
    return html`
      <div class="category-pane__item-tags">
        ${tagIds.map((tagId) => {
          const tag = tagMap.get(tagId);
          if (!tag) return nothing;
          return html`
            <wa-tag
              size="s"
              class="fillcraft-tag fillcraft-tag--${tag.colorVariant}"
            >
              ${tag.name}
            </wa-tag>
          `;
        })}
      </div>
    `;
  }

  private renderTemplateActions(template: TemplateRecord): HTMLTemplateResult {
    const idSuffix = template.id ?? "new";
    const editBtnId = `btn-edit-template-${idSuffix}`;
    const deleteBtnId = `btn-delete-template-${idSuffix}`;

    return html`
      <div class="category-pane__item-actions">
        <wa-button
          id="${editBtnId}"
          class="category-pane__action-btn category-pane__edit-btn"
          size="s"
          appearance="plain"
          aria-label="定型文を編集"
          @click=${(e: Event) => this.handleEditTemplate(e, template.id)}
        >
          <wa-icon name="pen-to-square-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="${editBtnId}" trigger="hover">編集</wa-tooltip>
        <wa-button
          id="${deleteBtnId}"
          class="category-pane__action-btn category-pane__delete-btn"
          size="s"
          appearance="plain"
          aria-label="定型文を削除"
          @click=${(e: Event) => this.handleRequestDelete(e, template)}
        >
          <wa-icon name="trash-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="${deleteBtnId}" trigger="hover">削除</wa-tooltip>
      </div>
    `;
  }

  private renderTemplateItem(
    template: TemplateRecord,
    selectedId: number | null,
    tagMap: ReadonlyMap<number, TagRecord>,
  ): HTMLTemplateResult {
    const isSelected = template.id !== undefined && template.id === selectedId;
    const itemCls = isSelected
      ? "category-pane__item category-pane__item--active"
      : "category-pane__item";

    return html`
      <div
        class="${itemCls}"
        role="button"
        tabindex="0"
        @click=${() => this.handleSelectTemplate(template.id)}
      >
        <div class="category-pane__item-body">
          <div class="category-pane__item-title">${template.title}</div>
          ${this.renderTemplateTags(template.tagIds, tagMap)}
        </div>
        ${this.renderTemplateActions(template)}
      </div>
    `;
  }

  private renderDeleteDialog(): HTMLTemplateResult {
    return html`
      <wa-dialog
        class="category-pane__dialog"
        label="定型文の削除"
        ?open=${this.deleteTarget !== null}
        @wa-after-hide=${this.handleCancelDelete}
      >
        <p>「${this.deleteTarget?.title ?? ""}」を削除しますか？</p>
        <wa-button
          slot="footer"
          variant="neutral"
          @click=${this.handleCancelDelete}
        >
          キャンセル
        </wa-button>
        <wa-button
          slot="footer"
          variant="danger"
          @click=${this.handleConfirmDelete}
        >
          削除
        </wa-button>
      </wa-dialog>
    `;
  }

  public override render(): HTMLTemplateResult {
    const state = this.fillCraftController?.state;
    const templates = state?.filteredTemplates ?? [];
    const selectedId = state?.selectedTemplateId ?? null;
    const tagMap = new Map<number, TagRecord>();
    for (const tag of state?.tags ?? []) {
      if (tag.id !== undefined) tagMap.set(tag.id, tag);
    }

    return html`
      <div class="category-pane">
        <header class="category-pane__header">
          <span class="category-pane__title">テンプレート</span>
          <wa-button
            id="btn-template-create"
            variant="neutral"
            size="s"
            appearance="plain"
            aria-label="新規定型文を作成"
            @click=${this.handleCreateTemplate}
          >
            <wa-icon
              class="category-pane__header-icon"
              name="plus-solid-full"
            ></wa-icon>
          </wa-button>
          <wa-tooltip for="btn-template-create" trigger="hover">
            新規定型文を作成
          </wa-tooltip>
        </header>
        ${this.renderTagFilterSelect()}
        <div class="category-pane__list">
          ${
            templates.length === 0
              ? html`<div class="category-pane__empty">
                  該当する定型文がありません
                </div>`
              : templates.map((t) =>
                  this.renderTemplateItem(t, selectedId, tagMap),
                )
          }
        </div>
      </div>
      ${this.renderDeleteDialog()}
    `;
  }
}
