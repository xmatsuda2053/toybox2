import { html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import { GUIDE_TABS, GUIDE_TAB_LABELS } from "../../constants/guide.constants";
import type { GuideTab } from "../../types/view/ui.types";
import {
  SubscriberElement,
  WithLayoutUiController,
} from "../../utils/controller-consumers.mixin";
import {
  addChoiceGuidePreviewOption,
  appendGuideDatePreviewRow,
  createInitialGuidePreviewState,
  moveChoiceGuidePreviewOption,
  removeChoiceGuidePreviewOption,
  removeGuideDatePreviewRow,
  updateGuideDatePreviewRow,
  type ChoiceGuidePreviewState,
  type DateGuidePreviewState,
  type FiscalYearGuidePreviewState,
  type GuidePreviewState,
  type TextGuidePreviewState,
} from "../../utils/guide.utils";
import { buildCurrentDateInputValue } from "../../utils/template-render.utils";
import {
  renderGuideTabPanelContent,
  type GuidePreviewCallbacks,
} from "./guide-view.templates";
import styles from "./guide-view.scss?inline";

/**
 * パラメータ属性説明画面コンポーネント（機能概要・具体例・インタラクティブプレビュー）
 */
@customElement("guide-view")
export class GuideView extends WithLayoutUiController(SubscriberElement) {
  public static override styles = unsafeCSS(styles);

  @state()
  private previewState: GuidePreviewState = createInitialGuidePreviewState();

  private readonly previewCallbacks: GuidePreviewCallbacks = {
    onUpdateText: (patch) => this.updateTextPreview(patch),
    onResetText: () => {
      this.previewState = {
        ...this.previewState,
        text: createInitialGuidePreviewState().text,
      };
    },
    onUpdateChoice: (patch) => this.updateChoicePreview(patch),
    onAddChoiceOption: (label) =>
      this.updateChoicePreviewState(
        addChoiceGuidePreviewOption(this.previewState.choice, label),
      ),
    onRemoveChoiceOption: (index) =>
      this.updateChoicePreviewState(
        removeChoiceGuidePreviewOption(this.previewState.choice, index),
      ),
    onMoveChoiceOption: (index, direction) =>
      this.updateChoicePreviewState(
        moveChoiceGuidePreviewOption(
          this.previewState.choice,
          index,
          direction,
        ),
      ),
    onChangeChoiceDefault: (defaultValue) =>
      this.updateChoicePreview({
        defaultValue,
        selectedValue: defaultValue,
      }),
    onResetChoice: () => {
      this.previewState = {
        ...this.previewState,
        choice: createInitialGuidePreviewState().choice,
      };
    },
    onUpdateDate: (kind, patch) => this.updateDatePreview(kind, patch),
    onAddDateRow: (kind) =>
      this.updateDatePreview(kind, {
        rawValue: appendGuideDatePreviewRow(this.previewState[kind]),
      }),
    onRemoveDateRow: (kind, index) =>
      this.updateDatePreview(kind, {
        rawValue: removeGuideDatePreviewRow(
          this.previewState[kind].rawValue,
          index,
        ),
      }),
    onChangeDateRow: (kind, index, value) =>
      this.updateDatePreview(kind, {
        rawValue: updateGuideDatePreviewRow(
          this.previewState[kind].rawValue,
          index,
          value,
        ),
      }),
    onResetDateRow: (kind, index = 0) =>
      this.updateDatePreview(kind, {
        rawValue: updateGuideDatePreviewRow(
          this.previewState[kind].rawValue,
          index,
          buildCurrentDateInputValue(kind),
        ),
      }),
    onResetDateAll: (kind) =>
      this.updateDatePreview(kind, createInitialGuidePreviewState()[kind]),
    onUpdateFiscalYear: (patch) => this.updateFiscalYearPreview(patch),
    onResetFiscalYear: () => {
      this.previewState = {
        ...this.previewState,
        fiscalYear: createInitialGuidePreviewState().fiscalYear,
      };
    },
  };

  public updateTextPreview(patch: Partial<TextGuidePreviewState>): void {
    this.previewState = {
      ...this.previewState,
      text: { ...this.previewState.text, ...patch },
    };
  }

  public updateChoicePreview(patch: Partial<ChoiceGuidePreviewState>): void {
    this.updateChoicePreviewState({
      ...this.previewState.choice,
      ...patch,
    });
  }

  private updateChoicePreviewState(nextChoice: ChoiceGuidePreviewState): void {
    this.previewState = {
      ...this.previewState,
      choice: nextChoice,
    };
  }

  public updateDatePreview(
    kind: "date" | "datetime",
    patch: Partial<DateGuidePreviewState>,
  ): void {
    this.previewState = {
      ...this.previewState,
      [kind]: { ...this.previewState[kind], ...patch },
    };
  }

  public updateFiscalYearPreview(
    patch: Partial<FiscalYearGuidePreviewState>,
  ): void {
    this.previewState = {
      ...this.previewState,
      fiscalYear: { ...this.previewState.fiscalYear, ...patch },
    };
  }

  public handleBackToWorkspace = (): void => {
    this.layoutUiController?.openWorkspace();
  };

  private renderHeader(): HTMLTemplateResult {
    return html`
      <header class="guide-view__header">
        <span class="guide-view__title">パラメータ属性説明</span>
        <wa-button
          id="btn-guide-back"
          variant="neutral"
          size="s"
          appearance="plain"
          aria-label="ワークスペースへ戻る"
          @click=${this.handleBackToWorkspace}
        >
          <wa-icon
            class="guide-view__header-icon"
            name="xmark-solid-full"
          ></wa-icon>
        </wa-button>
        <wa-tooltip for="btn-guide-back" trigger="hover">
          ワークスペースへ戻る
        </wa-tooltip>
      </header>
    `;
  }

  private renderTabGroup(): HTMLTemplateResult {
    const activeTab = this.layoutUiController?.state.guideTab ?? "text";

    return html`
      <wa-tab-group
        class="guide-view__tabs"
        placement="start"
        .active=${activeTab}
        @wa-tab-show=${(e: CustomEvent<{ name: string }>) => {
          const name = e.detail?.name as GuideTab | undefined;
          if (name && GUIDE_TABS.includes(name)) {
            this.layoutUiController?.openGuide(name);
          }
        }}
      >
        ${GUIDE_TABS.map(
          (tab) =>
            html`<wa-tab slot="nav" panel="${tab}"
              >${GUIDE_TAB_LABELS[tab]}</wa-tab
            >`,
        )}
        ${GUIDE_TABS.map(
          (tab) => html`
            <wa-tab-panel
              class="guide-view__tab-panel"
              name="${tab}"
              ?active=${activeTab === tab}
            >
              ${renderGuideTabPanelContent(
                tab,
                this.previewState,
                this.previewCallbacks,
              )}
            </wa-tab-panel>
          `,
        )}
      </wa-tab-group>
    `;
  }

  public override render(): HTMLTemplateResult {
    return html`
      <div class="guide-view">
        ${this.renderHeader()}
        <div class="guide-view__body">${this.renderTabGroup()}</div>
      </div>
    `;
  }
}
