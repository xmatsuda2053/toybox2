import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type HTMLTemplateResult,
} from "lit";
import { customElement, property } from "lit/decorators.js";
import { consume } from "@lit/context";
import { fillCraftContext, layoutUiContext } from "../../contexts/index";
import { ControllerSubscriber } from "../../controllers/base-reactive.controller";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import { copyTextToClipboard } from "../../services/clipboard.service";
import type { OutputSegment } from "../../types/domain/template.type";
import styles from "./template-pane.scss?inline";

function readSelectedTagIds(target: EventTarget | null): number[] {
  const select = target as { value?: string | string[] } | null;
  const raw = select?.value;
  if (!Array.isArray(raw)) return [];
  return raw.map((v) => Number(v)).filter((n) => Number.isFinite(n));
}

function readInputString(target: EventTarget | null): string {
  const el = target as { value?: string } | null;
  return el?.value ?? "";
}

/**
 * 第4ペイン：定型文出力（作成モード）／定型文入力（編集モード）
 */
@customElement("template-pane")
export class TemplatePane extends LitElement {
  public static override styles = unsafeCSS(styles);

  private readonly subscriber = new ControllerSubscriber(this);
  private _fillCraftController?: FillCraftController;
  private _layoutUiController?: LayoutUIController;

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

  public handleToggleMode = (): void => {
    const wasEdit = this.layoutUiController?.state.templateMode === "edit";
    if (wasEdit) {
      this.fillCraftController?.resetParamValues();
    }
    this.layoutUiController?.toggleTemplateMode();
  };

  public handleCopyOutput = async (): Promise<void> => {
    const text = this.fillCraftController?.state.outputPlainText ?? "";
    const copied = await copyTextToClipboard(text);
    const message = copied
      ? "定型文をクリップボードにコピーしました"
      : "クリップボードへのコピーに失敗しました";
    this.dispatchEvent(
      new CustomEvent("fillcraft-toast", {
        detail: { message, variant: copied ? "success" : "danger" },
        bubbles: true,
        composed: true,
      }),
    );
  };

  public handlePreviewClick = async (): Promise<void> => {
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection) return;
    if (!this.fillCraftController?.state.outputPlainText) return;
    await this.handleCopyOutput();
  };

  public handleTokenClick = (paramName: string): void => {
    this.fillCraftController?.setActiveParamName(paramName);
    this.dispatchEvent(
      new CustomEvent("fillcraft-focus-param", {
        detail: { paramName },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private renderSegment(segment: OutputSegment): HTMLTemplateResult {
    if (!segment.isParameter) {
      return html`${segment.text}`;
    }
    const stateCls = segment.isActive
      ? "template-pane__token--active"
      : segment.isEmpty
        ? "template-pane__token--empty"
        : "template-pane__token--filled";
    return html`<span
      class="template-pane__token ${stateCls}"
      @click=${(e: Event) => {
        e.stopPropagation();
        this.handleTokenClick(segment.paramName);
      }}
      >${segment.text}</span
    >`;
  }

  private renderCreateView(): HTMLTemplateResult {
    const segments = this.fillCraftController?.state.outputSegments ?? [];
    const content = segments.map((seg) => this.renderSegment(seg));
    const onClick = this.handlePreviewClick;
    return html`
      <div class="template-pane__body">
        <div class="template-pane__preview" @click=${onClick}>${content}</div>
      </div>
    `;
  }

  private renderEditTagsSelect(
    selectedTagIds: readonly number[],
  ): HTMLTemplateResult {
    const tags = this.fillCraftController?.state.tags ?? [];
    const selectedTagValues = selectedTagIds.map((id) => String(id));
    return html`
      <wa-select
        id="template-edit-tags"
        label="タグ（複数選択可）"
        multiple
        with-clear
        max-options-visible="4"
        .value=${selectedTagValues}
        @change=${(e: Event) =>
          void this.fillCraftController?.updateTemplateDraft({
            tagIds: readSelectedTagIds(e.target),
          })}
        @wa-clear=${() =>
          void this.fillCraftController?.updateTemplateDraft({
            tagIds: [],
          })}
      >
        ${tags.map(
          (tag) =>
            html`<wa-option
              value="${String(tag.id ?? "")}"
              ?selected=${
                tag.id !== undefined && selectedTagIds.includes(tag.id)
              }
              >${tag.name}</wa-option
            >`,
        )}
      </wa-select>
    `;
  }

  private renderEditView(): HTMLTemplateResult {
    const template = this.fillCraftController?.selectedTemplate;
    if (!template) {
      return html`<div class="template-pane__empty">
        定型文を選択または新規作成してください
      </div>`;
    }

    return html`
      <div class="template-pane__body">
        <wa-input
          id="template-edit-title"
          label="タイトル"
          .value=${template.title}
          @input=${(e: Event) =>
            void this.fillCraftController?.updateTemplateDraft({
              title: readInputString(e.target),
            })}
        ></wa-input>
        ${this.renderEditTagsSelect(template.tagIds)}
        <wa-textarea
          id="template-edit-content"
          label="定型文本文"
          rows="12"
          .value=${template.content}
          @input=${(e: Event) =>
            void this.fillCraftController?.updateTemplateDraft({
              content: readInputString(e.target),
            })}
        ></wa-textarea>
        <div class="template-pane__editor-hint">
          本文中に {{パラメータ名}}
          と記述すると、左のパラメータ設定一覧へ自動反映されます。
        </div>
      </div>
    `;
  }

  private renderHeaderActions(
    mode: "create" | "edit",
    hasTemplate: boolean,
  ): HTMLTemplateResult | typeof nothing {
    if (!hasTemplate) return nothing;
    if (mode === "edit") {
      return html`
        <div class="template-pane__header-actions">
          <wa-button
            id="btn-toggle-template-mode"
            variant="neutral"
            size="s"
            appearance="plain"
            aria-label="作成モードへ"
            @click=${this.handleToggleMode}
          >
            <wa-icon
              class="template-pane__header-icon"
              name="eye-solid-full"
            ></wa-icon>
          </wa-button>
          <wa-tooltip for="btn-toggle-template-mode" trigger="hover">
            作成モードへ
          </wa-tooltip>
        </div>
      `;
    }

    return html`
      <div class="template-pane__header-actions">
        <wa-button
          id="btn-copy-output"
          variant="neutral"
          size="s"
          appearance="plain"
          aria-label="クリップボードにコピー"
          @click=${this.handleCopyOutput}
        >
          <wa-icon
            class="template-pane__header-icon"
            name="copy-solid-full"
          ></wa-icon>
        </wa-button>
        <wa-tooltip for="btn-copy-output" trigger="hover">
          クリップボードにコピー
        </wa-tooltip>
      </div>
    `;
  }

  public override render(): HTMLTemplateResult {
    const mode = this.layoutUiController?.state.templateMode ?? "create";
    const template = this.fillCraftController?.selectedTemplate;
    const headerTitle =
      mode === "edit"
        ? "定型文入力（編集モード）"
        : (template?.title ?? "定型文出力");

    return html`
      <div class="template-pane">
        <header class="template-pane__header">
          <span class="template-pane__title">${headerTitle}</span>
          ${this.renderHeaderActions(mode, template !== undefined)}
        </header>
        ${
          !template
            ? html`<div class="template-pane__empty">
                定型文を選択または新規作成してください
              </div>`
            : mode === "edit"
              ? this.renderEditView()
              : this.renderCreateView()
        }
      </div>
    `;
  }
}
