import { html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import {
  SubscriberElement,
  WithLayoutUiController,
} from "../../utils/controller-consumers.mixin";
import { FILLCRAFT_SHORTCUTS } from "../../utils/shortcut.utils";
import styles from "./shortcut-help-dialog.scss?inline";

/**
 * キーボードショートカット一覧ヘルプダイアログ
 */
@customElement("shortcut-help-dialog")
export class ShortcutHelpDialog extends WithLayoutUiController(
  SubscriberElement,
) {
  public static override styles = unsafeCSS(styles);

  private handleClose = (): void => {
    this.layoutUiController?.closeShortcutHelp();
  };

  public override render(): HTMLTemplateResult {
    const isOpen = this.layoutUiController?.state.isShortcutHelpOpen ?? false;

    return html`
      <wa-dialog
        class="shortcut-help-dialog"
        label="キーボードショートカット"
        ?open=${isOpen}
        @wa-after-hide=${this.handleClose}
      >
        <div class="shortcut-help-dialog__list">
          ${FILLCRAFT_SHORTCUTS.map(
            (item) => html`
              <div class="shortcut-help-dialog__row">
                <span class="shortcut-help-dialog__desc">
                  ${item.description}
                </span>
                <kbd class="shortcut-help-dialog__kbd">${item.keys}</kbd>
              </div>
            `,
          )}
        </div>
        <wa-button slot="footer" variant="neutral" @click=${this.handleClose}>
          閉じる
        </wa-button>
      </wa-dialog>
    `;
  }
}
