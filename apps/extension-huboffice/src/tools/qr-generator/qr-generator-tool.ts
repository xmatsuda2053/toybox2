import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@awesome.me/webawesome/dist/components/qr-code/qr-code.js";
import "@awesome.me/webawesome/dist/components/skeleton/skeleton.js";
import type WaQrCode from "@awesome.me/webawesome/dist/components/qr-code/qr-code.js";
import type WaSwitch from "@awesome.me/webawesome/dist/components/switch/switch.js";
import {
  normalizeQrSelectionText,
  type ExternalToolInputRequest,
} from "../../storage/pending-tool-storage";
import { triggerBlobDownload } from "../../utils/download.utils";
import {
  QR_ERROR_CORRECTION_LEVEL,
  QR_MAX_UTF8_BYTES,
  QR_SIZE_PRESETS,
  buildQrFilename,
  exportQrPngBlob,
  validateQrInput,
  type QrSizePreset,
} from "./qr-generator.utils";
import {
  BARCODE_MAX_LENGTH,
  BARCODE_SIZE_PRESETS,
  PREVIEW_BARCODE_PRESET,
  buildBarcodeFilename,
  exportBarcodePngBlob,
  renderBarcodeToCanvas,
  validateBarcodeInput,
  type BarcodeSizePreset,
  type CodeGeneratorMode,
} from "./barcode-generator.utils";
import type { ToastVariant } from "../../models/huboffice.model";
import {
  emitHubOfficeToast,
  syncExternalToolRequest,
} from "../shared/tool-host.utils";
import styles from "./qr-generator-tool.scss?inline";

const PREVIEW_QR_SIZE = 216;

interface ExportRowViewModel {
  readonly badge: string;
  readonly specLabel: string;
  readonly description: string;
  readonly copyTitle: string;
  readonly downloadTitle: string;
  readonly onCopy: () => void;
  readonly onDownload: () => void;
}

/**
 * QR・バーコード生成ツールコンポーネント（QRコード / CODE128 切替・PNG 保存・クリップボードコピー対応）
 */
@customElement("qr-generator-tool")
export class QrGeneratorTool extends LitElement {
  static styles = [unsafeCSS(styles)];

  @property({ attribute: false })
  externalRequest: ExternalToolInputRequest | null = null;

