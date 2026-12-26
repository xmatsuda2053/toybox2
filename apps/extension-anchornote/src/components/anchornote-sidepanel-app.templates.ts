import { html, nothing, type TemplateResult } from "lit";
import type { ExtensionThemeMode } from "@shared/utils";
import type {
  AnchorNoteSettings,
  GuideScenario,
  GuideStep,
  StepTone,
} from "../models/guide.model";
import type { DisplayMode } from "../messaging/messages";
import type {
  ImportPreviewResult,
  NewStepInput,
} from "../controllers/sidepanel.controller";
import type { ImportMergeStrategy } from "../utils/portability.utils";

export type SidePanelTab = "guides" | "portability" | "settings";

export interface StepDraftForm {
  readonly title: string;
  readonly selector: string;
  readonly fallbacksText: string;
  readonly memoMarkdown: string;
  readonly tone: StepTone;
  readonly highlightBorder: boolean;
  readonly showArrowFromPrev: boolean;
}

export interface GuidesTabHandlers {
  readonly onCreateScenario: () => void;
  readonly onNewTitleInput: (val: string) => void;
  readonly onNewPatternInput: (val: string) => void;
  readonly onSelectScenario: (id: string) => void;
  readonly onDeleteScenario: (id: string) => void;
  readonly onToggleEnabled: (scenario: GuideScenario) => void;
  readonly onStartPicker: () => void;
  readonly onStepDraftChange: (patch: Partial<StepDraftForm>) => void;
  readonly onAddStep: (scenarioId: string) => void;
  readonly onMoveStep: (
    scenarioId: string,
    stepId: string,
    dir: "up" | "down",
  ) => void;
  readonly onDeleteStep: (scenarioId: string, stepId: string) => void;
  readonly onEnableCurrentSite: () => void;
}

function renderStepCard(
  scenarioId: string,
  step: GuideStep,
  index: number,
  total: number,
  handlers: GuidesTabHandlers,
): TemplateResult {
  return html`
    <div class="sp-shell__step-item">
      <div class="sp-shell__row">
        <strong>${step.order}. ${step.title}</strong>
        <div class="sp-shell__actions">
          <wa-button
            size="s"
            variant="neutral"
            appearance="plain"
            ?disabled=${index === 0}
            aria-label="上へ移動"
            @click=${() => handlers.onMoveStep(scenarioId, step.id, "up")}
          >
            <wa-icon name="angle-up-solid-full"></wa-icon>
          </wa-button>
          <wa-button
            size="s"
            variant="neutral"
            appearance="plain"
            ?disabled=${index >= total - 1}
            aria-label="下へ移動"
            @click=${() => handlers.onMoveStep(scenarioId, step.id, "down")}
          >
            <wa-icon name="angle-down-solid-full"></wa-icon>
          </wa-button>
          <wa-button
            size="s"
            variant="danger"
            appearance="plain"
            aria-label="手順削除"
            @click=${() => handlers.onDeleteStep(scenarioId, step.id)}
          >
            <wa-icon name="trash-solid-full"></wa-icon>
          </wa-button>
        </div>
      </div>
      <span class="sp-shell__code">${step.anchor.primary}</span>
    </div>
  `;
}

function renderStepDraftInputs(
  draft: StepDraftForm,
  handlers: GuidesTabHandlers,
): TemplateResult {
  return html`
    <wa-input
      size="s"
      label="ステップ名"
      .value=${draft.title}
      @input=${(e: Event) =>
        handlers.onStepDraftChange({
          title: (e.target as HTMLInputElement).value,
        })}
    ></wa-input>
    <wa-input
      size="s"
      label="アンカー (ID / CSS セレクタ)"
      .value=${draft.selector}
      @input=${(e: Event) =>
        handlers.onStepDraftChange({
          selector: (e.target as HTMLInputElement).value,
        })}
    ></wa-input>
    <wa-textarea
      size="s"
      rows="3"
      label="操作メモ（簡易 Markdown 可）"
      .value=${draft.memoMarkdown}
      @input=${(e: Event) =>
        handlers.onStepDraftChange({
          memoMarkdown: (e.target as HTMLTextAreaElement).value,
        })}
    ></wa-textarea>
  `;
}

