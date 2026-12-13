import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, query } from "lit/decorators.js";
import type WaToast from "@awesome.me/webawesome/dist/components/toast/toast.js";
import { HubOfficeController } from "./controllers/huboffice.controller";
import type {
  HubOfficeToastPayload,
  HubOfficeToastRequest,
} from "./models/huboffice.model";
import { renderHomeView } from "./components/home-view";
import {
  ensureSettingsViewLoaded,
  renderSettingsView,
} from "./components/settings-view";
import shellStyles from "./huboffice-app.scss?inline";
import homeStyles from "./components/home-view.scss?inline";
import settingsStyles from "./components/settings-view.scss?inline";

const VIEW_LOADERS: Record<string, () => Promise<unknown>> = {
  "wareki-converter": () =>
    import("./tools/wareki-converter/wareki-converter-tool"),
  "qr-generator": () => import("./tools/qr-generator/qr-generator-tool"),
  "qr-reader": () => import("./tools/qr-reader/qr-reader-tool"),
  "table-converter": () =>
    import("./tools/table-converter/table-converter-tool"),
  "text-editor": () => import("./tools/text-editor/text-editor-tool"),
  settings: () => ensureSettingsViewLoaded(),
};

/**
 * HubOffice 独自タブアプリケーションルートコンポーネント
 */
@customElement("huboffice-app")
export class HubOfficeApp extends LitElement {
  static styles = [
    unsafeCSS(shellStyles),
    unsafeCSS(homeStyles),
    unsafeCSS(settingsStyles),
  ];

  readonly controller = new HubOfficeController(this, {
    onToast: (request) => {
      this.presentToast(request);
    },
  });
  @query("wa-toast")
  private toastElement?: WaToast;
  private readonly loadedViews = new Set<string>();
  private readonly loadingViews = new Map<string, Promise<void>>();