  @state() private mode: CodeGeneratorMode = "qr";
  @state() private inputText = "";
  @state() private displayBarcodeValue = true;
  @state() private barcodeDisplayText = "";
  @query("#qr-preview-code") private qrElement?: WaQrCode;
  @query("#barcode-preview-canvas") private barcodeCanvas?: HTMLCanvasElement;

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

  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.syncBarcodePreviewCanvas();
  }

  /**
   * 右クリックメニュー等から受け取ったテキスト・URL を入力欄へ適用する
   */
  applyExternalInput(rawText: string): void {
    this.inputText = normalizeQrSelectionText(rawText);
  }

  /**
   * 生成コード形式（QRコード / CODE128 バーコード）を切り替える
   */
  setMode(mode: CodeGeneratorMode): void {
    this.mode = mode;
  }

  /**
   * バーコード下部の文字列表示 ON / OFF を切り替える
   */
  setDisplayBarcodeValue(enabled: boolean): void {
    this.displayBarcodeValue = enabled;
  }

  private emitToast(message: string, variant?: ToastVariant): void {
    emitHubOfficeToast(this, message, variant);
  }

  private getSourceCanvas(): HTMLCanvasElement | null {
    return this.qrElement?.shadowRoot?.querySelector("canvas") ?? null;
  }

  private syncBarcodePreviewCanvas(): void {
    if (this.mode !== "barcode" || !this.barcodeCanvas) {
      return;
    }
    const validation = validateBarcodeInput(this.inputText);
    if (validation.status !== "valid") {
      return;
    }

    try {
      renderBarcodeToCanvas(
        this.barcodeCanvas,
        this.inputText,
        PREVIEW_BARCODE_PRESET,
        this.displayBarcodeValue,
        this.barcodeDisplayText,
      );
    } catch {
      this.emitToast("バーコードの描画に失敗しました。", "danger");
    }
  }

  private async executeImageDownload(
    createBlob: () => Promise<Blob>,
    filename: string,
    successMessage: string,
    failMessage: string,
  ): Promise<void> {
    try {
      const blob = await createBlob();
      triggerBlobDownload(filename, blob);
      this.emitToast(successMessage, "success");
    } catch {
      this.emitToast(failMessage, "danger");
    }
  }

  private async executeImageCopy(
    createBlob: () => Promise<Blob>,
    successMessage: string,
  ): Promise<void> {
    if (
      typeof ClipboardItem === "undefined" ||
      typeof navigator.clipboard?.write !== "function"
    ) {
      this.emitToast(
        "この環境では画像のクリップボードコピーに対応していません。",
        "warning",
      );
      return;
    }

    try {
      const blob = await createBlob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      this.emitToast(successMessage, "success");
    } catch {
      this.emitToast("画像のクリップボードコピーに失敗しました。", "danger");
    }
  }

  private async handleDownload(preset: QrSizePreset): Promise<void> {
    const source = this.getSourceCanvas();
    if (!source) {
      this.emitToast(
        "QRコードの生成を待ってから再度お試しください。",
        "warning",
      );
      return;
    }

    await this.executeImageDownload(
      () => exportQrPngBlob(source, preset.size),
      buildQrFilename(preset.size),
      `${preset.label}（${preset.size}px）を保存しました。`,
      "QRコード画像の保存に失敗しました。",
    );
  }

  private async handleCopyImage(preset: QrSizePreset): Promise<void> {
    const source = this.getSourceCanvas();
    if (!source) {
      this.emitToast(
        "QRコードの生成を待ってから再度お試しください。",
        "warning",
      );
      return;
    }

    await this.executeImageCopy(
      () => exportQrPngBlob(source, preset.size),
      `${preset.label}（${preset.size}px）の画像をコピーしました。`,
    );
  }

  private async handleBarcodeDownload(
    preset: BarcodeSizePreset,
  ): Promise<void> {
    if (validateBarcodeInput(this.inputText).status !== "valid") {
      this.emitToast("有効な文字列を入力してからお試しください。", "warning");
      return;
    }

    await this.executeImageDownload(
      () =>
        exportBarcodePngBlob(
          this.inputText,
          preset,
          this.displayBarcodeValue,
          this.barcodeDisplayText,
        ),
      buildBarcodeFilename(preset.id),
      `${preset.label}（CODE128）を保存しました。`,
      "バーコード画像の保存に失敗しました。",
    );
  }

  private async handleBarcodeCopyImage(
    preset: BarcodeSizePreset,
  ): Promise<void> {
    if (validateBarcodeInput(this.inputText).status !== "valid") {
      this.emitToast("有効な文字列を入力してからお試しください。", "warning");
      return;
    }

    await this.executeImageCopy(
      () =>
        exportBarcodePngBlob(
          this.inputText,
          preset,
          this.displayBarcodeValue,
          this.barcodeDisplayText,
        ),
      `${preset.label}（CODE128）の画像をコピーしました。`,
    );
  }

  private renderExportRow(row: ExportRowViewModel): TemplateResult {
    return html`
      <div class="qr-tool__size-row">
        <div class="qr-tool__size-meta">
          <span class="qr-tool__size-badge">${row.badge}</span>
          <span class="qr-tool__size-px">${row.specLabel}</span>
          <span class="qr-tool__size-desc">${row.description}</span>
        </div>
        <div class="qr-tool__size-actions">
          <wa-button
            size="s"
            variant="neutral"
            appearance="outlined"
            title=${row.copyTitle}
            @click=${row.onCopy}
          >
            <wa-icon slot="start" name="copy-solid-full"></wa-icon>
            コピー
          </wa-button>
          <wa-button
            size="s"
            variant="brand"
            appearance="outlined"
            title=${row.downloadTitle}
            @click=${row.onDownload}
          >
            <wa-icon slot="start" name="download-solid-full"></wa-icon>
            PNG
          </wa-button>
        </div>
      </div>
    `;
  }

  private renderQrSizeRow(preset: QrSizePreset): TemplateResult {
    return this.renderExportRow({
      badge: preset.label,
      specLabel: `${preset.size} × ${preset.size} px`,
      description: preset.description,
      copyTitle: `${preset.label}（${preset.size}px）を画像コピー`,
      downloadTitle: `${preset.label}（${preset.size}px）をPNG保存`,
      onCopy: () => void this.handleCopyImage(preset),
      onDownload: () => void this.handleDownload(preset),
    });
  }

  private renderBarcodeSizeRow(preset: BarcodeSizePreset): TemplateResult {
    return this.renderExportRow({
      badge: preset.label,
      specLabel: `バー幅 ${preset.barWidth}px・高さ ${preset.barHeight}px`,
      description: preset.description,
      copyTitle: `${preset.label}（バー幅 ${preset.barWidth}px）を画像コピー`,
      downloadTitle: `${preset.label}（バー幅 ${preset.barWidth}px）をPNG保存`,
      onCopy: () => void this.handleBarcodeCopyImage(preset),
      onDownload: () => void this.handleBarcodeDownload(preset),
    });
  }

  private renderSkeletonSizeRow(): TemplateResult {
    return html`
      <div class="qr-tool__size-row qr-tool__size-row--skeleton">
        <div class="qr-tool__size-meta">
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-line qr-tool__skeleton-line--title"
          ></wa-skeleton>
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-line qr-tool__skeleton-line--sub"
          ></wa-skeleton>
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-line qr-tool__skeleton-line--desc"
          ></wa-skeleton>
        </div>
        <div class="qr-tool__size-actions">
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-btn"
          ></wa-skeleton>
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-btn"
          ></wa-skeleton>
        </div>
      </div>
    `;
  }

  private renderEmptySkeleton(): TemplateResult {
    const isBarcode = this.mode === "barcode";
    const skeletonClass = isBarcode
      ? "qr-tool__barcode-skeleton"
      : "qr-tool__qr-skeleton";
    const placeholder = isBarcode
      ? html`半角英数字・記号を入力すると<br />CODE128 バーコードを生成します`
      : html`URL やテキストを入力すると<br />QR コードを生成します`;

    return html`
      <section
        class="qr-tool__preview-card"
        aria-label="コードプレビュー（未入力）"
      >
        <div class="qr-tool__qr-frame qr-tool__qr-frame--skeleton">
          <wa-skeleton effect="none" class=${skeletonClass}></wa-skeleton>
          <span class="qr-tool__qr-placeholder-text">${placeholder}</span>
        </div>
      </section>

      <section class="qr-tool__export-section" aria-label="サイズ別出力">
        <h2 class="qr-tool__section-heading">サイズ別に保存・コピー</h2>
        <div class="qr-tool__size-list" aria-hidden="true">
          ${QR_SIZE_PRESETS.map(() => this.renderSkeletonSizeRow())}
        </div>
      </section>
    `;
  }

  private renderQrPreviewAndExports(): TemplateResult {
    const validation = validateQrInput(this.inputText);
    if (validation.status === "empty") {
      return this.renderEmptySkeleton();
    }

    if (validation.status === "too-long") {
      return this.renderValidationError(validation.errorMessage ?? "");
    }

    return html`
      <section class="qr-tool__preview-card" aria-label="QRコードプレビュー">
        <div class="qr-tool__qr-frame">
          <wa-qr-code
            id="qr-preview-code"
            class="qr-tool__qr-code"
            value=${this.inputText}
            size=${PREVIEW_QR_SIZE}
            error-correction=${QR_ERROR_CORRECTION_LEVEL}
            fill="black"
            background="white"
            label="生成されたQRコード"
          ></wa-qr-code>
        </div>
      </section>

      <section class="qr-tool__export-section" aria-label="サイズ別出力">
        <h2 class="qr-tool__section-heading">サイズ別に保存・コピー</h2>
        <div class="qr-tool__size-list">
          ${QR_SIZE_PRESETS.map((preset) => this.renderQrSizeRow(preset))}
        </div>
      </section>
    `;
  }

  private renderBarcodePreviewAndExports(): TemplateResult {
    const validation = validateBarcodeInput(this.inputText);
    if (validation.status === "empty") {
      return this.renderEmptySkeleton();
    }

    if (validation.status !== "valid") {
      return this.renderValidationError(validation.errorMessage ?? "");
    }

    return html`
      <section
        class="qr-tool__preview-card"
        aria-label="CODE128バーコードプレビュー"
      >
        <div class="qr-tool__qr-frame qr-tool__qr-frame--barcode">
          <canvas
            id="barcode-preview-canvas"
            class="qr-tool__barcode-canvas"
            role="img"
            aria-label="生成されたCODE128バーコード"
          ></canvas>
        </div>
      </section>

      <section class="qr-tool__export-section" aria-label="サイズ別出力">
        <h2 class="qr-tool__section-heading">サイズ別に保存・コピー</h2>
        <div class="qr-tool__size-list">
          ${BARCODE_SIZE_PRESETS.map((preset) =>
            this.renderBarcodeSizeRow(preset),
          )}
        </div>
      </section>
    `;
  }

  private renderValidationError(errorMessage: string): TemplateResult {
    return html`
      <wa-callout variant="danger" size="m">
        <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
        ${errorMessage}
      </wa-callout>
    `;
  }

  private renderModeToggle(): TemplateResult {
    const isQr = this.mode === "qr";
    return html`
      <div
        class="qr-tool__mode-switch"
        role="group"
        aria-label="生成コード形式"
      >
        <wa-button
          size="s"
          variant=${isQr ? "brand" : "neutral"}
          appearance=${isQr ? "filled" : "outlined"}
          aria-pressed=${isQr ? "true" : "false"}
          @click=${() => this.setMode("qr")}
        >
          QRコード
        </wa-button>
        <wa-button
          size="s"
          variant=${!isQr ? "brand" : "neutral"}
          appearance=${!isQr ? "filled" : "outlined"}
          aria-pressed=${!isQr ? "true" : "false"}
          @click=${() => this.setMode("barcode")}
        >
          バーコード (CODE128)
        </wa-button>
      </div>
    `;
  }

  private renderBarcodeOptionRow(): TemplateResult | typeof nothing {
    if (this.mode !== "barcode") {
      return nothing;
    }

    return html`
      <div
        class="qr-tool__barcode-options-card"
        role="group"
        aria-label="バーコード下部表示設定"
      >
        <wa-switch
          class="qr-tool__option-switch"
          size="s"
          ?checked=${this.displayBarcodeValue}
          @change=${(e: Event) => {
            const target = e.target as WaSwitch;
            this.setDisplayBarcodeValue(Boolean(target.checked));
          }}
        >
          バーコード下部に文字を表示
        </wa-switch>
        <wa-input
          id="barcode-label-input"
          class="qr-tool__label-input"
          size="s"
          label="下部表示テキスト（任意）"
          placeholder="空欄時は入力データをそのまま表示"
          maxlength="80"
          with-clear
          ?disabled=${!this.displayBarcodeValue}
          .value=${this.barcodeDisplayText}
          @input=${(e: Event) => {
            const target = e.target as HTMLInputElement;
            this.barcodeDisplayText = target.value;
          }}
          @wa-clear=${() => {
            this.barcodeDisplayText = "";
          }}
        ></wa-input>
      </div>
    `;
  }

  private renderInputCount(): string {
    if (this.mode === "barcode") {
      const validation = validateBarcodeInput(this.inputText);
      return `${validation.length} / ${BARCODE_MAX_LENGTH} 文字`;
    }

    const validation = validateQrInput(this.inputText);
    return `${validation.byteLength} / ${QR_MAX_UTF8_BYTES} B`;
  }

  private renderInputCard(): TemplateResult {
    const placeholder =
      this.mode === "barcode"
        ? "半角英数字・記号を入力（例: ABC-12345）..."
        : "URL や文字列を入力・貼り付け...";

    return html`
      <section class="qr-tool__input-card">
        ${this.renderModeToggle()}

        <div class="qr-tool__input-header">
          <label class="qr-tool__label" for="qr-text-input"
            >変換するテキスト / URL</label
          >
          <div class="qr-tool__input-meta">
            <span class="qr-tool__byte-count">${this.renderInputCount()}</span>
            ${
              this.inputText
                ? html`
                    <wa-button
                      size="s"
                      variant="neutral"
                      appearance="plain"
                      aria-label="入力をクリア"
                      @click=${() => {
                        this.inputText = "";
                      }}
                    >
                      <wa-icon name="xmark-solid-full"></wa-icon>
                    </wa-button>
                  `
                : nothing
            }
          </div>
        </div>

        <wa-textarea
          id="qr-text-input"
          class="qr-tool__textarea"
          size="m"
          rows="4"
          resize="vertical"
          placeholder=${placeholder}
          .value=${this.inputText}
          @input=${(e: Event) => {
            const target = e.target as HTMLTextAreaElement;
            this.inputText = target.value;
          }}
        ></wa-textarea>

        ${this.renderBarcodeOptionRow()}
      </section>
    `;
  }

  override render(): TemplateResult {
    const previewContent =
      this.mode === "barcode"
        ? this.renderBarcodePreviewAndExports()
        : this.renderQrPreviewAndExports();

    return html`
      <div class="qr-tool">
        ${this.renderInputCard()}
        <div class="qr-tool__output-column">${previewContent}</div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "qr-generator-tool": QrGeneratorTool;
  }
}