function renderStepDraftForm(
  scenarioId: string,
  draft: StepDraftForm,
  handlers: GuidesTabHandlers,
): TemplateResult {
  return html`
    <div class="sp-shell__card">
      <div class="sp-shell__row">
        <strong>ステップを追加</strong>
        <wa-button
          id="sp-pick-element-btn"
          size="s"
          variant="brand"
          appearance="outlined"
          @click=${handlers.onStartPicker}
        >
          <wa-icon slot="start" name="wand-magic-sparkles-solid-full"></wa-icon>
          画面から選択
        </wa-button>
        <wa-tooltip for="sp-pick-element-btn" trigger="hover">
          Web画面の要素をクリックしてアンカーを取得します
        </wa-tooltip>
      </div>
      ${renderStepDraftInputs(draft, handlers)}
      <div class="sp-shell__row">
        <select
          class="sp-shell__select"
          aria-label="強調トーン"
          .value=${draft.tone}
          @change=${(e: Event) =>
            handlers.onStepDraftChange({
              tone: (e.target as HTMLSelectElement).value as StepTone,
            })}
        >
          <option value="info">通常 (Info)</option>
          <option value="warning">注意 (Warning)</option>
          <option value="required">必須 (Required)</option>
        </select>
        <wa-button
          size="s"
          variant="brand"
          @click=${() => handlers.onAddStep(scenarioId)}
        >
          <wa-icon slot="start" name="plus-solid-full"></wa-icon>
          手順を追加
        </wa-button>
      </div>
    </div>
  `;
}

export function toNewStepInput(draft: StepDraftForm): NewStepInput {
  const fallbacks = draft.fallbacksText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return {
    title: draft.title,
    memoMarkdown: draft.memoMarkdown,
    anchor: {
      primary: draft.selector.trim() || "body",
      fallbacks,
    },
    tone: draft.tone,
    highlightBorder: draft.highlightBorder,
    showArrowFromPrev: draft.showArrowFromPrev,
  };
}

function renderPermissionNoticeCard(
  sitePermitted: boolean,
  activeUrl: string,
  onEnableCurrentSite: () => void,
): TemplateResult | typeof nothing {
  if (sitePermitted || !activeUrl.startsWith("http")) {
    return nothing;
  }
  return html`
    <div class="sp-shell__card">
      <p class="sp-shell__muted">
        現在のサイトは未許可です。ガイド表示・要素選択を有効化してください。
      </p>
      <wa-button size="s" variant="brand" @click=${onEnableCurrentSite}>
        このサイトを許可する
      </wa-button>
    </div>
  `;
}

function renderCreateScenarioCard(
  newTitle: string,
  newPattern: string,
  handlers: GuidesTabHandlers,
): TemplateResult {
  return html`
    <div class="sp-shell__card">
      <strong>新規ガイド（シナリオ）作成</strong>
      <wa-input
        size="s"
        label="タイトル"
        placeholder="例: 経費申請の手順"
        .value=${newTitle}
        @input=${(e: Event) =>
          handlers.onNewTitleInput((e.target as HTMLInputElement).value)}
      ></wa-input>
      <wa-input
        size="s"
        label="対象 URL パターン（前方一致）"
        .value=${newPattern}
        @input=${(e: Event) =>
          handlers.onNewPatternInput((e.target as HTMLInputElement).value)}
      ></wa-input>
      <wa-button size="s" variant="brand" @click=${handlers.onCreateScenario}>
        <wa-icon slot="start" name="plus-solid-full"></wa-icon>
        シナリオを作成
      </wa-button>
    </div>
  `;
}

function renderScenarioListCard(
  scenarios: readonly GuideScenario[],
  matchingIds: readonly string[],
  selectedScenarioId: string | null,
  onSelectScenario: (id: string) => void,
): TemplateResult {
  return html`
    <div class="sp-shell__card">
      <strong>登録済みシナリオ（${scenarios.length}件）</strong>
      <div class="sp-shell__actions">
        ${scenarios.map(
          (sc) => html`
            <wa-button
              size="s"
              variant=${selectedScenarioId === sc.id ? "brand" : "neutral"}
              appearance=${selectedScenarioId === sc.id ? "filled" : "outlined"}
              @click=${() => onSelectScenario(sc.id)}
            >
              ${matchingIds.includes(sc.id) ? "● " : ""}${sc.title}
            </wa-button>
          `,
        )}
      </div>
    </div>
  `;
}

