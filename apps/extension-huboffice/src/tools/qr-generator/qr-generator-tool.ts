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
import type { ToastVariant } from "../../models/huboffice.model";
import {
  emitHubOfficeToast,
  syncExternalToolRequest,
} from "../shared/tool-host.utils";
import styles from "./qr-generator-tool.scss?inline";

const PREVIEW_QR_SIZE = 216;

/**
 * QRコード生成ツールコンポーネント（S/M/L PNG ダウンロード・画像クリップボードコピー対応）
 */
@customElement("qr-generator-tool")
export class QrGeneratorTool extends LitElement {
  static styles = [unsafeCSS(styles)];

  @property({ attribute: false })
  externalRequest: ExternalToolInputRequest | null = null;

  @state() private inputText = "";
  @query("#qr-preview-code") private qrElement?: WaQrCode;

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
   * 右クリックメニュー等から受け取ったテキスト・URL を入力欄へ適用する
   */
  applyExternalInput(rawText: string): void {
    this.inputText = normalizeQrSelectionText(rawText);
  }

  private emitToast(message: string, variant?: ToastVariant): void {
    emitHubOfficeToast(this, message, variant);
  }

  private getSourceCanvas(): HTMLCanvasElement | null {
    return this.qrElement?.shadowRoot?.querySelector("canvas") ?? null;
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

    try {
      const blob = await exportQrPngBlob(source, preset.size);
      const filename = buildQrFilename(preset.size);
      triggerBlobDownload(filename, blob);
      this.emitToast(
        `${preset.label}（${preset.size}px）を保存しました。`,
        "success",
      );
    } catch {
      this.emitToast("QRコード画像の保存に失敗しました。", "danger");
    }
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
      const blob = await exportQrPngBlob(source, preset.size);
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      this.emitToast(
        `${preset.label}（${preset.size}px）の画像をコピーしました。`,
        "success",
      );
    } catch {
      this.emitToast("画像のクリップボードコピーに失敗しました。", "danger");
    }
  }

  private renderSizeRow(preset: QrSizePreset): TemplateResult {
    return html`
      <div class="qr-tool__size-row">
        <div class="qr-tool__size-meta">
          <span class="qr-tool__size-badge">${preset.label}</span>
          <span class="qr-tool__size-px"
            >${preset.size} × ${preset.size} px</span
          >
          <span class="qr-tool__size-desc">${preset.description}</span>
        </div>
        <div class="qr-tool__size-actions">
          <wa-button
            size="s"
            variant="neutral"
            appearance="outlined"
            title="${preset.label}（${preset.size}px）を画像コピー"
            @click=${() => void this.handleCopyImage(preset)}
          >
            <wa-icon slot="start" name="copy-solid-full"></wa-icon>
            コピー
          </wa-button>
          <wa-button
            size="s"
            variant="brand"
            appearance="outlined"
            title="${preset.label}（${preset.size}px）をPNG保存"
            @click=${() => void this.handleDownload(preset)}
          >
            <wa-icon slot="start" name="download-solid-full"></wa-icon>
            PNG
          </wa-button>
        </div>
      </div>
    `;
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
    return html`
      <section
        class="qr-tool__preview-card"
        aria-label="QRコードプレビュー（未入力）"
      >
        <div class="qr-tool__qr-frame qr-tool__qr-frame--skeleton">
          <wa-skeleton effect="none" class="qr-tool__qr-skeleton"></wa-skeleton>
          <span class="qr-tool__qr-placeholder-text">
            URL やテキストを入力すると<br />QR コードを生成します
          </span>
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

  private renderPreviewAndExports(): TemplateResult {
    const validation = validateQrInput(this.inputText);

    if (validation.status === "empty") {
      return this.renderEmptySkeleton();
    }

    if (validation.status === "too-long") {
      return html`
        <wa-callout variant="danger" size="m">
          <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
          ${validation.errorMessage}
        </wa-callout>
      `;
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
          ${QR_SIZE_PRESETS.map((preset) => this.renderSizeRow(preset))}
        </div>
      </section>
    `;
  }

  private renderInputCard(): TemplateResult {
    const validation = validateQrInput(this.inputText);

    return html`
      <section class="qr-tool__input-card">
        <div class="qr-tool__input-header">
          <label class="qr-tool__label" for="qr-text-input"
            >変換するテキスト / URL</label
          >
          <div class="qr-tool__input-meta">
            <span class="qr-tool__byte-count"
              >${validation.byteLength} / ${QR_MAX_UTF8_BYTES} B</span
            >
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
          rows="6"
          resize="vertical"
          placeholder="URL や文字列を入力・貼り付け..."
          .value=${this.inputText}
          @input=${(e: Event) => {
            const target = e.target as HTMLTextAreaElement;
            this.inputText = target.value;
          }}
        ></wa-textarea>
      </section>
    `;
  }

  override render(): TemplateResult {
    return html`
      <div class="qr-tool">
        ${this.renderInputCard()}
        <div class="qr-tool__output-column">
          ${this.renderPreviewAndExports()}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "qr-generator-tool": QrGeneratorTool;
  }
}
