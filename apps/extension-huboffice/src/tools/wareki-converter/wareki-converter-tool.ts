import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@awesome.me/webawesome/dist/components/skeleton/skeleton.js";
import "@shared/components/datepicker-input";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import type { ExternalToolInputRequest } from "../../storage/pending-tool-storage";
import {
  buildCopyFormatGroups,
  buildSkeletonCopyFormatGroups,
  convertSeirekiToWareki,
  parseFlexibleDateInput,
  parseWarekiInput,
  type CopyFormatGroup,
  type CopyFormatItem,
  type SkeletonFormatGroup,
  type WarekiConversionValue,
} from "./wareki-converter.utils";
import {
  dispatchHubOfficeEvent,
  syncExternalToolRequest,
} from "../shared/tool-host.utils";
import styles from "./wareki-converter-tool.scss?inline";

/**
 * 西暦・和暦相互変換ツールコンポーネント
 */
@customElement("wareki-converter-tool")
export class WarekiConverterTool extends LitElement {
  static styles = [unsafeCSS(styles)];

  @property({ attribute: false })
  externalRequest: ExternalToolInputRequest | null = null;

  @state() private seirekiValue = "";
  @state() private warekiInput = "";
  @state() private result: WarekiConversionValue | null = null;
  @state() private errorMessage = "";

