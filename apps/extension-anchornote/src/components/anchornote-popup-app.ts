import { LitElement, html, unsafeCSS, type TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import type { DisplayMode } from "../messaging/messages";
import { PopupController } from "../controllers/popup.controller";
import styles from "./anchornote-popup-app.scss?inline";

const MODE_OPTIONS: ReadonlyArray<{
  readonly mode: DisplayMode;
  readonly label: string;
}> = [
  { mode: "hover", label: "Hover待機" },
  { mode: "overview", label: "全体俯瞰(矢印)" },
  { mode: "step", label: "ステップ進行" },
  { mode: "hidden", label: "非表示" },
];

/**
 * AnchorNote ツールバー Popup UI コンポーネント
 *
 * @element anchornote-popup-app
 */
@customElement("anchornote-popup-app")
export class AnchorNotePopupApp extends LitElement {
  static override styles = unsafeCSS(styles);

  readonly controller = new PopupController(undefined, this);

  private renderPermissionSection(): TemplateResult {
    const { activeTab } = this.controller.state;
    return html`
      <div class="popup-shell__card">
        <p class="popup-shell__muted">
          このサイト（${activeTab?.url ?? ""}）での表示・操作補助はまだ有効化されていません。
        </p>
        <wa-button
          variant="brand"
          size="s"
          @click=${() => void this.controller.enableCurrentSite()}
        >
          <wa-icon slot="start" name="circle-check-solid-full"></wa-icon>
          このサイトで有効化
        </wa-button>
      </div>
    `;
  }

  private renderModeButtons(currentMode: DisplayMode): TemplateResult {
    return html`
      <div class="popup-shell__modes">
        ${MODE_OPTIONS.map(
          (item) => html`
            <wa-button
              size="s"
              variant=${currentMode === item.mode ? "brand" : "neutral"}
              appearance=${currentMode === item.mode ? "filled" : "outlined"}
              @click=${() => void this.controller.setDisplayMode(item.mode)}
            >
              ${item.label}
            </wa-button>
          `,
        )}
      </div>
    `;
  }

  private renderScenarioSelector(): TemplateResult {
    const status = this.controller.state.status;
    if (!status || status.matchingScenarios.length === 0) {
      return html`
        <p class="popup-shell__muted">
          このページに一致する有効なガイドはまだありません。
        </p>
      `;
    }

    return html`
      <div class="popup-shell__scenarios">
        ${status.matchingScenarios.map(
          (sc) => html`
            <wa-button
              size="s"
              variant=${sc.id === status.activeScenarioId ? "brand" : "neutral"}
              appearance=${sc.id === status.activeScenarioId ? "filled" : "plain"}
              @click=${() => void this.controller.selectScenario(sc.id)}
            >
              ${sc.title}（${sc.stepCount}手順）
            </wa-button>
          `,
        )}
      </div>
    `;
  }

  private renderActiveContent(): TemplateResult {
    const { loading, supportedUrl, sitePermitted, status } =
      this.controller.state;
    if (loading) {
      return html`<wa-spinner></wa-spinner>`;
    }
    if (!supportedUrl) {
      return html`
        <div class="popup-shell__card">
          <p class="popup-shell__muted">
            このページ（ブラウザ内部ページ等）にはガイドを表示できません。
          </p>
        </div>
      `;
    }
    if (!sitePermitted) {
      return this.renderPermissionSection();
    }

    const mode = status?.displayMode ?? "hidden";
    const matched = status?.matchedStepCount ?? 0;
    const total = status?.totalStepCount ?? 0;
    return html`
      <div class="popup-shell__card">
        <p class="popup-shell__muted">検出要素: ${matched} / ${total}</p>
        ${this.renderModeButtons(mode)} ${this.renderScenarioSelector()}
      </div>
    `;
  }

  override render(): TemplateResult {
    const status = this.controller.state.status;
    return html`
      <div class="popup-shell">
        <header class="popup-shell__header">
          <span class="popup-shell__title">
            <wa-icon name="location-dot-solid-full"></wa-icon>
            AnchorNote
          </span>
          <wa-tag size="s" variant="neutral">
            ${status?.displayMode ?? "待機"}
          </wa-tag>
        </header>
        ${this.renderActiveContent()}
        <footer class="popup-shell__footer">
          <wa-button
            id="popup-open-sidepanel-btn"
            variant="neutral"
            size="s"
            @click=${() => void this.controller.openSidePanel()}
          >
            <wa-icon slot="start" name="pen-to-square-solid-full"></wa-icon>
            編集パネルを開く
          </wa-button>
          <wa-tooltip for="popup-open-sidepanel-btn" trigger="hover">
            サイドパネルでシナリオ・手順を編集します
          </wa-tooltip>
        </footer>
      </div>
    `;
  }
}
