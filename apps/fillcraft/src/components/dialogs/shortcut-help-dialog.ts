import { LitElement, html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { consume } from "@lit/context";
import { layoutUiContext } from "../../contexts/index";
import { ControllerSubscriber } from "../../controllers/base-reactive.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import { FILLCRAFT_SHORTCUTS } from "../../utils/shortcut.utils";
import styles from "./shortcut-help-dialog.scss?inline";

/**
 * キーボードショートカット一覧ヘルプダイアログ
 */
@customElement("shortcut-help-dialog")
export class ShortcutHelpDialog extends LitElement {
  public static override styles = unsafeCSS(styles);

  private readonly subscriber = new ControllerSubscriber(this);
  private _layoutUiController?: LayoutUIController;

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
