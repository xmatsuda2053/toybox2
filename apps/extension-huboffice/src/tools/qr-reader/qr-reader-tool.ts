import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@awesome.me/webawesome/dist/components/checkbox/checkbox.js";
import "@awesome.me/webawesome/dist/components/skeleton/skeleton.js";
import type WaCheckbox from "@awesome.me/webawesome/dist/components/checkbox/checkbox.js";
import type {
  QrReadLogEntry,
  QrReadSource,
  QrTextEncoding,
  ToastVariant,
} from "../../models/huboffice.model";
import {
  DEFAULT_QR_LOG_MAX_COUNT,
  formatQrLogsForCopy,
  loadQrReadLogs,
  loadQrReaderSettings,
  recordQrReadLog,
  saveQrReadLogs,
} from "../../storage/qr-reader-storage";
import type { StorageAreaLike } from "../../storage/theme-storage";
import { emitHubOfficeToast } from "../shared/tool-host.utils";
import {
  decodeQrFromBlob,
  formatQrLogTimestamp,
  type QrDecodeStrategy,
} from "./qr-reader.utils";
import styles from "./qr-reader-tool.scss?inline";

export interface ApplyDecodeOutcomeInput {
  readonly text: string;
  readonly encoding: QrTextEncoding;
  readonly source: QrReadSource;
  readonly appliedStrategy: QrDecodeStrategy;
}

const SOURCE_LABELS: Record<QrReadSource, string> = {
  file: "ファイル",
  drop: "ドロップ",
  clipboard: "クリップボード",
};

const ENCODING_LABELS: Record<QrTextEncoding, string> = {
  ascii: "ASCII",
  "utf-8": "UTF-8",
  shift_jis: "Shift_JIS",
};

function findImageBlobInClipboard(data: DataTransfer | null): Blob | null {
  if (!data) {
    return null;
  }
  for (const item of Array.from(data.items ?? [])) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) {
        return file;
      }
    }
  }
  for (const file of Array.from(data.files ?? [])) {
    if (file.type.startsWith("image/")) {
      return file;
    }
  }
  return null;
}

/**
 * QRコード読取ツールコンポーネント（画像ファイル・D&D・クリップボード・読取ログ対応）
 */
@customElement("qr-reader-tool")
export class QrReaderTool extends LitElement {
  static styles = [unsafeCSS(styles)];

  @property({ type: Number })
  maxLogCount = DEFAULT_QR_LOG_MAX_COUNT;

  @state() decodedText = "";
  @state() decodedEncoding: QrTextEncoding = "utf-8";
  @state() appliedStrategy: QrDecodeStrategy | null = null;
  @state() errorMessage = "";
  @state() isDragging = false;
  @state() isDecoding = false;
  @state() previewUrl = "";
  @state() logs: QrReadLogEntry[] = [];
  @state() selectedLogIds: Set<string> = new Set();

  @query("#qr-reader-file-input") private fileInput?: HTMLInputElement;

  private readonly storageArea?: StorageAreaLike;

  private readonly handleWindowPaste = (event: ClipboardEvent): void => {
    const blob = findImageBlobInClipboard(event.clipboardData);
    if (!blob) {
      return;
    }
    event.preventDefault();
    void this.decodeImageBlob(blob, "clipboard");
  };

