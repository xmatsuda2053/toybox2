import { LitElement, html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { consume } from "@lit/context";
import { layoutUiContext } from "../../contexts/index";
import { ControllerSubscriber } from "../../controllers/base-reactive.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import styles from "./app-menu.scss?inline";

/**
 * 最左ペイン（幅 45px 固定）のナビゲーションメニュー
 */
@customElement("app-menu")
export class AppMenu extends LitElement {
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

  public handleOpenWorkspace = (): void => {
    this.layoutUiController?.openWorkspace();
  };

  public handleOpenExport = (): void => {
    this.layoutUiController?.openExportDialog();
  };

  public handleOpenImport = (): void => {
    this.layoutUiController?.openImportDialog();
  };

  public handleOpenSettings = (): void => {
    this.layoutUiController?.openSettings();
  };

  private renderMenuButton(
    id: string,
    icon: string,
    label: string,
    isActive: boolean,
    onClick: () => void,
  ): HTMLTemplateResult {
    const cls = isActive
      ? "app-menu__button app-menu__button--active"
      : "app-menu__button";
    return html`
      <wa-button
        id="${id}"
        class="${cls}"
        variant="neutral"
        size="s"
        appearance="plain"
        aria-label="${label}"
        aria-pressed="${isActive ? "true" : "false"}"
        @click=${onClick}
      >
        <wa-icon class="app-menu__icon" name="${icon}"></wa-icon>
      </wa-button>
      <wa-tooltip for="${id}" trigger="hover" placement="right">
        ${label}
      </wa-tooltip>
    `;
  }

  public override render(): HTMLTemplateResult {
    const activeView = this.layoutUiController?.state.activeView ?? "workspace";

    return html`
      <nav class="app-menu" aria-label="メインメニュー">
        <div class="app-menu__primary">
          ${this.renderMenuButton(
            "btn-menu-workspace",
            "house-regular-full",
            "定型文ワークスペース",
            activeView === "workspace",
            this.handleOpenWorkspace,
          )}
        </div>
        <div class="app-menu__secondary">
          ${this.renderMenuButton(
            "btn-menu-export",
            "download-solid-full",
            "エクスポート",
            false,
            this.handleOpenExport,
          )}
          ${this.renderMenuButton(
            "btn-menu-import",
            "upload-solid-full",
            "インポート",
            false,
            this.handleOpenImport,
          )}
          ${this.renderMenuButton(
            "btn-menu-settings",
            "gear-solid-full",
            "設定（タグ・リストセット）",
            activeView === "settings",
            this.handleOpenSettings,
          )}
        </div>
      </nav>
    `;
  }
}
