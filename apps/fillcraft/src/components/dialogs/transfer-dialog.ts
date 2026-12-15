import { html, nothing, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import { format, triggerFileDownload } from "@shared/utils";
import {
  SubscriberElement,
  WithFillCraftController,
  WithLayoutUiController,
} from "../../utils/controller-consumers.mixin";
import styles from "./transfer-dialog.scss?inline";

function readTargetValue(e: Event): string {
  const target = e.target as { value?: string } | null;
  return target?.value ?? "";
}

function sanitizeFileName(raw: string): string {
  return raw.replace(/[\\/:*?"<>|]/g, "_").trim() || "template";
}

/**
 * JSON インポート／エクスポートダイアログ
 */
@customElement("transfer-dialog")
export class TransferDialog extends WithFillCraftController(
  WithLayoutUiController(SubscriberElement),
) {
  public static override styles = unsafeCSS(styles);

  @state()
  private exportScope: "full" | "single" = "full";

  @state()
  private exportTemplateId: number | null = null;

  @state()
  private importScope: "full" | "single" = "full";

  @state()
  private importFileText = "";

  @state()
  private importFileName = "";

  @state()
  private errorMessage = "";

  private emitToast(message: string, variant: "success" | "danger"): void {
    this.dispatchEvent(
      new CustomEvent("fillcraft-toast", {
        detail: { message, variant },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleClose = (): void => {
    this.importFileText = "";
    this.importFileName = "";
    this.errorMessage = "";
    this.layoutUiController?.closeTransferDialog();
  };

  private handleDialogAfterHide = (e: Event): void => {
    // 子要素（wa-select 等）のポップアップ閉鎖に伴うバブリングを無視する
    if (e.target !== e.currentTarget) return;
    this.handleClose();
  };

  private stopPopupPropagation = (e: Event): void => {
    e.stopPropagation();
  };

  private handleFileChange = async (e: Event): Promise<void> => {
    const input = e.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    this.errorMessage = "";
    if (!file) {
      this.importFileText = "";
      this.importFileName = "";
      return;
    }
    this.importFileName = file.name;
    this.importFileText = await file.text();
  };

  private handleExecuteExport = (): void => {
    if (!this.fillCraftController) return;
    if (this.exportScope === "full") {
      const json = this.fillCraftController.exportFullJson();
      const dateStr = format(new Date(), "yyyy-MM-dd");
      triggerFileDownload(
        `fillcraft-backup-${dateStr}.json`,
        json,
        "application/json",
      );
      this.emitToast("全量データをエクスポートしました", "success");
      this.handleClose();
      return;
    }

    const templates = this.fillCraftController.state.templates;
    const targetId =
      this.exportTemplateId ??
      this.fillCraftController.state.selectedTemplateId ??
      templates[0]?.id;
    if (targetId === undefined) return;
    const json = this.fillCraftController.exportSingleTemplateJson(targetId);
    if (!json) return;
    const tplTitle =
      templates.find((t) => t.id === targetId)?.title ?? "template";
    triggerFileDownload(
      `fillcraft-${sanitizeFileName(tplTitle)}.json`,
      json,
      "application/json",
    );
    this.emitToast("定型文をエクスポートしました", "success");
    this.handleClose();
  };

  private handleExecuteImport = async (): Promise<void> => {
    if (!this.fillCraftController || !this.importFileText) return;
    try {
      const result = await this.fillCraftController.importJsonData(
        this.importFileText,
        this.importScope,
      );
      if (result.kind === "single") {
        this.layoutUiController?.setTemplateMode("create");
        this.layoutUiController?.openWorkspace();
        this.emitToast("定型文を 1 本追加インポートしました", "success");
      } else {
        this.emitToast(
          `全量データをインポートしました（定型文 ${result.importedCount} 件）`,
          "success",
        );
      }
      this.handleClose();
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : "インポートに失敗しました";
    }
  };

  private renderSingleExportSelect(): HTMLTemplateResult {
    const templates = this.fillCraftController?.state.templates ?? [];
    const effectiveId =
      this.exportTemplateId ??
      this.fillCraftController?.state.selectedTemplateId ??
      templates[0]?.id ??
      null;

    return html`
      <wa-select
        label="対象の定型文"
        size="s"
        .value=${effectiveId !== null ? String(effectiveId) : ""}
        @change=${(e: Event) => {
          const num = Number(readTargetValue(e));
          this.exportTemplateId = Number.isFinite(num) ? num : null;
        }}
        @wa-hide=${this.stopPopupPropagation}
        @wa-after-hide=${this.stopPopupPropagation}
      >
        ${templates.map(
          (tpl) =>
            html`<wa-option value="${String(tpl.id ?? "")}"
              >${tpl.title}</wa-option
            >`,
        )}
      </wa-select>
      <p class="transfer-dialog__hint">
        タグ付け情報は含めず、選択肢設定を自己完結させて出力します。
      </p>
    `;
  }

  private renderExportBody(): HTMLTemplateResult {
    return html`
      <div class="transfer-dialog__body">
        <wa-radio-group
          label="エクスポート対象"
          size="s"
          .value=${this.exportScope}
          @change=${(e: Event) => {
            this.exportScope = readTargetValue(e) as "full" | "single";
          }}
        >
          <wa-radio value="full">
            全量エクスポート（定型文・タグ・リストセット）
          </wa-radio>
          <wa-radio value="single">定型文 1 本単位でエクスポート</wa-radio>
        </wa-radio-group>
        ${
          this.exportScope === "single"
            ? this.renderSingleExportSelect()
            : nothing
        }
      </div>
    `;
  }

  private renderImportBody(): HTMLTemplateResult {
    return html`
      <div class="transfer-dialog__body">
        <wa-radio-group
          label="インポート方法"
          size="s"
          .value=${this.importScope}
          @change=${(e: Event) => {
            this.importScope = readTargetValue(e) as "full" | "single";
            this.errorMessage = "";
          }}
        >
          <wa-radio value="full">全量洗い替え（置換）</wa-radio>
          <wa-radio value="single">定型文 1 本単位で追加</wa-radio>
        </wa-radio-group>
        ${
          this.importScope === "full"
            ? html`<wa-callout variant="warning" size="s">
                現在の定型文・タグ・リストセットはすべて上書き置換されます。
              </wa-callout>`
            : html`<p class="transfer-dialog__hint">
                既存のデータを保持したまま定型文を 1
                本追加します（タグは未設定になります）。
              </p>`
        }
        <input
          class="transfer-dialog__file-input"
          type="file"
          accept=".json,application/json"
          aria-label="インポートする JSON ファイル"
          @change=${(e: Event) => void this.handleFileChange(e)}
        />
        ${
          this.importFileName
            ? html`<p class="transfer-dialog__hint">
                選択中: ${this.importFileName}
              </p>`
            : nothing
        }
        ${
          this.errorMessage
            ? html`<wa-callout variant="danger" size="s">
                ${this.errorMessage}
              </wa-callout>`
            : nothing
        }
      </div>
    `;
  }

  public override render(): HTMLTemplateResult {
    const state = this.layoutUiController?.state;
    const isOpen = state?.isTransferDialogOpen ?? false;
    const mode = state?.transferMode ?? "export";
    const isExport = mode === "export";
    const canExecute = isExport
      ? this.exportScope === "full" ||
        (this.fillCraftController?.state.templates.length ?? 0) > 0
      : this.importFileText.length > 0;

    return html`
      <wa-dialog
        class="transfer-dialog"
        label="${isExport ? "データのエクスポート" : "データのインポート"}"
        ?open=${isOpen}
        @wa-after-hide=${this.handleDialogAfterHide}
      >
        ${isExport ? this.renderExportBody() : this.renderImportBody()}
        <wa-button slot="footer" variant="neutral" @click=${this.handleClose}>
          キャンセル
        </wa-button>
        <wa-button
          slot="footer"
          variant="brand"
          ?disabled=${!canExecute}
          @click=${
            isExport
              ? this.handleExecuteExport
              : () => void this.handleExecuteImport()
          }
        >
          ${isExport ? "ダウンロード" : "インポート実行"}
        </wa-button>
      </wa-dialog>
    `;
  }
}
