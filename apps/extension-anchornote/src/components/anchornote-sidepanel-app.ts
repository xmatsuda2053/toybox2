import { LitElement, html, nothing, unsafeCSS, type TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import "@shared/components/extension-settings";
import { triggerFileDownload, type ExtensionThemeMode } from "@shared/utils";
import {
  ANCHORNOTE_MESSAGE_TYPES,
  type DisplayMode,
} from "../messaging/messages";
import type { GuideScenario } from "../models/guide.model";
import {
  SidePanelController,
  type ImportPreviewResult,
} from "../controllers/sidepanel.controller";
import type { ImportMergeStrategy } from "../utils/portability.utils";
import {
  renderGuidesTabTemplate,
  renderPortabilityTabTemplate,
  renderSettingsTabTemplate,
  toNewStepInput,
  type SidePanelTab,
  type StepDraftForm,
} from "./anchornote-sidepanel-app.templates";
import styles from "./anchornote-sidepanel-app.scss?inline";

const INITIAL_STEP_DRAFT: StepDraftForm = {
  title: "",
  selector: "",
  fallbacksText: "",
  memoMarkdown: "",
  tone: "info",
  highlightBorder: true,
  showArrowFromPrev: true,
};

/**
 * AnchorNote Side Panel アプリケーションルートコンポーネント
 *
 * @element anchornote-sidepanel-app
 */
@customElement("anchornote-sidepanel-app")
export class AnchorNoteSidePanelApp extends LitElement {
  static override styles = unsafeCSS(styles);

  readonly controller = new SidePanelController(undefined, this);

  @state() private activeTab: SidePanelTab = "guides";
  @state() private newScenarioTitle = "";
  @state() private newScenarioPattern = "";
  @state() private stepDraft: StepDraftForm = { ...INITIAL_STEP_DRAFT };
  @state() private importPreview: ImportPreviewResult | null = null;
  @state() private mergeStrategy: ImportMergeStrategy = "overwrite";

  private readonly messageListener = (message: unknown): void => {
    if (typeof message !== "object" || message === null) {
      return;
    }
    const msg = message as {
      type?: unknown;
      selector?: unknown;
      fallbacks?: unknown;
    };
    if (
      msg.type === ANCHORNOTE_MESSAGE_TYPES.PICKER_SELECTED &&
      typeof msg.selector === "string"
    ) {
      const fallbacks = Array.isArray(msg.fallbacks)
        ? msg.fallbacks.filter((f): f is string => typeof f === "string")
        : [];
      this.stepDraft = {
        ...this.stepDraft,
        selector: msg.selector,
        fallbacksText: fallbacks.join("\n"),
      };
      this.controller.receivePickedElement({
        selector: msg.selector,
        fallbacks,
      });
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const chromeRuntime = (
      globalThis as {
        chrome?: {
          runtime?: {
            onMessage?: { addListener: (cb: (msg: unknown) => void) => void };
          };
        };
      }
    ).chrome?.runtime;
    chromeRuntime?.onMessage?.addListener(this.messageListener);
  }

  private async handleCreateScenario(): Promise<void> {
    await this.controller.createScenario(
      this.newScenarioTitle,
      this.newScenarioPattern,
    );
    this.newScenarioTitle = "";
  }

  private async handleAddStep(scenarioId: string): Promise<void> {
    await this.controller.addStep(scenarioId, toNewStepInput(this.stepDraft));
    this.stepDraft = { ...INITIAL_STEP_DRAFT };
  }

  private async handleFileChange(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const text = await file.text();
    this.importPreview = await this.controller.previewImportJson(text);
    input.value = "";
  }

  private handleExport(onlySelected: boolean): void {
    const selectedId = this.controller.state.selectedScenarioId;
    const json = this.controller.exportScenariosJson(
      onlySelected && selectedId ? [selectedId] : undefined,
    );
    triggerFileDownload("anchornote-guides.json", json, "application/json");
  }

  private renderTabHeader(): TemplateResult {
    const tabs: ReadonlyArray<{ id: SidePanelTab; label: string }> = [
      { id: "guides", label: "ガイド編集" },
      { id: "portability", label: "入出力" },
      { id: "settings", label: "設定" },
    ];
    return html`
      <nav class="sp-shell__tabs" aria-label="メニュー">
        ${tabs.map(
          (tab) => html`
            <wa-button
              size="s"
              variant=${this.activeTab === tab.id ? "brand" : "neutral"}
              appearance=${this.activeTab === tab.id ? "filled" : "plain"}
              @click=${() => {
                this.activeTab = tab.id;
              }}
            >
              ${tab.label}
            </wa-button>
          `,
        )}
      </nav>
    `;
  }

  private renderPortabilityBody(): TemplateResult {
    const { state } = this.controller;
    return renderPortabilityTabTemplate({
      scenarioCount: state.scenarios.length,
      selectedScenarioId: state.selectedScenarioId,
      importPreview: this.importPreview,
      mergeStrategy: this.mergeStrategy,
      onExportAll: () => this.handleExport(false),
      onExportSelected: () => this.handleExport(true),
      onTriggerFileSelect: () => {
        this.shadowRoot
          ?.querySelector<HTMLInputElement>("#an-import-file")
          ?.click();
      },
      onStrategyChange: (strategy) => {
        this.mergeStrategy = strategy;
      },
      onCommitImport: () => {
        if (this.importPreview?.ok) {
          void this.controller
            .commitImport(this.importPreview.envelope, this.mergeStrategy)
            .then(() => {
              this.importPreview = null;
            });
        }
      },
      onGrantOrigin: (origin) => {
        void this.controller.enableUrlPermission(origin.replace(/\*$/, ""));
      },
    });
  }

  private renderSettingsBody(): TemplateResult {
    const { state } = this.controller;
    const appVersion =
      typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.1.0";
    return renderSettingsTabTemplate({
      settings: state.settings,
      themeMode: state.themeMode,
      appVersion,
      onThemeChange: (mode: ExtensionThemeMode) =>
        void this.controller.setThemeMode(mode),
      onToggleAutoShow: () =>
        void this.controller.updateSettings({
          ...state.settings,
          autoShowOnLoad: !state.settings.autoShowOnLoad,
        }),
      onChangeDefaultMode: (mode: DisplayMode) =>
        void this.controller.updateSettings({
          ...state.settings,
          defaultDisplayMode: mode,
        }),
    });
  }

  private renderGuidesBody(): TemplateResult {
    const { state } = this.controller;
    const selectedScenario =
      state.scenarios.find((s) => s.id === state.selectedScenarioId) ?? null;
    return renderGuidesTabTemplate({
      scenarios: state.scenarios,
      matchingIds: state.matchingScenarioIds,
      selectedScenario,
      sitePermitted: state.sitePermitted,
      activeUrl: state.activeTab?.url ?? "",
      newTitle: this.newScenarioTitle,
      newPattern: this.newScenarioPattern || state.activeTab?.url || "",
      draft: this.stepDraft,
      handlers: {
        onCreateScenario: () => void this.handleCreateScenario(),
        onNewTitleInput: (val) => {
          this.newScenarioTitle = val;
        },
        onNewPatternInput: (val) => {
          this.newScenarioPattern = val;
        },
        onSelectScenario: (id) => this.controller.selectScenario(id),
        onDeleteScenario: (id) => void this.controller.deleteScenario(id),
        onToggleEnabled: (sc: GuideScenario) =>
          void this.controller.updateScenario({ ...sc, enabled: !sc.enabled }),
        onStartPicker: () => void this.controller.startElementPicker(),
        onStepDraftChange: (patch) => {
          this.stepDraft = { ...this.stepDraft, ...patch };
        },
        onAddStep: (scenarioId) => void this.handleAddStep(scenarioId),
        onMoveStep: (scenarioId, stepId, dir) =>
          void this.controller.moveStepOrder(scenarioId, stepId, dir),
        onDeleteStep: (scenarioId, stepId) =>
          void this.controller.deleteStep(scenarioId, stepId),
        onEnableCurrentSite: () => {
          const url = state.activeTab?.url;
          if (url) {
            void this.controller.enableUrlPermission(url);
          }
        },
      },
    });
  }

  private renderBody(): TemplateResult {
    if (this.activeTab === "portability") {
      return this.renderPortabilityBody();
    }
    if (this.activeTab === "settings") {
      return this.renderSettingsBody();
    }
    return this.renderGuidesBody();
  }

  override render(): TemplateResult {
    return html`
      <header class="sp-shell__header">
        <span class="sp-shell__title">
          <wa-icon name="location-dot-solid-full"></wa-icon>
          AnchorNote 管理パネル
        </span>
        <wa-button
          id="sp-refresh-btn"
          size="s"
          variant="neutral"
          appearance="plain"
          aria-label="最新状態を取得"
          @click=${() => void this.controller.initialize()}
        >
          <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="sp-refresh-btn" trigger="hover">
          現在のタブ情報とシナリオを再読込します
        </wa-tooltip>
      </header>
      ${this.renderTabHeader()}
      <main class="sp-shell__body">${this.renderBody()}</main>
      <input
        id="an-import-file"
        class="sp-shell__file-input"
        type="file"
        accept="application/json,.json"
        @change=${(e: Event) => void this.handleFileChange(e)}
      />
      ${
        this.controller.state.toastMessage
          ? html`
              <div class="sp-shell__toast" role="status">
                ${this.controller.state.toastMessage}
              </div>
            `
          : nothing
      }
    `;
  }
}
