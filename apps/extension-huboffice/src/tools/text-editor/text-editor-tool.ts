import { LitElement, html, nothing, unsafeCSS, type TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import type WaSelect from "@awesome.me/webawesome/dist/components/select/select.js";
import {
  TEXT_EDITOR_PRESETS,
  applyTextEditorPreset,
  findTextEditorPreset,
  type TextEditorPresetId,
} from "./text-editor.utils";
import type { ToastVariant } from "../../models/huboffice.model";
import { emitHubOfficeToast } from "../shared/tool-host.utils";
import styles from "./text-editor-tool.scss?inline";

/**
 * 特化型テキスト編集ツールコンポーネント
 */
@customElement("text-editor-tool")
export class TextEditorTool extends LitElement {
  static styles = [unsafeCSS(styles)];

  @state() inputText = "";
  @state() outputText = "";
  @state() selectedPresetId: TextEditorPresetId = "grid-paper-tsv";
  @state() inputLineCount = 0;
  @state() outputLineCount = 0;
  @state() hasTransformed = false;

  private emitToast(message: string, variant?: ToastVariant): void {
    emitHubOfficeToast(this, message, variant);
  }

  /**
   * 選択中の編集処理を入力テキストへ適用し出力欄へ反映する
   */
  executeTransform(): void {
    const result = applyTextEditorPreset(this.inputText, this.selectedPresetId);
    this.outputText = result.outputText;
    this.inputLineCount = result.inputLineCount;
    this.outputLineCount = result.outputLineCount;
    this.hasTransformed = true;
    this.emitToast("テキストを変換しました。", "success");
  }

  /**
   * 入力欄・出力欄・変換ステータスをすべて初期化する
   */
  resetAll(): void {
    this.inputText = "";
    this.outputText = "";
    this.inputLineCount = 0;
    this.outputLineCount = 0;
    this.hasTransformed = false;
  }

  /**
   * 変換結果を入力テキスト欄へコピーする
   */
  copyOutputToInput(): void {
    if (!this.outputText) {
      return;
    }
    this.inputText = this.outputText;
    this.emitToast("変換結果を入力テキストにコピーしました。", "success");
  }

  private async copyOutput(): Promise<void> {
    if (!this.outputText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(this.outputText);
      this.emitToast("変換結果をコピーしました。", "success");
    } catch {
      this.emitToast("クリップボードへのコピーに失敗しました。", "danger");
    }
  }

  private handlePresetChange(value: string): void {
    const preset = findTextEditorPreset(value);
    if (preset) {
      this.selectedPresetId = preset.id;
    }
  }

  private renderActionIconButton(options: {
    id: string;
    label: string;
    icon: string;
    variant: "neutral" | "danger";
    disabled: boolean;
    onClick: () => void;
  }): TemplateResult {
    return html`
      <wa-button
        id=${options.id}
        size="s"
        variant=${options.variant}
        appearance="outlined"
        aria-label=${options.label}
        ?disabled=${options.disabled}
        @click=${options.onClick}
      >
        <wa-icon name=${options.icon}></wa-icon>
      </wa-button>
      <wa-tooltip for=${options.id} trigger="hover">
        ${options.label}
      </wa-tooltip>
    `;
  }

  private renderInputField(): TemplateResult {
    const hasAnyText = Boolean(this.inputText || this.outputText);
    return html`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-input">
            入力テキスト
          </label>
          <div class="text-editor-tool__field-actions">
            ${this.renderActionIconButton({
              id: "text-editor-clear-btn",
              label: "クリア",
              icon: "trash-solid-full",
              variant: "danger",
              disabled: !hasAnyText,
              onClick: () => this.resetAll(),
            })}
          </div>
        </div>
        <wa-textarea
          id="text-editor-input"
          class="text-editor-tool__textarea"
          size="m"
          rows="8"
          resize="vertical"
          placeholder="Excel 方眼紙など整形したいテキストを貼り付け..."
          .value=${this.inputText}
          @input=${(e: Event) => {
            const target = e.target as HTMLTextAreaElement;
            this.inputText = target.value;
          }}
        ></wa-textarea>
      </div>
    `;
  }

  private renderPresetControls(): TemplateResult {
    const activePreset = findTextEditorPreset(this.selectedPresetId);
    return html`
      <div class="text-editor-tool__controls">
        <div class="text-editor-tool__select-row">
          <label class="text-editor-tool__label" for="text-editor-preset">
            変換処理
          </label>
          <wa-select
            id="text-editor-preset"
            class="text-editor-tool__select"
            size="m"
            .value=${this.selectedPresetId}
            @change=${(e: Event) => {
              const target = e.target as WaSelect;
              this.handlePresetChange(String(target.value ?? ""));
            }}
          >
            ${TEXT_EDITOR_PRESETS.map(
              (preset) => html`
                <wa-option value=${preset.id}>${preset.name}</wa-option>
              `,
            )}
          </wa-select>
        </div>
        ${
          activePreset
            ? html`<p class="text-editor-tool__preset-desc">
                ${activePreset.description}
              </p>`
            : nothing
        }
        <div class="text-editor-tool__actions">
          <wa-button
            size="m"
            variant="brand"
            appearance="filled"
            ?disabled=${!this.inputText}
            @click=${() => this.executeTransform()}
          >
            <wa-icon
              slot="start"
              name="wand-magic-sparkles-solid-full"
            ></wa-icon>
            変換実行
          </wa-button>
        </div>
      </div>
    `;
  }

  private renderOutputMeta(): TemplateResult | typeof nothing {
    if (!this.hasTransformed) {
      return nothing;
    }
    return html`
      <span class="text-editor-tool__meta">
        ${this.inputLineCount}行 → ${this.outputLineCount}行
      </span>
    `;
  }

  private renderOutputField(): TemplateResult {
    return html`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-output">
            変換結果
          </label>
          <div class="text-editor-tool__field-actions">
            ${this.renderOutputMeta()}
            ${this.renderActionIconButton({
              id: "text-editor-copy-to-input-btn",
              label: "入力テキストへコピー",
              icon: "angles-left-solid-full",
              variant: "neutral",
              disabled: !this.outputText,
              onClick: () => this.copyOutputToInput(),
            })}
            ${this.renderActionIconButton({
              id: "text-editor-copy-btn",
              label: "変換結果をコピー",
              icon: "copy-solid-full",
              variant: "neutral",
              disabled: !this.outputText,
              onClick: () => void this.copyOutput(),
            })}
          </div>
        </div>
        <wa-textarea
          id="text-editor-output"
          class="text-editor-tool__textarea"
          size="m"
          rows="8"
          resize="vertical"
          readonly
          placeholder="変換結果がここに表示されます..."
          .value=${this.outputText}
        ></wa-textarea>
      </div>
    `;
  }

  private renderHint(): TemplateResult | typeof nothing {
    if (this.hasTransformed) {
      return nothing;
    }
    return html`
      <p class="text-editor-tool__hint">
        入力テキストに文字列を貼り付けて「変換実行」を押すと変換結果が生成されます。変換結果は「入力テキストへコピー」から別の変換処理へ続けて適用できます。
      </p>
    `;
  }

  override render(): TemplateResult {
    return html`
      <div class="text-editor-tool">
        <section class="text-editor-tool__card">
          ${this.renderPresetControls()}
          <div class="text-editor-tool__panes">
            ${this.renderInputField()}
            <div class="text-editor-tool__direction" aria-hidden="true">
              <span class="text-editor-tool__direction-line"></span>
              <span class="text-editor-tool__direction-badge">
                <wa-icon name="arrow-left-solid-full"></wa-icon>
              </span>
              <span class="text-editor-tool__direction-line"></span>
            </div>
            ${this.renderOutputField()}
          </div>
        </section>
        ${this.renderHint()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "text-editor-tool": TextEditorTool;
  }
}