  constructor(storageArea?: StorageAreaLike) {
    super();
    this.storageArea = storageArea;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof globalThis.window !== "undefined") {
      globalThis.window.addEventListener("paste", this.handleWindowPaste);
    }
    void this.loadLogs();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (typeof globalThis.window !== "undefined") {
      globalThis.window.removeEventListener("paste", this.handleWindowPaste);
    }
    this.revokePreviewUrl();
  }

  private revokePreviewUrl(): void {
    if (
      this.previewUrl &&
      typeof globalThis.URL?.revokeObjectURL === "function"
    ) {
      globalThis.URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = "";
  }

  private updatePreviewBlob(blob: Blob): void {
    this.revokePreviewUrl();
    if (typeof globalThis.URL?.createObjectURL === "function") {
      this.previewUrl = globalThis.URL.createObjectURL(blob);
    }
  }

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (changedProperties.has("maxLogCount")) {
      this.logs =
        this.maxLogCount <= 0 ? [] : this.logs.slice(0, this.maxLogCount);
      this.pruneSelection();
    }
  }

  private emitToast(message: string, variant?: ToastVariant): void {
    emitHubOfficeToast(this, message, variant);
  }

  private pruneSelection(): void {
    const validIds = new Set(this.logs.map((entry) => entry.id));
    const next = new Set<string>();
    for (const id of this.selectedLogIds) {
      if (validIds.has(id)) {
        next.add(id);
      }
    }
    this.selectedLogIds = next;
  }

  /**
   * 永続化済みの読取ログと最新設定を読み込む
   */
  async loadLogs(): Promise<void> {
    const [settings, storedLogs] = await Promise.all([
      loadQrReaderSettings(this.storageArea),
      loadQrReadLogs(this.storageArea),
    ]);
    this.maxLogCount = settings.maxLogCount;
    this.logs =
      settings.maxLogCount <= 0
        ? []
        : storedLogs.slice(0, settings.maxLogCount);
    this.pruneSelection();
  }

  /**
   * デコード結果を画面へ反映し、設定件数に従ってログへ追記する
   */
  async applyDecodeOutcome(input: ApplyDecodeOutcomeInput): Promise<void> {
    this.decodedText = input.text;
    this.decodedEncoding = input.encoding;
    this.appliedStrategy = input.appliedStrategy;
    this.errorMessage = "";

    const nextLogs = await recordQrReadLog(
      {
        text: input.text,
        source: input.source,
        encoding: input.encoding,
      },
      this.storageArea,
    );
    this.logs = nextLogs;
    this.pruneSelection();
  }

  /**
   * 画像 Blob をデコードして結果・ログへ反映する
   */
  async decodeImageBlob(blob: Blob, source: QrReadSource): Promise<void> {
    this.updatePreviewBlob(blob);
    this.isDecoding = true;
    this.errorMessage = "";
    try {
      const result = await decodeQrFromBlob(blob);
      if (!result) {
        this.errorMessage =
          "画像から QR コードを検出できませんでした。QR コード全体が写った画像をお試しください。";
        return;
      }
      await this.applyDecodeOutcome({
        text: result.text,
        encoding: result.encoding,
        source,
        appliedStrategy: result.appliedStrategy,
      });
      this.emitToast("QRコードを読み取りました。", "success");
    } catch {
      this.errorMessage = "画像の読み込みまたは解析に失敗しました。";
    } finally {
      this.isDecoding = false;
    }
  }

  private handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      return;
    }
    void this.decodeImageBlob(file, "file");
  }

  private handleDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      this.errorMessage = "画像ファイルをドロップしてください。";
      return;
    }
    void this.decodeImageBlob(file, "drop");
  }

  private async copyTextValue(text: string, message: string): Promise<void> {
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      this.emitToast(message, "success");
    } catch {
      this.emitToast("クリップボードへのコピーに失敗しました。", "danger");
    }
  }

  toggleLogSelection(logId: string, selected: boolean): void {
    const next = new Set(this.selectedLogIds);
    if (selected) {
      next.add(logId);
    } else {
      next.delete(logId);
    }
    this.selectedLogIds = next;
  }

  toggleSelectAllLogs(): void {
    if (this.selectedLogIds.size === this.logs.length) {
      this.selectedLogIds = new Set();
      return;
    }
    this.selectedLogIds = new Set(this.logs.map((entry) => entry.id));
  }

  async copySelectedLogs(): Promise<void> {
    const text = formatQrLogsForCopy(this.logs, this.selectedLogIds);
    if (!text) {
      this.emitToast("コピーするログを選択してください。", "warning");
      return;
    }
    await this.copyTextValue(
      text,
      `選択した ${this.selectedLogIds.size} 件のログをコピーしました。`,
    );
  }

  async deleteSelectedLogs(): Promise<void> {
    if (this.selectedLogIds.size === 0) {
      return;
    }
    const next = this.logs.filter(
      (entry) => !this.selectedLogIds.has(entry.id),
    );
    this.logs = next;
    this.selectedLogIds = new Set();
    await saveQrReadLogs(next, this.storageArea);
    this.emitToast("選択したログを削除しました。", "success");
  }

  private renderPreviewFrame(): TemplateResult {
    if (this.previewUrl) {
      return html`
        <div
          class="qr-reader-tool__preview"
          aria-label="解析対象画像プレビュー"
        >
          <img
            class="qr-reader-tool__preview-image"
            src=${this.previewUrl}
            alt="解析対象のQRコード画像"
          />
        </div>
      `;
    }

    return html`
      <div
        class="qr-reader-tool__preview qr-reader-tool__preview--skeleton"
        aria-label="解析対象画像プレビュー（未読込）"
      >
        <wa-skeleton
          effect="none"
          class="qr-reader-tool__preview-skeleton"
        ></wa-skeleton>
        <span class="qr-reader-tool__preview-placeholder"> 解析対象画像 </span>
      </div>
    `;
  }

  private renderDropzone(): TemplateResult {
    const zoneClass = this.isDragging
      ? "qr-reader-tool__dropzone qr-reader-tool__dropzone--dragging"
      : "qr-reader-tool__dropzone";

    return html`
      <button
        type="button"
        class=${zoneClass}
        ?disabled=${this.isDecoding}
        aria-label="クリックして画像ファイルを選択、またはドラッグ＆ドロップ・Ctrl+Vで貼り付け"
        @click=${() => this.fileInput?.click()}
        @dragover=${(e: DragEvent) => {
          e.preventDefault();
          this.isDragging = true;
        }}
        @dragleave=${() => {
          this.isDragging = false;
        }}
        @drop=${(e: DragEvent) => this.handleDrop(e)}
      >
        <wa-icon
          class="qr-reader-tool__dropzone-icon"
          name="upload-solid-full"
        ></wa-icon>
        <p class="qr-reader-tool__dropzone-text">
          画像をドラッグ＆ドロップ、または <strong>Ctrl+V</strong> で貼り付け
        </p>
      </button>
    `;
  }

  private renderInputSection(): TemplateResult {
    return html`
      <section class="qr-reader-tool__card" aria-label="QRコード画像入力">
        <div class="qr-reader-tool__header">
          <h2 class="qr-reader-tool__heading">QRコード画像から読み取り</h2>
        </div>
        <div class="qr-reader-tool__input-body">
          ${this.renderDropzone()} ${this.renderPreviewFrame()}
        </div>
        <input
          id="qr-reader-file-input"
          type="file"
          accept="image/*"
          hidden
          @change=${(e: Event) => this.handleFileChange(e)}
        />
      </section>
    `;
  }

  private renderCopyResultButton(): TemplateResult {
    return html`
      <wa-button
        id="qr-reader-copy-result-btn"
        size="s"
        variant="neutral"
        appearance="outlined"
        aria-label="読取結果をコピー"
        ?disabled=${!this.decodedText}
        @click=${() =>
          void this.copyTextValue(
            this.decodedText,
            "読取結果をコピーしました。",
          )}
      >
        <wa-icon name="copy-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="qr-reader-copy-result-btn" trigger="hover">
        読取結果をコピー
      </wa-tooltip>
    `;
  }

  private renderResultActions(): TemplateResult {
    return html`
      <div class="qr-reader-tool__result-actions">
        ${
          this.decodedText
            ? html`
                <span class="qr-reader-tool__meta">
                  ${ENCODING_LABELS[this.decodedEncoding]} /
                  ${this.decodedText.length}文字
                </span>
              `
            : nothing
        }
        ${this.renderCopyResultButton()}
      </div>
    `;
  }

  private renderResultSection(): TemplateResult {
    return html`
      <section class="qr-reader-tool__card" aria-label="読み取り結果">
        <div class="qr-reader-tool__header">
          <label class="qr-reader-tool__heading" for="qr-reader-result-text">
            読み取り結果
          </label>
          ${this.renderResultActions()}
        </div>
        ${
          this.errorMessage
            ? html`
                <wa-callout variant="danger" size="s">
                  <wa-icon
                    slot="icon"
                    name="circle-exclamation-solid-full"
                  ></wa-icon>
                  ${this.errorMessage}
                </wa-callout>
              `
            : nothing
        }
        <wa-textarea
          id="qr-reader-result-text"
          class="qr-reader-tool__textarea"
          size="m"
          rows="5"
          resize="vertical"
          readonly
          placeholder="読み取った文字列がここに表示されます..."
          .value=${this.decodedText}
        ></wa-textarea>
      </section>
    `;
  }

  private renderLogCopyButton(hasSelection: boolean): TemplateResult {
    return html`
      <wa-button
        id="qr-reader-copy-selected-btn"
        size="s"
        variant="brand"
        appearance="outlined"
        aria-label="選択したログをコピー"
        ?disabled=${!hasSelection}
        @click=${() => void this.copySelectedLogs()}
      >
        <wa-icon name="copy-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="qr-reader-copy-selected-btn" trigger="hover">
        選択したログをコピー
      </wa-tooltip>
    `;
  }

  private renderLogDeleteButton(hasSelection: boolean): TemplateResult {
    return html`
      <wa-button
        id="qr-reader-delete-selected-btn"
        size="s"
        variant="danger"
        appearance="outlined"
        aria-label="選択したログを削除"
        ?disabled=${!hasSelection}
        @click=${() => void this.deleteSelectedLogs()}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="qr-reader-delete-selected-btn" trigger="hover">
        選択したログを削除
      </wa-tooltip>
    `;
  }

  private renderLogToolbar(): TemplateResult {
    const hasSelection = this.selectedLogIds.size > 0;
    return html`
      <div class="qr-reader-tool__log-toolbar">
        ${this.renderLogCopyButton(hasSelection)}
        ${this.renderLogDeleteButton(hasSelection)}
      </div>
    `;
  }

  private renderSelectAllCheckbox(): TemplateResult {
    const allSelected =
      this.logs.length > 0 && this.selectedLogIds.size === this.logs.length;
    const someSelected =
      this.selectedLogIds.size > 0 &&
      this.selectedLogIds.size < this.logs.length;

    return html`
      <wa-checkbox
        id="qr-reader-select-all-checkbox"
        size="s"
        aria-label="すべて選択"
        ?checked=${allSelected}
        .indeterminate=${someSelected}
        ?disabled=${this.logs.length === 0}
        @change=${() => this.toggleSelectAllLogs()}
      ></wa-checkbox>
      <wa-tooltip for="qr-reader-select-all-checkbox" trigger="hover">
        ${allSelected ? "すべて解除" : "すべて選択"}
      </wa-tooltip>
    `;
  }

  private renderLogRowCopyButton(entry: QrReadLogEntry): TemplateResult {
    const copyBtnId = `qr-log-copy-${entry.id}`;
    return html`
      <wa-button
        id=${copyBtnId}
        size="s"
        variant="neutral"
        appearance="plain"
        aria-label="このログをコピー"
        @click=${() =>
          void this.copyTextValue(entry.text, "ログをコピーしました。")}
      >
        <wa-icon
          class="qr-reader-tool__action-icon"
          name="copy-solid-full"
        ></wa-icon>
      </wa-button>
      <wa-tooltip for=${copyBtnId} trigger="hover">コピー</wa-tooltip>
    `;
  }

  private renderLogRow(entry: QrReadLogEntry): TemplateResult {
    const checked = this.selectedLogIds.has(entry.id);
    const timestamp = formatQrLogTimestamp(entry.createdAt);
    const sourceLabel = SOURCE_LABELS[entry.source];
    const encodingLabel = ENCODING_LABELS[entry.encoding];
    return html`
      <tr class="qr-reader-tool__log-tr">
        <td class="qr-reader-tool__log-td qr-reader-tool__log-td--select">
          <wa-checkbox
            size="s"
            aria-label="ログを選択"
            ?checked=${checked}
            @change=${(e: Event) => {
              const target = e.target as WaCheckbox;
              this.toggleLogSelection(entry.id, Boolean(target.checked));
            }}
          ></wa-checkbox>
        </td>
        <td class="qr-reader-tool__log-td qr-reader-tool__log-td--content">
          <div class="qr-reader-tool__log-content">
            <span class="qr-reader-tool__log-text" title=${entry.text}
              >${entry.text}</span
            >
            <span class="qr-reader-tool__log-meta">
              ${timestamp} · ${sourceLabel} · ${encodingLabel}
            </span>
          </div>
        </td>
        <td
          class="qr-reader-tool__log-td qr-reader-tool__log-col--meta qr-reader-tool__log-td--time"
        >
          ${timestamp}
        </td>
        <td
          class="qr-reader-tool__log-td qr-reader-tool__log-col--meta qr-reader-tool__log-td--source"
        >
          ${sourceLabel}
        </td>
        <td
          class="qr-reader-tool__log-td qr-reader-tool__log-col--meta qr-reader-tool__log-td--encoding"
        >
          ${encodingLabel}
        </td>
        <td class="qr-reader-tool__log-td qr-reader-tool__log-td--action">
          ${this.renderLogRowCopyButton(entry)}
        </td>
      </tr>
    `;
  }

  private renderLogTable(): TemplateResult {
    return html`
      <div
        class="qr-reader-tool__log-table-wrap"
        tabindex="0"
        role="region"
        aria-label="読み取りログ一覧"
      >
        <table class="qr-reader-tool__log-table">
          <thead>
            <tr>
              <th class="qr-reader-tool__log-th qr-reader-tool__log-th--select">
                ${this.renderSelectAllCheckbox()}
              </th>
              <th class="qr-reader-tool__log-th">内容</th>
              <th
                class="qr-reader-tool__log-th qr-reader-tool__log-col--meta qr-reader-tool__log-th--time"
              >
                読取日時
              </th>
              <th
                class="qr-reader-tool__log-th qr-reader-tool__log-col--meta qr-reader-tool__log-th--source"
              >
                読取元
              </th>
              <th
                class="qr-reader-tool__log-th qr-reader-tool__log-col--meta qr-reader-tool__log-th--encoding"
              >
                文字コード
              </th>
              <th class="qr-reader-tool__log-th qr-reader-tool__log-th--action">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            ${this.logs.map((entry) => this.renderLogRow(entry))}
          </tbody>
        </table>
      </div>
    `;
  }

  private renderLogSection(): TemplateResult {
    return html`
      <section class="qr-reader-tool__card" aria-label="読み取りログ">
        <div class="qr-reader-tool__header">
          <h2 class="qr-reader-tool__heading">
            読み取りログ (${this.logs.length} / ${this.maxLogCount})
          </h2>
          ${this.renderLogToolbar()}
        </div>
        ${
          this.maxLogCount <= 0
            ? html`
                <p class="qr-reader-tool__hint">
                  設定でログ保持件数が 0件
                  になっているため、履歴は保存されません。
                </p>
              `
            : this.logs.length === 0
              ? html`
                  <p class="qr-reader-tool__hint">
                    QRコードを読み取るとここに履歴が保存されます。チェックを入れた項目をまとめてテキストコピーできます。
                  </p>
                `
              : this.renderLogTable()
        }
      </section>
    `;
  }

  override render(): TemplateResult {
    return html`
      <div class="qr-reader-tool">
        ${this.renderInputSection()} ${this.renderResultSection()}
        ${this.renderLogSection()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "qr-reader-tool": QrReaderTool;
  }
}