  private lastHandledRequestId = -1;

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    this.lastHandledRequestId = syncExternalToolRequest(
      changedProperties,
      this.externalRequest,
      this.lastHandledRequestId,
      (text) => this.applyExternalInput(text),
    );
  }

  /**
   * 右クリックメニュー等から受け取った日付文字列を自動判別して変換適用する
   */
  applyExternalInput(rawText: string): void {
    const parsed = parseFlexibleDateInput(rawText);
    if (!parsed.ok) {
      this.seirekiValue = "";
      this.warekiInput = "";
      this.result = null;
      this.errorMessage = parsed.error;
      return;
    }

    this.result = parsed.value;
    this.seirekiValue = parsed.value.isoDate ?? "";
    this.warekiInput = parsed.value.warekiFull;
    this.errorMessage = "";
  }

  private emitCopy(label: string, value: string): void {
    dispatchHubOfficeEvent(this, "huboffice-copy-request", { label, value });
  }

  private handleSeirekiChange(
    event: CustomEvent<DatePickerChangeEventDetail>,
  ): void {
    const isoDate = event.detail?.value ?? "";
    this.seirekiValue = isoDate;
    if (!isoDate) {
      this.warekiInput = "";
      this.result = null;
      this.errorMessage = "";
      return;
    }

    const converted = convertSeirekiToWareki(isoDate);
    if (!converted.ok) {
      this.result = null;
      this.errorMessage = converted.error;
      return;
    }

    this.result = converted.value;
    this.warekiInput = converted.value.warekiFull;
    this.errorMessage = "";
  }

  private handleWarekiInput(raw: string): void {
    this.warekiInput = raw;
    if (!raw.trim()) {
      this.seirekiValue = "";
      this.result = null;
      this.errorMessage = "";
      return;
    }

    const parsed = parseWarekiInput(raw);
    if (!parsed.ok) {
      this.result = null;
      this.seirekiValue = "";
      this.errorMessage = parsed.error;
      return;
    }

    this.result = parsed.value;
    this.seirekiValue = parsed.value.isoDate ?? "";
    this.errorMessage = "";
  }

  private renderNotices(): TemplateResult | typeof nothing {
    if (this.errorMessage) {
      return html`
        <wa-callout variant="danger" size="s">
          <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
          ${this.errorMessage}
        </wa-callout>
      `;
    }

    const warning = this.result?.warning;
    const note = this.result?.note;
    if (!warning && !note) {
      return nothing;
    }

    return html`
      ${
        warning
          ? html`
              <wa-callout variant="warning" size="s">
                <wa-icon
                  slot="icon"
                  name="triangle-exclamation-solid-full"
                ></wa-icon>
                ${warning}
              </wa-callout>
            `
          : nothing
      }
      ${
        note
          ? html`
              <wa-callout variant="neutral" size="s">
                <wa-icon slot="icon" name="circle-info-solid-full"></wa-icon>
                ${note}
              </wa-callout>
            `
          : nothing
      }
    `;
  }

  private renderCopyRow(item: CopyFormatItem): TemplateResult {
    return html`
      <button
        type="button"
        class="wareki-tool__copy-row"
        title="${item.label}をコピー"
        @click=${() => this.emitCopy(item.label, item.value)}
      >
        <span class="wareki-tool__copy-label">${item.label}</span>
        <span class="wareki-tool__copy-value">${item.value}</span>
        <wa-icon
          class="wareki-tool__copy-icon"
          name="copy-solid-full"
        ></wa-icon>
      </button>
    `;
  }

  private renderSkeletonCopyRow(label: string): TemplateResult {
    return html`
      <div class="wareki-tool__copy-row wareki-tool__copy-row--skeleton">
        <span class="wareki-tool__copy-label">${label}</span>
        <wa-skeleton
          effect="none"
          class="wareki-tool__skeleton-value"
        ></wa-skeleton>
        <wa-skeleton
          effect="none"
          class="wareki-tool__skeleton-icon"
        ></wa-skeleton>
      </div>
    `;
  }

  private renderGroupCardShell(
    title: string,
    count: number,
    ariaLabel: string,
    rows: TemplateResult[],
    isSkeleton = false,
  ): TemplateResult {
    return html`
      <div class="wareki-tool__group" aria-label="${ariaLabel}">
        <div class="wareki-tool__group-header">
          <h3 class="wareki-tool__group-title">${title}</h3>
          <span class="wareki-tool__group-count">${count}件</span>
        </div>
        <div
          class="wareki-tool__copy-list"
          aria-hidden=${isSkeleton ? "true" : nothing}
        >
          ${rows}
        </div>
      </div>
    `;
  }

  private renderGroupCard(group: CopyFormatGroup): TemplateResult {
    return this.renderGroupCardShell(
      group.title,
      group.items.length,
      `${group.title}の変換結果`,
      group.items.map((item) => this.renderCopyRow(item)),
    );
  }

  private renderSkeletonGroupCard(group: SkeletonFormatGroup): TemplateResult {
    return this.renderGroupCardShell(
      group.title,
      group.labels.length,
      `${group.title}の変換パターン（未入力）`,
      group.labels.map((label) => this.renderSkeletonCopyRow(label)),
      true,
    );
  }

  private renderResultSection(): TemplateResult {
    const isPreview = !this.result;
    const heading = isPreview
      ? "変換結果パターン（入力後にクリックでコピー）"
      : "変換結果（クリックでコピー）";
    const sectionAria = isPreview
      ? "変換パターンのプレビュー（未変換）"
      : "変換結果";
    const groupCards = this.result
      ? buildCopyFormatGroups(this.result).map((g) => this.renderGroupCard(g))
      : buildSkeletonCopyFormatGroups().map((g) =>
          this.renderSkeletonGroupCard(g),
        );

    return html`
      <section class="wareki-tool__results" aria-label=${sectionAria}>
        <div class="wareki-tool__results-header">
          <h2 class="wareki-tool__section-heading">${heading}</h2>
        </div>
        <div class="wareki-tool__groups">${groupCards}</div>
      </section>
    `;
  }

  override render(): TemplateResult {
    return html`
      <div class="wareki-tool">
        <section class="wareki-tool__inputs">
          <div class="wareki-tool__field">
            <label class="wareki-tool__label">西暦（カレンダー選択）</label>
            <datepicker-input
              size="m"
              placeholder="西暦日付を選択..."
              .value=${this.seirekiValue}
              @datepicker-change=${(
                e: CustomEvent<DatePickerChangeEventDetail>,
              ) => this.handleSeirekiChange(e)}
            ></datepicker-input>
          </div>

          <div class="wareki-tool__direction" aria-hidden="true">
            <span class="wareki-tool__direction-line"></span>
            <span class="wareki-tool__direction-badge">
              <wa-icon name="up-down-solid-full"></wa-icon>
            </span>
            <span class="wareki-tool__direction-line"></span>
          </div>

          <div class="wareki-tool__field">
            <label class="wareki-tool__label" for="wareki-text-input"
              >和暦（明治〜令和）</label
            >
            <wa-input
              id="wareki-text-input"
              size="m"
              placeholder="例: 令和8年11月27日 / R8.11.27 / R081127"
              .value=${this.warekiInput}
              with-clear
              @input=${(e: Event) => {
                const target = e.target as HTMLInputElement;
                this.handleWarekiInput(target.value);
              }}
              @wa-clear=${() => this.handleWarekiInput("")}
            ></wa-input>
          </div>
        </section>

        ${this.renderNotices()}
        <p class="wareki-tool__hint">
          西暦カレンダー選択、または和暦入力（例: 令和8年11月27日 / R8.11.27 /
          R081127 / 令8年4月 / S55）で即座に変換します。
        </p>
        ${this.renderResultSection()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "wareki-converter-tool": WarekiConverterTool;
  }
}