function renderSelectedScenarioSection(
  selectedScenario: GuideScenario | null,
  draft: StepDraftForm,
  handlers: GuidesTabHandlers,
): TemplateResult | typeof nothing {
  if (!selectedScenario) {
    return nothing;
  }
  return html`
    <div class="sp-shell__card">
      <div class="sp-shell__row">
        <strong>${selectedScenario.title}</strong>
        <div class="sp-shell__actions">
          <wa-button
            size="s"
            variant="neutral"
            @click=${() => handlers.onToggleEnabled(selectedScenario)}
          >
            ${selectedScenario.enabled ? "有効" : "無効"}
          </wa-button>
          <wa-button
            size="s"
            variant="danger"
            appearance="plain"
            aria-label="シナリオ削除"
            @click=${() => handlers.onDeleteScenario(selectedScenario.id)}
          >
            <wa-icon name="trash-solid-full"></wa-icon>
          </wa-button>
        </div>
      </div>
      <p class="sp-shell__code">${selectedScenario.urlRule.pattern}</p>
      ${selectedScenario.steps.map((step, index) =>
        renderStepCard(
          selectedScenario.id,
          step,
          index,
          selectedScenario.steps.length,
          handlers,
        ),
      )}
    </div>
    ${renderStepDraftForm(selectedScenario.id, draft, handlers)}
  `;
}

/**
 * ガイド・手順編集タブのテンプレートを描画する
 */
export function renderGuidesTabTemplate(params: {
  readonly scenarios: readonly GuideScenario[];
  readonly matchingIds: readonly string[];
  readonly selectedScenario: GuideScenario | null;
  readonly sitePermitted: boolean;
  readonly activeUrl: string;
  readonly newTitle: string;
  readonly newPattern: string;
  readonly draft: StepDraftForm;
  readonly handlers: GuidesTabHandlers;
}): TemplateResult {
  return html`
    ${renderPermissionNoticeCard(
      params.sitePermitted,
      params.activeUrl,
      params.handlers.onEnableCurrentSite,
    )}
    ${renderCreateScenarioCard(
      params.newTitle,
      params.newPattern,
      params.handlers,
    )}
    ${renderScenarioListCard(
      params.scenarios,
      params.matchingIds,
      params.selectedScenario?.id ?? null,
      params.handlers.onSelectScenario,
    )}
    ${renderSelectedScenarioSection(
      params.selectedScenario,
      params.draft,
      params.handlers,
    )}
  `;
}

function renderImportPreviewBlock(
  importPreview: ImportPreviewResult | null,
  onCommitImport: () => void,
  onGrantOrigin: (originPattern: string) => void,
): TemplateResult | typeof nothing {
  if (!importPreview) {
    return nothing;
  }
  if (!importPreview.ok) {
    return html`<p class="sp-shell__muted">${importPreview.error}</p>`;
  }
  return html`
    <p class="sp-shell__muted">
      検証OK: ${importPreview.envelope.scenarios.length}件のシナリオを検出
    </p>
    ${importPreview.unpermittedOrigins.map(
      (origin) => html`
        <div class="sp-shell__row">
          <span class="sp-shell__code">${origin}</span>
          <wa-button
            size="s"
            variant="neutral"
            @click=${() => onGrantOrigin(origin)}
          >
            許可する
          </wa-button>
        </div>
      `,
    )}
    <wa-button size="s" variant="brand" @click=${onCommitImport}>
      インポートを実行
    </wa-button>
  `;
}

function renderExportCard(
  scenarioCount: number,
  selectedScenarioId: string | null,
  onExportAll: () => void,
  onExportSelected: () => void,
): TemplateResult {
  return html`
    <div class="sp-shell__card">
      <strong>設定データのエクスポート</strong>
      <p class="sp-shell__muted">
        作成済みのシナリオ（${scenarioCount}件）を JSON として保存します。
      </p>
      <div class="sp-shell__actions">
        <wa-button size="s" variant="brand" @click=${onExportAll}>
          <wa-icon slot="start" name="download-solid-full"></wa-icon>
          全件エクスポート
        </wa-button>
        <wa-button
          size="s"
          variant="neutral"
          ?disabled=${!selectedScenarioId}
          @click=${onExportSelected}
        >
          選択中のみ出力
        </wa-button>
      </div>
    </div>
  `;
}

