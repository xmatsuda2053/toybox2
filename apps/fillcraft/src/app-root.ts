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
    void this.fillCraftController.loadAll();
  }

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
    const modeLabel =
      this.layoutUiController.state.templateMode === "create"
        ? "作成モード"
        : "編集モード";
    return html`
      <section class="pane-category" aria-label="カテゴリ・テンプレート一覧">
        <div class="pane-placeholder">カテゴリ・一覧ペイン（構築予定）</div>
      </section>
      <section class="pane-parameter" aria-label="パラメータ入力・属性設定">
        <div class="pane-placeholder">パラメータペイン（${modeLabel}）</div>
      </section>
      <section class="pane-template" aria-label="定型文出力・編集">
        <div class="pane-placeholder">定型文ペイン（${modeLabel}）</div>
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
      </div>
    `;
  }
}
