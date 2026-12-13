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
  addTableColumn,
  addTableRow,
  convertMarkdownToTsv,
  convertTsvToMarkdown,
  createEmptyTable,
  formatTableToMarkdown,
  formatTableToTsv,
  removeTableColumn,
  removeTableRow,
  restoreFlattenedMarkdownTable,
  updateTableBodyCell,
  updateTableHeaderCell,
  type TableAlignment,
  type TableData,
} from "./table-converter.utils";
import type { ToastVariant } from "../../models/huboffice.model";
import {
  emitHubOfficeToast,
  syncExternalToolRequest,
} from "../shared/tool-host.utils";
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
    this.lastHandledRequestId = syncExternalToolRequest(
      changedProperties,
      this.externalRequest,
      this.lastHandledRequestId,
      (text) => this.applyExternalInput(text),
    );
  }

  /**
   * 右クリックメニュー等から受け取った Markdown テーブル文字列を適用し TSV へ変換する
   */
  applyExternalInput(rawText: string): void {
    const normalized = normalizeTableSelectionText(rawText);
    this.handleMarkdownInput(restoreFlattenedMarkdownTable(normalized));
  }

  private emitToast(message: string, variant?: ToastVariant): void {
    emitHubOfficeToast(this, message, variant);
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
      padColumns: true,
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
    this.emitToast("Markdownテーブルを整形しました。", "success");
  }

  private applyTableEdit(nextTable: TableData): void {
    this.previewTable = nextTable;
    this.tsvText = formatTableToTsv(nextTable);
    this.markdownText = formatTableToMarkdown(nextTable, { padColumns: true });
    this.errorMessage = "";
  }

  private startEmptyTable(): void {
    this.applyTableEdit(createEmptyTable());
  }

  private handlePreviewHeaderInput(colIndex: number, value: string): void {
    if (!this.previewTable) {
      return;
    }
    this.applyTableEdit(
      updateTableHeaderCell(this.previewTable, colIndex, value),
    );
  }

  private handlePreviewCellInput(
    rowIndex: number,
    colIndex: number,
    value: string,
  ): void {
    if (!this.previewTable) {
      return;
    }
    this.applyTableEdit(
      updateTableBodyCell(this.previewTable, rowIndex, colIndex, value),
    );
  }

  private handleAddRow(): void {
    if (!this.previewTable) {
      return;
    }
    this.applyTableEdit(addTableRow(this.previewTable));
  }

  private handleRemoveRow(rowIndex: number): void {
    if (!this.previewTable) {
      return;
    }
    this.applyTableEdit(removeTableRow(this.previewTable, rowIndex));
  }

  private handleAddColumn(): void {
    if (!this.previewTable) {
      return;
    }
    this.applyTableEdit(addTableColumn(this.previewTable));
  }

  private handleRemoveColumn(colIndex: number): void {
    if (!this.previewTable) {
      return;
    }
    this.applyTableEdit(removeTableColumn(this.previewTable, colIndex));
  }

  private async copyFieldText(label: string, value: string): Promise<void> {
    if (!value) {
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      this.emitToast(`${label}をコピーしました。`, "success");
    } catch {
      this.emitToast("クリップボードへのコピーに失敗しました。", "danger");
    }
  }

  private renderFormatAction(inputId: string): TemplateResult {
    const formatButtonId = `${inputId}-format-btn`;
    return html`
      <wa-button
        id=${formatButtonId}
        size="s"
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
            size="s"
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
          size="s"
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
          size="m"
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
      <wa-callout variant="danger" size="m">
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

  private renderPreviewHeaderCell(
    cell: string,
    colIndex: number,
    table: TableData,
  ): TemplateResult {
    const canRemoveColumn = table.headers.length > 1;
    const alignClass = this.getAlignmentClass(table.alignments[colIndex]);
    return html`
      <th class="table-tool__th ${alignClass}">
        <div class="table-tool__th-inner">
          <textarea
            class="table-tool__cell-input table-tool__cell-input--header ${alignClass}"
            rows="1"
            aria-label="列${colIndex + 1}のヘッダー"
            placeholder="見出し"
            .value=${cell}
            @input=${(e: Event) => {
              const target = e.target as HTMLTextAreaElement;
              this.handlePreviewHeaderInput(colIndex, target.value);
            }}
          ></textarea>
          <wa-button
            class="table-tool__remove-col-btn"
            size="s"
            variant="neutral"
            appearance="plain"
            aria-label="列${colIndex + 1}を削除"
            title=${
              canRemoveColumn ? "この列を削除" : "最後の 1 列は削除できません"
            }
            ?disabled=${!canRemoveColumn}
            @click=${() => this.handleRemoveColumn(colIndex)}
          >
            <wa-icon name="xmark-solid-full"></wa-icon>
          </wa-button>
        </div>
      </th>
    `;
  }

  private renderPreviewBodyRow(
    row: readonly string[],
    rowIndex: number,
    table: TableData,
  ): TemplateResult {
    return html`
      <tr class="table-tool__tr">
        ${row.map((cell, colIndex) => {
          const alignClass = this.getAlignmentClass(table.alignments[colIndex]);
          return html`
            <td class="table-tool__td ${alignClass}">
              <textarea
                class="table-tool__cell-input ${alignClass}"
                rows="1"
                aria-label="${rowIndex + 1}行目 ${colIndex + 1}列目のセル"
                .value=${cell}
                @input=${(e: Event) => {
                  const target = e.target as HTMLTextAreaElement;
                  this.handlePreviewCellInput(rowIndex, colIndex, target.value);
                }}
              ></textarea>
            </td>
          `;
        })}
        <td class="table-tool__td table-tool__td--row-action">
          <wa-button
            size="s"
            variant="neutral"
            appearance="plain"
            aria-label="${rowIndex + 1}行目を削除"
            title="この行を削除"
            @click=${() => this.handleRemoveRow(rowIndex)}
          >
            <wa-icon name="trash-solid-full"></wa-icon>
          </wa-button>
        </td>
      </tr>
    `;
  }

  private renderPreviewTable(table: TableData): TemplateResult {
    return html`
      <div
        class="table-tool__preview-scroll"
        tabindex="0"
        role="region"
        aria-label="変換結果テーブルプレビュー"
      >
        <table class="table-tool__table">
          <thead>
            <tr class="table-tool__tr">
              ${table.headers.map((cell, idx) =>
                this.renderPreviewHeaderCell(cell, idx, table),
              )}
              <th
                class="table-tool__th table-tool__th--row-action"
                aria-label="行操作"
              ></th>
            </tr>
          </thead>
          <tbody>
            ${
              table.rows.length > 0
                ? table.rows.map((row, rowIndex) =>
                    this.renderPreviewBodyRow(row, rowIndex, table),
                  )
                : html`
                    <tr class="table-tool__tr">
                      <td
                        class="table-tool__td table-tool__td--empty"
                        colspan=${table.headers.length + 1}
                      >
                        データ行がありません。「行追加」から追加できます。
                      </td>
                    </tr>
                  `
            }
          </tbody>
        </table>
      </div>
    `;
  }

  private renderEmptyPreviewState(): TemplateResult {
    return html`
      <div class="table-tool__empty-state">
        <p class="table-tool__hint">
          Excel からコピーしたセル範囲（TSV）または Markdown
          テーブルを貼り付けると即座に相互変換します。セル内改行（改行 ⇔
          &lt;br&gt;）やパイプ文字（|）も自動エスケープします。
        </p>
        <wa-button
          id="table-create-empty-btn"
          size="s"
          variant="neutral"
          appearance="outlined"
          @click=${() => this.startEmptyTable()}
        >
          <wa-icon slot="start" name="plus-solid-full"></wa-icon>
          空の表から作成
        </wa-button>
      </div>
    `;
  }

  private renderPreviewHeader(table: TableData): TemplateResult {
    return html`
      <div class="table-tool__preview-header">
        <div class="table-tool__preview-title-group">
          <h2 class="table-tool__section-heading">
            テーブルプレビュー（編集可）
          </h2>
          <span class="table-tool__preview-meta">
            ${table.headers.length}列 × ${table.rows.length}行
          </span>
        </div>
        <div class="table-tool__preview-actions">
          <wa-button
            id="table-add-row-btn"
            size="s"
            variant="neutral"
            appearance="outlined"
            @click=${() => this.handleAddRow()}
          >
            <wa-icon slot="start" name="plus-solid-full"></wa-icon>
            行追加
          </wa-button>
          <wa-button
            id="table-add-col-btn"
            size="s"
            variant="neutral"
            appearance="outlined"
            @click=${() => this.handleAddColumn()}
          >
            <wa-icon slot="start" name="plus-solid-full"></wa-icon>
            列追加
          </wa-button>
        </div>
      </div>
    `;
  }

  private renderPreviewSection(): TemplateResult {
    const table = this.previewTable;
    if (!table) {
      return this.renderEmptyPreviewState();
    }

    return html`
      <section class="table-tool__preview" aria-label="変換結果プレビュー">
        ${this.renderPreviewHeader(table)} ${this.renderPreviewTable(table)}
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
          size="m"
          rows="6"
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
          size="m"
          rows="6"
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
