import { LitElement, html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import type { SearchInputEventDetail } from "@shared/components";
import { fillCraftContext, layoutUiContext } from "../../contexts/index";
import { ControllerSubscriber } from "../../controllers/base-reactive.controller";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import type { TemplateRecord } from "../../db/models/index";
import styles from "./global-search-dialog.scss?inline";

function filterTemplatesByKeyword(
  templates: readonly TemplateRecord[],
  keyword: string,
): TemplateRecord[] {
  const q = keyword.trim().toLowerCase();
  if (!q) return [...templates];
  return templates.filter(
    (tpl) =>
      tpl.title.toLowerCase().includes(q) ||
      tpl.content.toLowerCase().includes(q) ||
      tpl.parameters.some((p) => p.name.toLowerCase().includes(q)),
  );
}

/**
 * テンプレート全体検索ダイアログ
 */
@customElement("global-search-dialog")
export class GlobalSearchDialog extends LitElement {
  public static override styles = unsafeCSS(styles);

  private readonly subscriber = new ControllerSubscriber(this);
  private _fillCraftController?: FillCraftController;
  private _layoutUiController?: LayoutUIController;

  @state()
  private keyword = "";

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

  public handleSelectTemplate = (templateId: number | undefined): void => {
    if (templateId === undefined) return;
    this.fillCraftController?.selectTemplate(templateId);
    this.layoutUiController?.setTemplateMode("create");
    this.layoutUiController?.openWorkspace();
    this.handleClose();
  };

  private handleClose = (): void => {
    this.keyword = "";
    this.layoutUiController?.closeSearchDialog();
  };

  private renderResultList(
    matches: readonly TemplateRecord[],
  ): HTMLTemplateResult {
    if (matches.length === 0) {
      return html`<div class="global-search-dialog__empty">
        該当する定型文が見つかりません
      </div>`;
    }
    return html`
      <div class="global-search-dialog__list">
        ${matches.map(
          (tpl) => html`
            <button
              type="button"
              class="global-search-dialog__item"
              @click=${() => this.handleSelectTemplate(tpl.id)}
            >
              <span class="global-search-dialog__item-title">
                ${tpl.title}
              </span>
              <span class="global-search-dialog__item-snippet">
                ${tpl.content || "（本文未入力）"}
              </span>
            </button>
          `,
        )}
      </div>
    `;
  }

  public override render(): HTMLTemplateResult {
    const isOpen = this.layoutUiController?.state.isSearchDialogOpen ?? false;
    const templates = this.fillCraftController?.state.templates ?? [];
    const matches = filterTemplatesByKeyword(templates, this.keyword);

    return html`
      <wa-dialog
        class="global-search-dialog"
        label="テンプレート全体検索"
        ?open=${isOpen}
        @wa-after-hide=${this.handleClose}
      >
        <div class="global-search-dialog__body">
          <search-input
            size="s"
            placeholder="タイトル・本文・パラメータ名で検索..."
            .value=${this.keyword}
            .debounceWait=${120}
            @search-input=${(e: CustomEvent<SearchInputEventDetail>) => {
              this.keyword = e.detail?.keyword ?? "";
            }}
          ></search-input>
          ${this.renderResultList(matches)}
        </div>
        <wa-button slot="footer" variant="neutral" @click=${this.handleClose}>
          閉じる
        </wa-button>
      </wa-dialog>
    `;
  }
}
