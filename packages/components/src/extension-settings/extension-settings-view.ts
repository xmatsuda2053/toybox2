import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type HTMLTemplateResult,
} from "lit";
import { customElement, property } from "lit/decorators.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
import "@awesome.me/webawesome/dist/components/button-group/button-group.js";
import "@awesome.me/webawesome/dist/components/icon/icon.js";
import "@awesome.me/webawesome/dist/components/tooltip/tooltip.js";
import { dispatchCustomEvent, type ExtensionThemeMode } from "@shared/utils";
import styles from "./extension-settings-view.scss?inline";

export interface ExtensionThemeChangeEventDetail {
  readonly mode: ExtensionThemeMode;
}

export type ExtensionShortcutMode = "full" | "compact";

interface ThemeOption {
  readonly value: ExtensionThemeMode;
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    value: "light",
    id: "theme-btn-light",
    label: "ライト",
    icon: "sun-solid-full",
  },
  {
    value: "dark",
    id: "theme-btn-dark",
    label: "ダーク",
    icon: "moon-solid-full",
  },
  {
    value: "system",
    id: "theme-btn-system",
    label: "システム",
    icon: "display-solid-full",
  },
] as const;

/**
 * Chrome 拡張機能向け共通設定ビューコンポーネント
 *
 * テーマ切替（ライト/ダーク/システム）・キーボードショートカット案内・アプリバージョン表示を提供し、
 * 各拡張機能固有の設定セクションは `before-theme` およびデフォルトスロットで受け付けます。
 *
 * @element extension-settings-view
 * @fires extension-theme-change - カラーテーマ変更時に発火
 */
@customElement("extension-settings-view")
export class ExtensionSettingsView extends LitElement {
  static override styles = unsafeCSS(styles);

  @property({ type: String, attribute: "theme-mode" })
  public themeMode: ExtensionThemeMode = "system";

  @property({ type: String, attribute: "app-name" })
  public appName = "";

  @property({ type: String, attribute: "app-version" })
  public appVersion = "0.0.0";

  @property({ type: String, attribute: "shortcut-key" })
  public shortcutKey = "";

  @property({ type: String, attribute: "shortcut-mode" })
  public shortcutMode: ExtensionShortcutMode = "full";

  /**
   * テーマ変更イベント（extension-theme-change）を発火する
   */
  public selectTheme(mode: ExtensionThemeMode): void {
    dispatchCustomEvent<ExtensionThemeChangeEventDetail>(
      this,
      "extension-theme-change",
      { detail: { mode } },
    );
  }

  private renderThemeButton(option: ThemeOption): HTMLTemplateResult {
    const isActive = this.themeMode === option.value;
    return html`
      <wa-button
        id=${option.id}
        size="s"
        variant="neutral"
        appearance=${isActive ? "filled" : "plain"}
        aria-label=${option.label}
        aria-pressed=${isActive ? "true" : "false"}
        @click=${() => this.selectTheme(option.value)}
      >
        <wa-icon name=${option.icon}></wa-icon>
      </wa-button>
    `;
  }

  private renderThemeSection(): HTMLTemplateResult {
    return html`
      <section class="extension-settings__section">
        <div class="extension-settings__theme-row">
          <h2 class="extension-settings__heading">カラーテーマ</h2>
          <wa-button-group label="テーマ切り替え">
            ${THEME_OPTIONS.map((option) => this.renderThemeButton(option))}
          </wa-button-group>
        </div>
        ${THEME_OPTIONS.map(
          (option) => html`
            <wa-tooltip for=${option.id} trigger="hover">
              ${option.label}
            </wa-tooltip>
          `,
        )}
      </section>
    `;
  }

  private renderFullShortcutSection(): HTMLTemplateResult | typeof nothing {
    if (!this.shortcutKey) {
      return nothing;
    }
    return html`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">キーボードショートカット</h2>
        <p class="extension-settings__description">
          既定のショートカット
          <span class="extension-settings__shortcut-code"
            >${this.shortcutKey}</span
          >
          でどのタブからでも
          <span class="extension-settings__nowrap">${this.appName}</span>
          サイドパネルを開閉できます。
        </p>
        <p class="extension-settings__description">
          キー変更や未割り当て時の確認は、各ブラウザのショートカット設定画面から行えます。
        </p>
        <ul class="extension-settings__shortcut-list">
          <li>
            Chrome:
            <code class="extension-settings__shortcut-url"
              >chrome://extensions/shortcuts</code
            >
          </li>
          <li>
            Edge:
            <code class="extension-settings__shortcut-url"
              >edge://extensions/shortcuts</code
            >
          </li>
        </ul>
      </section>
    `;
  }

  private renderAppInfoSection(): HTMLTemplateResult {
    return html`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">アプリ情報</h2>
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `;
  }

  private renderCompactInfoSection(): HTMLTemplateResult {
    return html`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">ショートカット・アプリ情報</h2>
        ${
          this.shortcutKey
            ? html`
                <p class="extension-settings__description">
                  既定のショートカット
                  <code class="extension-settings__shortcut-code"
                    >${this.shortcutKey}</code
                  >
                  でサイドパネルを開閉できます（変更は
                  <code class="extension-settings__shortcut-url"
                    >chrome://extensions/shortcuts</code
                  >
                  ）。
                </p>
              `
            : nothing
        }
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `;
  }

  override render(): HTMLTemplateResult {
    return html`
      <div class="extension-settings">
        <slot name="before-theme"></slot>
        ${this.renderThemeSection()}
        <slot></slot>
        ${
          this.shortcutMode === "compact"
            ? this.renderCompactInfoSection()
            : html`
                ${this.renderFullShortcutSection()}
                ${this.renderAppInfoSection()}
              `
        }
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "extension-settings-view": ExtensionSettingsView;
  }
}
