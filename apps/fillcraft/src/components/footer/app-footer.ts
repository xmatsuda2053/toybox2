import { html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import {
  SubscriberElement,
  WithFillCraftController,
  WithLayoutUiController,
} from "../../utils/controller-consumers.mixin";
import styles from "./app-footer.scss?inline";

const APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.1.0";

/**
 * 画面最下部のステータスバー（出力文字数・行数、バージョン番号、ショートカットヘルプ）
 */
@customElement("app-footer")
export class AppFooter extends WithFillCraftController(
  WithLayoutUiController(SubscriberElement),
) {
  public static override styles = unsafeCSS(styles);

  public handleOpenShortcutHelp = (): void => {
    this.layoutUiController?.openShortcutHelp();
  };

  public override render(): HTMLTemplateResult {
    const metrics = this.fillCraftController?.state.outputMetrics ?? {
      charCount: 0,
      lineCount: 0,
    };

    return html`
      <footer class="app-footer">
        <div class="app-footer__metrics">
          <span>${metrics.charCount} 文字</span>
          <span>${metrics.lineCount} 行</span>
        </div>
        <div class="app-footer__meta">
          <span class="app-footer__version">v${APP_VERSION}</span>
          <wa-button
            id="btn-shortcut-help"
            class="app-footer__btn"
            size="s"
            appearance="plain"
            aria-label="ショートカットヘルプ"
            @click=${this.handleOpenShortcutHelp}
          >
            <wa-icon name="question-solid-full"></wa-icon>
          </wa-button>
          <wa-tooltip for="btn-shortcut-help" trigger="hover">
            ショートカットヘルプ
          </wa-tooltip>
        </div>
      </footer>
    `;
  }
}