function renderImportCard(
  mergeStrategy: ImportMergeStrategy,
  importPreview: ImportPreviewResult | null,
  onTriggerFileSelect: () => void,
  onStrategyChange: (strategy: ImportMergeStrategy) => void,
  onCommitImport: () => void,
  onGrantOrigin: (originPattern: string) => void,
): TemplateResult {
  return html`
    <div class="sp-shell__card">
      <strong>設定データのインポート</strong>
      <div class="sp-shell__actions">
        <select
          class="sp-shell__select"
          aria-label="衝突時の処理"
          .value=${mergeStrategy}
          @change=${(e: Event) =>
            onStrategyChange(
              (e.target as HTMLSelectElement).value as ImportMergeStrategy,
            )}
        >
          <option value="overwrite">同IDは上書き</option>
          <option value="skip">同IDはスキップ</option>
          <option value="duplicate">別IDとして複製</option>
        </select>
        <wa-button size="s" variant="neutral" @click=${onTriggerFileSelect}>
          <wa-icon slot="start" name="upload-solid-full"></wa-icon>
          JSON を選択
        </wa-button>
      </div>
      ${renderImportPreviewBlock(importPreview, onCommitImport, onGrantOrigin)}
    </div>
  `;
}

/**
 * インポート・エクスポートタブのテンプレートを描画する
 */
export function renderPortabilityTabTemplate(params: {
  readonly scenarioCount: number;
  readonly selectedScenarioId: string | null;
  readonly importPreview: ImportPreviewResult | null;
  readonly mergeStrategy: ImportMergeStrategy;
  readonly onExportAll: () => void;
  readonly onExportSelected: () => void;
  readonly onTriggerFileSelect: () => void;
  readonly onStrategyChange: (strategy: ImportMergeStrategy) => void;
  readonly onCommitImport: () => void;
  readonly onGrantOrigin: (originPattern: string) => void;
}): TemplateResult {
  return html`
    ${renderExportCard(
      params.scenarioCount,
      params.selectedScenarioId,
      params.onExportAll,
      params.onExportSelected,
    )}
    ${renderImportCard(
      params.mergeStrategy,
      params.importPreview,
      params.onTriggerFileSelect,
      params.onStrategyChange,
      params.onCommitImport,
      params.onGrantOrigin,
    )}
  `;
}

function renderBehaviorSettingsCard(
  settings: AnchorNoteSettings,
  onToggleAutoShow: () => void,
  onChangeDefaultMode: (mode: DisplayMode) => void,
): TemplateResult {
  return html`
    <div slot="before-theme" class="sp-shell__card">
      <strong>動作設定</strong>
      <div class="sp-shell__row">
        <span class="sp-shell__muted">ページ読込時の自動表示</span>
        <wa-button
          size="s"
          variant=${settings.autoShowOnLoad ? "brand" : "neutral"}
          @click=${onToggleAutoShow}
        >
          ${settings.autoShowOnLoad ? "ON" : "OFF"}
        </wa-button>
      </div>
      <div class="sp-shell__row">
        <span class="sp-shell__muted">既定の表示モード</span>
        <select
          class="sp-shell__select"
          aria-label="既定の表示モード"
          .value=${settings.defaultDisplayMode}
          @change=${(e: Event) =>
            onChangeDefaultMode(
              (e.target as HTMLSelectElement).value as DisplayMode,
            )}
        >
          <option value="hover">Hover待機</option>
          <option value="overview">全体俯瞰(矢印)</option>
          <option value="step">ステップ進行</option>
        </select>
      </div>
    </div>
  `;
}

/**
 * 設定タブ（@shared/components/extension-settings 統合）を描画する
 */
export function renderSettingsTabTemplate(params: {
  readonly settings: AnchorNoteSettings;
  readonly themeMode: ExtensionThemeMode;
  readonly appVersion: string;
  readonly onThemeChange: (mode: ExtensionThemeMode) => void;
  readonly onToggleAutoShow: () => void;
  readonly onChangeDefaultMode: (mode: DisplayMode) => void;
}): TemplateResult {
  return html`
    <extension-settings-view
      app-name="AnchorNote"
      app-version=${params.appVersion}
      theme-mode=${params.themeMode}
      shortcut-key="Alt+Shift+A"
      shortcut-mode="full"
      @extension-theme-change=${(
        e: CustomEvent<{ mode: ExtensionThemeMode }>,
      ) => params.onThemeChange(e.detail.mode)}
    >
      ${renderBehaviorSettingsCard(
        params.settings,
        params.onToggleAutoShow,
        params.onChangeDefaultMode,
      )}
    </extension-settings-view>
  `;
}