  private ensureViewAssets(viewId: string): void {
    if (this.loadedViews.has(viewId) || this.loadingViews.has(viewId)) {
      return;
    }
    const loader = VIEW_LOADERS[viewId];
    if (!loader) {
      return;
    }
    const promise = loader()
      .then(() => {
        this.loadedViews.add(viewId);
        this.requestUpdate();
      })
      .finally(() => {
        this.loadingViews.delete(viewId);
      });
    this.loadingViews.set(viewId, promise);
  }

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    this.ensureViewAssets(this.controller.activeView);
    if (this.controller.isSettingsOpen) {
      this.ensureViewAssets("settings");
    }
  }

  private renderTopBarLeft(): TemplateResult {
    const { activeView, activeTool } = this.controller;

    if (activeView === "home") {
      return html`
        <div class="huboffice-shell__title-group">
          <span class="huboffice-shell__leading" aria-hidden="true">
            <img
              class="huboffice-shell__app-icon"
              src="icons/icon-48.png"
              alt=""
              width="24"
              height="24"
            />
          </span>
          <span class="huboffice-shell__title">HubOffice</span>
        </div>
      `;
    }

    const heading = activeTool?.name ?? "ツール";

    return html`
      <div class="huboffice-shell__title-group">
        <span class="huboffice-shell__leading">
          <wa-button
            id="huboffice-home-btn"
            class="huboffice-shell__bar-btn"
            size="xs"
            variant="neutral"
            appearance="outlined"
            aria-label="ホームへ戻る"
            @click=${() => void this.controller.goHome()}
          >
            <wa-icon name="arrow-left-solid-full"></wa-icon>
          </wa-button>
        </span>
        <wa-tooltip for="huboffice-home-btn" trigger="hover"
          >ホームへ戻る</wa-tooltip
        >
        <span class="huboffice-shell__title">${heading}</span>
      </div>
    `;
  }

  private renderTopBarSearch(): TemplateResult | typeof nothing {
    if (this.controller.activeView !== "home") {
      return nothing;
    }

    return html`
      <div class="huboffice-shell__search">
        <wa-input
          size="s"
          placeholder="ツール名・説明で絞り込み..."
          .value=${this.controller.filterQuery}
          with-clear
          @input=${(e: Event) => {
            const target = e.target as HTMLInputElement;
            this.controller.setFilterQuery(target.value);
          }}
          @wa-clear=${() => this.controller.setFilterQuery("")}
        >
          <wa-icon slot="start" name="magnifying-glass-solid-full"></wa-icon>
        </wa-input>
      </div>
    `;
  }

  private renderTopBar(): TemplateResult {
    const isHome = this.controller.activeView === "home";
    const isSettings = this.controller.isSettingsOpen;
    const barClass = isHome
      ? "huboffice-shell__bar huboffice-shell__bar--with-search"
      : "huboffice-shell__bar";

    return html`
      <header class=${barClass}>
        ${this.renderTopBarLeft()} ${this.renderTopBarSearch()}
        <div class="huboffice-shell__bar-actions">
          <wa-button
            id="huboffice-settings-btn"
            class="huboffice-shell__bar-btn"
            size="xs"
            variant=${isSettings ? "brand" : "neutral"}
            appearance=${isSettings ? "filled" : "outlined"}
            aria-label="設定"
            aria-pressed=${String(isSettings)}
            @click=${() => this.controller.toggleSettings()}
          >
            <wa-icon name="gear-solid-full"></wa-icon>
          </wa-button>
          <wa-tooltip for="huboffice-settings-btn" trigger="hover"
            >設定</wa-tooltip
          >
        </div>
      </header>
    `;
  }

  private renderActiveTool(toolId: string): TemplateResult {
    if (toolId === "wareki-converter") {
      return html`<wareki-converter-tool
        .externalRequest=${this.controller.getToolExternalRequest(
          "wareki-converter",
        )}
      ></wareki-converter-tool>`;
    }
    if (toolId === "qr-generator") {
      return html`<qr-generator-tool
        .externalRequest=${this.controller.getToolExternalRequest(
          "qr-generator",
        )}
      ></qr-generator-tool>`;
    }
    if (toolId === "qr-reader") {
      return html`<qr-reader-tool
        .maxLogCount=${this.controller.qrLogMaxCount}
      ></qr-reader-tool>`;
    }
    if (toolId === "table-converter") {
      return html`<table-converter-tool
        .externalRequest=${this.controller.getToolExternalRequest(
          "table-converter",
        )}
      ></table-converter-tool>`;
    }
    if (toolId === "text-editor") {
      return html`<text-editor-tool></text-editor-tool>`;
    }
    return html`<p class="huboffice-shell__empty">ツールが見つかりません。</p>`;
  }

  private renderSettingsDrawer(): TemplateResult | typeof nothing {
    if (!this.controller.isSettingsOpen) {
      return nothing;
    }

    return html`
      <wa-drawer
        class="huboffice-shell__settings-drawer"
        label="設定"
        placement="end"
        light-dismiss
        ?open=${this.controller.isSettingsOpen}
        @wa-after-hide=${(e: Event) => {
          if (e.target !== e.currentTarget) {
            return;
          }
          this.controller.closeSettings();
        }}
      >
        ${renderSettingsView({
          themeMode: this.controller.themeMode,
          qrLogMaxCount: this.controller.qrLogMaxCount,
          onChangeTheme: (mode) => void this.controller.setThemeMode(mode),
          onChangeQrLogMaxCount: (count) =>
            void this.controller.setQrLogMaxCount(count),
        })}
      </wa-drawer>
    `;
  }

  private renderHomeBody(): TemplateResult {
    return html`
      <main class="huboffice-shell__body">
        <div class="huboffice-shell__content">
          ${renderHomeView({
            tools: this.controller.visibleTools,
            pinnedToolIds: this.controller.pinnedToolIds,
            onOpenTool: (id) => void this.controller.openTool(id),
            onTogglePin: (id) => void this.controller.togglePin(id),
          })}
        </div>
      </main>
    `;
  }

  private renderBody(): TemplateResult {
    const { activeView } = this.controller;

    if (activeView === "home") {
      return this.renderHomeBody();
    }

    const contentClass =
      activeView === "text-editor"
        ? "huboffice-shell__content huboffice-shell__content--fill"
        : "huboffice-shell__content";

    return html`
      <main
        class="huboffice-shell__body"
        @huboffice-copy-request=${(
          e: CustomEvent<{ label: string; value: string }>,
        ) => {
          void this.controller.copyText(e.detail.label, e.detail.value);
        }}
        @huboffice-toast=${(e: CustomEvent<HubOfficeToastPayload>) => {
          this.controller.showToast(e.detail.message, e.detail.variant);
        }}
      >
        <div class=${contentClass}>${this.renderActiveTool(activeView)}</div>
      </main>
    `;
  }

  private presentToast(request: HubOfficeToastRequest): void {
    const toast =
      this.toastElement ??
      this.renderRoot?.querySelector<WaToast>("wa-toast") ??
      undefined;
    if (toast && typeof toast.create === "function") {
      void toast.create(request.message, {
        variant: request.variant,
        duration: request.duration,
        size: "m",
        icon: request.icon,
      });
    }
  }

  override render(): TemplateResult {
    return html`
      ${this.renderTopBar()} ${this.renderBody()} ${this.renderSettingsDrawer()}
      <wa-toast placement="bottom-end"></wa-toast>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "huboffice-app": HubOfficeApp;
  }
}
