import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type WaSwitch from "@awesome.me/webawesome/dist/components/switch/switch.js";
import {
  normalizeTableSelectionText,
  type ExternalToolInputRequest,
} from "../../storage/pending-tool-storage";
import {
  convertMarkdownToTsv,
  convertTsvToMarkdown,
  formatTableToMarkdown,
  restoreFlattenedMarkdownTable,
  type TableAlignment,
  type TableData,
} from "./table-converter.utils";
import styles from "./table-converter-tool.scss?inline";

/**
 * Markdown テーブル ⇔ Excel (TSV) 相互変換ツールコンポーネント
 */
@customElement("table-converter-tool")
export class TableConverterTool extends LitElement {
  static styles = [unsafeCSS(styles)];

  @property({ attribute: false })
  externalRequest: ExternalToolInputRequest | null = null;

  @state() markdownText = "";
  @state() tsvText = "";
  @state() previewTable: TableData | null = null;
  @state() errorMessage = "";
  @state() firstRowAsHeader = true;

  private lastHandledRequestId = -1;

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (!changedProperties.has("externalRequest") || !this.externalRequest) {
      return;
    }
    if (this.externalRequest.requestId === this.lastHandledRequestId) {
      return;
    }
    this.lastHandledRequestId = this.externalRequest.requestId;
    this.applyExternalInput(this.externalRequest.inputText);
  }

  /**
   * 右クリックメニュー等から受け取った Markdown テーブル文字列を適用し TSV へ変換する
   */
  applyExternalInput(rawText: string): void {
    const normalized = normalizeTableSelectionText(rawText);
    this.handleMarkdownInput(restoreFlattenedMarkdownTable(normalized));
  }

  private emitToast(message: string): void {
    this.dispatchEvent(
      new CustomEvent<{ message: string }>("huboffice-toast", {
        detail: { message },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private resetAll(): void {
    this.markdownText = "";
    this.tsvText = "";
    this.previewTable = null;
    this.errorMessage = "";
  }

  private handleMarkdownInput(raw: string): void {
    this.markdownText = raw;
    if (!raw.trim()) {
      this.resetAll();
      return;
    }

    const converted = convertMarkdownToTsv(raw);
    if (!converted.ok) {
      this.tsvText = "";
      this.previewTable = null;
      this.errorMessage = converted.error;
      return;
    }

    this.tsvText = converted.value.tsv;
    this.previewTable = converted.value.table;
    this.errorMessage = "";
  }

  private handleTsvInput(raw: string): void {
    this.tsvText = raw;
    if (!raw.trim()) {
      this.resetAll();
      return;
    }

    const converted = convertTsvToMarkdown(raw, {
      firstRowAsHeader: this.firstRowAsHeader,
      padColumns: false,
    });
    if (!converted.ok) {
      this.markdownText = "";
      this.previewTable = null;
      this.errorMessage = converted.error;
      return;
    }

    this.markdownText = converted.value.markdown;
    this.previewTable = converted.value.table;
    this.errorMessage = "";
  }

  private handleFirstRowAsHeaderChange(checked: boolean): void {
    this.firstRowAsHeader = checked;
    if (this.tsvText.trim()) {
      this.handleTsvInput(this.tsvText);
    }
  }

  /**
   * 現在のテーブルデータを列幅パディング付き Markdown テーブルへ整形する
   */
  formatMarkdown(): void {
    if (!this.previewTable) {
      return;
    }
    this.markdownText = formatTableToMarkdown(this.previewTable, {
      padColumns: true,
    });
    this.emitToast("Markdownテーブルを整形しました。");
  }

  private async copyFieldText(label: string, value: string): Promise<void> {
    if (!value) {
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      this.emitToast(`${label}をコピーしました。`);
    } catch {
      this.emitToast("クリップボードへのコピーに失敗しました。");
    }
  }

  private renderFormatAction(inputId: string): TemplateResult {
    const formatButtonId = `${inputId}-format-btn`;
    return html`
      <wa-button
        id=${formatButtonId}
        size="xs"
        variant="neutral"
        appearance="outlined"
        aria-label="整形"
        ?disabled=${!this.previewTable}
        @click=${() => this.formatMarkdown()}
      >
        <wa-icon name="wand-magic-sparkles-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${formatButtonId} trigger="hover">整形</wa-tooltip>
    `;
  }

  private renderFieldHeader(
    label: string,
    inputId: string,
    copyLabel: string,
    value: string,
    showFormatButton = false,
  ): TemplateResult {
    const copyButtonId = `${inputId}-copy-btn`;
    return html`
      <div class="table-tool__field-header">
        <label class="table-tool__label" for=${inputId}>${label}</label>
        <div class="table-tool__field-actions">
          ${showFormatButton ? this.renderFormatAction(inputId) : nothing}
          <wa-button
            id=${copyButtonId}
            size="xs"
            variant="neutral"
            appearance="outlined"
            aria-label="${copyLabel}をコピー"
            ?disabled=${!value}
            @click=${() => void this.copyFieldText(copyLabel, value)}
          >
            <wa-icon name="copy-solid-full"></wa-icon>
          </wa-button>
          <wa-tooltip for=${copyButtonId} trigger="hover"
            >${copyLabel}をコピー</wa-tooltip
          >
        </div>
      </div>
    `;
  }

  private renderClearAction(): TemplateResult {
    const hasInput = Boolean(this.markdownText || this.tsvText);
    return html`
      <div class="table-tool__actions">
        <wa-button
          id="table-clear-btn"
          size="xs"
          variant="danger"
          appearance="outlined"
          aria-label="クリア"
          ?disabled=${!hasInput}
          @click=${() => this.resetAll()}
        >
          <wa-icon name="trash-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="table-clear-btn" trigger="hover">クリア</wa-tooltip>
      </div>
    `;
  }

  private renderOptionsBar(): TemplateResult {
    return html`
      <div class="table-tool__options">
        <wa-switch
          class="table-tool__option-switch"
          size="s"
          ?checked=${this.firstRowAsHeader}
          @change=${(e: Event) => {
            const target = e.target as WaSwitch;
            this.handleFirstRowAsHeaderChange(Boolean(target.checked));
          }}
        >
          先頭行をヘッダーにする
        </wa-switch>
        ${this.renderClearAction()}
      </div>
    `;
  }

  private renderNotice(): TemplateResult | typeof nothing {
    if (!this.errorMessage) {
      return nothing;
    }
    return html`
      <wa-callout variant="danger" size="s">
        <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
        ${this.errorMessage}
      </wa-callout>
    `;
  }

  private getAlignmentClass(alignment: TableAlignment | undefined): string {
    if (alignment === "center") {
      return "table-tool__cell--center";
    }
    if (alignment === "right") {
      return "table-tool__cell--right";
    }
    return "table-tool__cell--left";
  }

  private renderPreviewTable(table: TableData): TemplateResult {
    return html`
      <div class="table-tool__preview-scroll">
        <table class="table-tool__table">
          <thead>
            <tr class="table-tool__tr">
              ${table.headers.map(
                (cell, idx) => html`
                  <th
                    class="table-tool__th ${this.getAlignmentClass(
                      table.alignments[idx],
                    )}"
                  >
                    <span class="table-tool__cell-text">${cell}</span>
                  </th>
                `,
              )}
            </tr>
          </thead>
          <tbody>
            ${table.rows.map(
              (row) => html`
                <tr class="table-tool__tr">
                  ${row.map(
                    (cell, idx) => html`
                      <td
                        class="table-tool__td ${this.getAlignmentClass(
                          table.alignments[idx],
                        )}"
                      >
                        <span class="table-tool__cell-text">${cell}</span>
                      </td>
                    `,
                  )}
                </tr>
              `,
            )}
          </tbody>
        </table>
      </div>
    `;
  }

  private renderPreviewSection(): TemplateResult {
    const table = this.previewTable;
    if (!table) {
      return html`
        <p class="table-tool__hint">
          Excel からコピーしたセル範囲（TSV）または Markdown
          テーブルを貼り付けると即座に相互変換します。セル内改行（改行 ⇔
          &lt;br&gt;）やパイプ文字（|）も自動エスケープします。
        </p>
      `;
    }

    return html`
      <section class="table-tool__preview" aria-label="変換結果プレビュー">
        <div class="table-tool__preview-header">
          <h2 class="table-tool__section-heading">簡易テーブルプレビュー</h2>
          <span class="table-tool__preview-meta">
            ${table.headers.length}列 × ${table.rows.length}行
          </span>
        </div>
        ${this.renderPreviewTable(table)}
      </section>
    `;
  }

  private renderMarkdownField(): TemplateResult {
    return html`
      <div class="table-tool__field">
        ${this.renderFieldHeader(
          "Markdown テーブル",
          "table-markdown-input",
          "Markdownテーブル",
          this.markdownText,
          true,
        )}
        <wa-textarea
          id="table-markdown-input"
          class="table-tool__textarea"
          size="s"
          rows="5"
          resize="vertical"
          placeholder="| 項目 | 金額 |&#10;| --- | ---: |&#10;| りんご | 120 |"
          .value=${this.markdownText}
          @input=${(e: Event) => {
            const target = e.target as HTMLTextAreaElement;
            this.handleMarkdownInput(target.value);
          }}
        ></wa-textarea>
      </div>
    `;
  }

  private renderTsvField(): TemplateResult {
    return html`
      <div class="table-tool__field">
        ${this.renderFieldHeader(
          "Excel 形式（TSV / タブ区切り）",
          "table-tsv-input",
          "Excel形式（TSV）",
          this.tsvText,
        )}
        <wa-textarea
          id="table-tsv-input"
          class="table-tool__textarea"
          size="s"
          rows="5"
          resize="vertical"
          placeholder="Excel からコピーしたセル範囲を貼り付け..."
          .value=${this.tsvText}
          @input=${(e: Event) => {
            const target = e.target as HTMLTextAreaElement;
            this.handleTsvInput(target.value);
          }}
        ></wa-textarea>
      </div>
    `;
  }

  override render(): TemplateResult {
    return html`
      <div class="table-tool">
        <section class="table-tool__inputs">
          ${this.renderTsvField()}

          <div class="table-tool__direction" aria-hidden="true">
            <span class="table-tool__direction-line"></span>
            <span class="table-tool__direction-badge">
              <wa-icon name="up-down-solid-full"></wa-icon>
            </span>
            <span class="table-tool__direction-line"></span>
          </div>

          ${this.renderMarkdownField()} ${this.renderOptionsBar()}
        </section>

        ${this.renderNotice()} ${this.renderPreviewSection()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "table-converter-tool": TableConverterTool;
  }
}
