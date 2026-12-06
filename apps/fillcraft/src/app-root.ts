import { LitElement, html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import { provide } from "@lit/context";
import {
  fillCraftContext,
  layoutUiContext,
  themeContext,
} from "./contexts/index";
import { ThemeController } from "./controllers/theme.controller";
import { LayoutUIController } from "./controllers/layout-ui.controller";
import { FillCraftController } from "./controllers/fillcraft.controller";
import "./components/theme-switcher/theme-switcher";
import "./components/menu/app-menu";
import "./components/footer/app-footer";
import "./components/panes/category-pane";
import "./components/panes/parameter-pane";
import type { ParameterPane } from "./components/panes/parameter-pane";
import "./components/panes/template-pane";
import styles from "./app-root.scss?inline";

/**
 * FillCraft アプリケーションのルートシェルコンポーネント（Header / 4ペイン / Footer）
 */
@customElement("app-root")
export class AppRoot extends LitElement {
  public static override styles = unsafeCSS(styles);

  @provide({ context: themeContext })
  public readonly themeController = new ThemeController(this);

  @provide({ context: layoutUiContext })
  public readonly layoutUiController = new LayoutUIController(this);

  @provide({ context: fillCraftContext })
  public readonly fillCraftController = new FillCraftController(this);

  public override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("fillcraft-toast", this.handleToastEvent);
    this.addEventListener("fillcraft-focus-param", this.handleFocusParamEvent);
    void this.fillCraftController.loadAll();
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("fillcraft-toast", this.handleToastEvent);
    this.removeEventListener(
      "fillcraft-focus-param",
      this.handleFocusParamEvent,
    );
  }

  private readonly handleFocusParamEvent = (e: Event): void => {
    const paramName = (e as CustomEvent<{ paramName?: string }>).detail
      ?.paramName;
    if (!paramName) return;
    const paramPane =
      this.renderRoot?.querySelector<ParameterPane>("parameter-pane");
    paramPane?.focusParameter?.(paramName);
  };

  private readonly handleToastEvent = (e: Event): void => {
    const detail = (e as CustomEvent<{ message?: string; variant?: string }>)
      .detail;
    if (!detail?.message) return;
    const toast = this.renderRoot?.querySelector<
      HTMLElement & {
        create: (
          msg: string,
          opts?: { variant?: string; duration?: number },
        ) => void;
      }
    >("wa-toast");
    toast?.create?.(detail.message, {
      variant: detail.variant ?? "neutral",
      duration: 3000,
    });
  };

  private handleOpenSearch = (): void => {
    this.layoutUiController.openSearchDialog();
  };

  private renderHeader(): HTMLTemplateResult {
    return html`
      <header class="app-header">
        <div class="app-header__branding">
          <wa-icon name="wand-magic-sparkles-solid-full"></wa-icon>
          <span>FillCraft</span>
        </div>
        <div class="app-header__search">
          <button
            type="button"
            class="header-search-trigger"
            aria-label="全体検索"
            @click=${this.handleOpenSearch}
          >
            <span class="header-search-trigger__lead">
              <wa-icon name="magnifying-glass-solid-full"></wa-icon>
              <span class="header-search-trigger__placeholder">
                テンプレートを検索...
              </span>
            </span>
          </button>
        </div>
        <div class="app-header__actions">
          <theme-switcher></theme-switcher>
        </div>
      </header>
    `;
  }

  private renderWorkspacePanes(): HTMLTemplateResult {
    return html`
      <section class="pane-category" aria-label="カテゴリ・テンプレート一覧">
        <category-pane></category-pane>
      </section>
      <section class="pane-parameter" aria-label="パラメータ入力・属性設定">
        <parameter-pane></parameter-pane>
      </section>
      <section class="pane-template" aria-label="定型文出力・編集">
        <template-pane></template-pane>
      </section>
    `;
  }

  private renderSettingsView(): HTMLTemplateResult {
    return html`
      <section class="pane-settings" aria-label="設定画面">
        <div class="pane-placeholder">
          設定画面（タグ設定 / リストセット設定）
        </div>
      </section>
    `;
  }

  public override render(): HTMLTemplateResult {
    const { activeView } = this.layoutUiController.state;
    const resolvedTheme = this.themeController.resolvedTheme;
    const themeClass = resolvedTheme === "dark" ? "wa-dark" : "wa-light";

    return html`
      <div class="app-shell ${themeClass}" data-theme="${resolvedTheme}">
        ${this.renderHeader()}
        <main class="panes-container">
          <aside class="app-menu-pane">
            <app-menu data-theme="${resolvedTheme}"></app-menu>
          </aside>
          ${
            activeView === "settings"
              ? this.renderSettingsView()
              : this.renderWorkspacePanes()
          }
        </main>
        <div class="app-footer-bar">
          <app-footer data-theme="${resolvedTheme}"></app-footer>
        </div>
        <wa-toast id="app-toast"></wa-toast>
      </div>
    `;
  }
}
