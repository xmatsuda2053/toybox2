import { LitElement, html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { consume } from "@lit/context";
import { themeContext } from "../../contexts/index";
import { ControllerSubscriber } from "../../controllers/base-reactive.controller";
import type {
  ThemeController,
  ThemeMode,
} from "../../controllers/theme.controller";
import styles from "./theme-switcher.scss?inline";

interface ThemeOption {
  readonly value: ThemeMode;
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    value: "light",
    id: "btn-theme-light",
    label: "ライト",
    icon: "sun-solid-full",
  },
  {
    value: "dark",
    id: "btn-theme-dark",
    label: "ダーク",
    icon: "moon-solid-full",
  },
  {
    value: "system",
    id: "btn-theme-system",
    label: "システム",
    icon: "display-solid-full",
  },
] as const;

/**
 * ヘッダー右端に配置するテーマ切替ボタングループ（Light / Dark / System）
 */
@customElement("theme-switcher")
export class ThemeSwitcher extends LitElement {
  public static override styles = unsafeCSS(styles);

  private readonly subscriber = new ControllerSubscriber(this);
  private _themeController?: ThemeController;

  @consume({ context: themeContext, subscribe: true })
  @property({ attribute: false })
  public set themeController(controller: ThemeController | undefined) {
    this._themeController = this.subscriber.bind(
      "theme",
      this._themeController,
      controller,
    );
  }

  public get themeController(): ThemeController | undefined {
    return this._themeController;
  }

  public handleThemeChange = (theme: ThemeMode): void => {
    this.themeController?.setTheme(theme);
    this.requestUpdate();
  };

  private renderThemeOption(
    option: ThemeOption,
    currentTheme: ThemeMode,
  ): HTMLTemplateResult {
    const isPressed = currentTheme === option.value;
    const appearance = isPressed ? "filled" : "plain";
    const cls = isPressed
      ? "theme-switcher__button theme-switcher__button--active"
      : "theme-switcher__button";
    return html`
      <wa-button
        id="${option.id}"
        class="${cls}"
        variant="neutral"
        size="s"
        appearance="${appearance}"
        aria-label="${option.label}"
        aria-pressed="${isPressed ? "true" : "false"}"
        @click=${() => this.handleThemeChange(option.value)}
      >
        <wa-icon name="${option.icon}"></wa-icon>
      </wa-button>
    `;
  }

  private renderTooltips(): HTMLTemplateResult[] {
    return THEME_OPTIONS.map(
      (option) =>
        html`<wa-tooltip for="${option.id}" trigger="hover"
          >${option.label}</wa-tooltip
        >`,
    );
  }

  public override render(): HTMLTemplateResult {
    const currentTheme: ThemeMode = this.themeController?.theme ?? "system";
    return html`
      <wa-button-group class="theme-switcher__group" label="テーマ切り替え">
        ${THEME_OPTIONS.map((option) =>
          this.renderThemeOption(option, currentTheme),
        )}
      </wa-button-group>
      ${this.renderTooltips()}
    `;
  }
}
