import type { ReactiveController, ReactiveControllerHost } from "lit";
import {
  applyThemeToRoot,
  createThemeStorage,
  type ExtensionThemeMode,
} from "@shared/utils";
import {
  ANCHORNOTE_MESSAGE_TYPES,
  type DisplayMode,
} from "../messaging/messages";
import type {
  AnchorNoteExportEnvelope,
  AnchorNoteSettings,
  AnchorSelector,
  GuideScenario,
  GuideStep,
  StepTone,
} from "../models/guide.model";
import {
  DEFAULT_ANCHORNOTE_SETTINGS,
  loadScenarios,
  loadSettings,
  saveScenarios,
  saveSettings,
} from "../storage/scenario-storage";
import {
  createExportEnvelope,
  mergeScenarios,
  parseAndValidateImportJson,
  type ImportMergeStrategy,
  type MergeScenariosResult,
} from "../utils/portability.utils";
import {
  consumePendingPickFromStorage,
  ensureContentScriptAndSend,
  getActiveTabInfo,
  hasSitePermission,
  requestSitePermission,
  type ActiveTabInfo,
  type PendingPickPayload,
} from "../utils/tab-bridge.utils";
import {
  extractOriginPattern,
  findMatchingScenarios,
} from "../utils/url-matcher.utils";

export const ANCHORNOTE_THEME_STORAGE_KEY = "anchornote_theme";
const themeStorage = createThemeStorage(ANCHORNOTE_THEME_STORAGE_KEY);

export interface NewStepInput {
  readonly title: string;
  readonly memoMarkdown: string;
  readonly anchor: AnchorSelector;
  readonly tone: StepTone;
  readonly highlightBorder: boolean;
  readonly showArrowFromPrev: boolean;
}

export type ImportPreviewResult =
  | {
      readonly ok: true;
      readonly envelope: AnchorNoteExportEnvelope;
      readonly unpermittedOrigins: readonly string[];
    }
  | { readonly ok: false; readonly error: string };

export interface SidePanelControllerDeps {
  readonly loadScenarios: () => Promise<GuideScenario[]>;
  readonly saveScenarios: (
    scenarios: readonly GuideScenario[],
  ) => Promise<void>;
  readonly loadSettings: () => Promise<AnchorNoteSettings>;
  readonly saveSettings: (settings: AnchorNoteSettings) => Promise<void>;
  readonly loadTheme: () => Promise<ExtensionThemeMode>;
  readonly saveTheme: (mode: ExtensionThemeMode) => Promise<void>;
  readonly getActiveTab: () => Promise<ActiveTabInfo | null>;
  readonly hasSitePermission: (url: string) => Promise<boolean>;
  readonly requestSitePermission: (url: string) => Promise<boolean>;
  readonly sendToTab: (tabId: number, message: unknown) => Promise<unknown>;
  readonly notifyTabRefresh: (tabId: number) => Promise<void>;
  readonly consumePendingPick: () => Promise<PendingPickPayload | null>;
}

export interface SidePanelUiState {
  readonly loading: boolean;
  readonly scenarios: readonly GuideScenario[];
  readonly matchingScenarioIds: readonly string[];
  readonly selectedScenarioId: string | null;
  readonly settings: AnchorNoteSettings;
  readonly themeMode: ExtensionThemeMode;
  readonly activeTab: ActiveTabInfo | null;
  readonly sitePermitted: boolean;
  readonly lastPicked: PendingPickPayload | null;
  readonly toastMessage: string | null;
}

export function createDefaultSidePanelDeps(): SidePanelControllerDeps {
  return {
    loadScenarios: () => loadScenarios(),
    saveScenarios: (items) => saveScenarios(items),
    loadSettings: () => loadSettings(),
    saveSettings: (next) => saveSettings(next),
    loadTheme: () => themeStorage.loadTheme(),
    saveTheme: (mode) => themeStorage.saveTheme(mode),
    getActiveTab: () => getActiveTabInfo(),
    hasSitePermission: (url) => hasSitePermission(url),
    requestSitePermission: (url) => requestSitePermission(url),
    sendToTab: (tabId, message) => ensureContentScriptAndSend(tabId, message),
    notifyTabRefresh: async (tabId) => {
      await ensureContentScriptAndSend(tabId, {
        type: ANCHORNOTE_MESSAGE_TYPES.REFRESH_GUIDES,
      });
    },
    consumePendingPick: () => consumePendingPickFromStorage(),
  };
}

function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

function reindexSteps(steps: readonly GuideStep[]): GuideStep[] {
  return steps.map((step, index) => ({ ...step, order: index + 1 }));
}

/**
 * Side Panel 全体のシナリオ編集・ステップ操作・入出力・設定を統括するコントローラ
 */
export class SidePanelController implements ReactiveController {
  public state: SidePanelUiState = {
    loading: true,
    scenarios: [],
    matchingScenarioIds: [],
    selectedScenarioId: null,
    settings: { ...DEFAULT_ANCHORNOTE_SETTINGS },
    themeMode: "system",
    activeTab: null,
    sitePermitted: false,
    lastPicked: null,
    toastMessage: null,
  };

  constructor(
    private readonly deps: SidePanelControllerDeps = createDefaultSidePanelDeps(),
    private readonly host?: ReactiveControllerHost,
  ) {
    this.host?.addController(this);
  }

  public hostConnected(): void {
    void this.initialize();
  }

  /**
   * 初期データ（シナリオ・設定・テーマ・現在タブ状態）を読み込む
   */
  public async initialize(): Promise<void> {
    this.updateState({ loading: true });
    const [scenarios, settings, themeMode, activeTab, pendingPick] =
      await Promise.all([
        this.deps.loadScenarios(),
        this.deps.loadSettings(),
        this.deps.loadTheme(),
        this.deps.getActiveTab(),
        this.deps.consumePendingPick(),
      ]);

    applyThemeToRoot(themeMode);
    const sitePermitted = activeTab?.url
      ? await this.deps.hasSitePermission(activeTab.url)
      : false;

    const matching = activeTab?.url
      ? findMatchingScenarios(activeTab.url, scenarios, true)
      : [];
    const selectedScenarioId =
      this.state.selectedScenarioId &&
      scenarios.some((s) => s.id === this.state.selectedScenarioId)
        ? this.state.selectedScenarioId
        : (matching[0]?.id ?? scenarios[0]?.id ?? null);

    this.updateState({
      loading: false,
      scenarios,
      matchingScenarioIds: matching.map((s) => s.id),
      selectedScenarioId,
      settings,
      themeMode,
      activeTab,
      sitePermitted,
      lastPicked: pendingPick ?? this.state.lastPicked,
    });
  }

  /**
   * 現在アクティブタブを基準とした新規シナリオを作成する
   */
  public async createScenario(
    title: string,
    urlPattern?: string,
    defaultDisplayMode: DisplayMode = "hover",
  ): Promise<GuideScenario> {
    const now = new Date().toISOString();
    const pattern =
      urlPattern?.trim() || this.state.activeTab?.url || "https://example.com/";
    const created: GuideScenario = {
      id: generateId("sc"),
      title: title.trim() || "無題のガイド",
      description: "",
      enabled: true,
      urlRule: { type: "prefix", pattern, ignoreQuery: true, ignoreHash: true },
      defaultDisplayMode,
      autoShowOnLoad: true,
      steps: [],
      createdAt: now,
      updatedAt: now,
    };

    const next = [...this.state.scenarios, created];
    await this.commitScenarios(next, created.id);
    return created;
  }

  /**
   * シナリオのメタ情報を更新する
   */
  public async updateScenario(updated: GuideScenario): Promise<void> {
    const next = this.state.scenarios.map((s) =>
      s.id === updated.id
        ? { ...updated, updatedAt: new Date().toISOString() }
        : s,
    );
    await this.commitScenarios(next, updated.id);
  }

  /**
   * シナリオを削除する
   */
  public async deleteScenario(scenarioId: string): Promise<void> {
    const next = this.state.scenarios.filter((s) => s.id !== scenarioId);
    const nextSelected =
      this.state.selectedScenarioId === scenarioId
        ? (next[0]?.id ?? null)
        : this.state.selectedScenarioId;
    await this.commitScenarios(next, nextSelected);
  }

  /**
   * シナリオを選択する
   */
  public selectScenario(scenarioId: string | null): void {
    this.updateState({ selectedScenarioId: scenarioId });
  }

  /**
   * シナリオに新規ステップを追加する
   */
  public async addStep(scenarioId: string, input: NewStepInput): Promise<void> {
    const target = this.state.scenarios.find((s) => s.id === scenarioId);
    if (!target) {
      return;
    }
    const newStep: GuideStep = {
      id: generateId("st"),
      order: target.steps.length + 1,
      title: input.title.trim() || "新規ステップ",
      memoMarkdown: input.memoMarkdown,
      anchor: input.anchor,
      tone: input.tone,
      highlightBorder: input.highlightBorder,
      showArrowFromPrev: input.showArrowFromPrev,
      attachments: [],
    };
    await this.updateScenario({
      ...target,
      steps: [...target.steps, newStep],
    });
  }

  /**
   * 既存ステップ内容を更新する
   */
  public async updateStep(
    scenarioId: string,
    updatedStep: GuideStep,
  ): Promise<void> {
    const target = this.state.scenarios.find((s) => s.id === scenarioId);
    if (!target) {
      return;
    }
    await this.updateScenario({
      ...target,
      steps: target.steps.map((s) =>
        s.id === updatedStep.id ? updatedStep : s,
      ),
    });
  }

  /**
   * ステップを削除して操作順を 1..N で再採番する
   */
  public async deleteStep(scenarioId: string, stepId: string): Promise<void> {
    const target = this.state.scenarios.find((s) => s.id === scenarioId);
    if (!target) {
      return;
    }
    const remaining = reindexSteps(target.steps.filter((s) => s.id !== stepId));
    await this.updateScenario({ ...target, steps: remaining });
  }

  /**
   * ステップの操作順を上下に移動して再採番する
   */
  public async moveStepOrder(
    scenarioId: string,
    stepId: string,
    direction: "up" | "down",
  ): Promise<void> {
    const target = this.state.scenarios.find((s) => s.id === scenarioId);
    if (!target) {
      return;
    }
    const idx = target.steps.findIndex((s) => s.id === stepId);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= target.steps.length) {
      return;
    }
    const reordered = [...target.steps];
    const current = reordered[idx]!;
    reordered[idx] = reordered[swapIdx]!;
    reordered[swapIdx] = current;
    await this.updateScenario({
      ...target,
      steps: reindexSteps(reordered),
    });
  }

  /**
   * Element Picker を対象タブ上で起動する
   */
  public async startElementPicker(): Promise<void> {
    const tabId = this.state.activeTab?.tabId;
    if (typeof tabId !== "number") {
      return;
    }
    await this.deps.sendToTab(tabId, {
      type: ANCHORNOTE_MESSAGE_TYPES.START_PICKER,
    });
    this.showToast("Web 画面上で登録したい要素をクリックしてください。");
  }

  /**
   * Picker で選択されたセレクタを一時状態へ保持する
   */
  public receivePickedElement(payload: PendingPickPayload): void {
    this.updateState({
      lastPicked: payload,
      toastMessage: `要素を取得しました: ${payload.selector}`,
    });
  }

  /**
   * シナリオを JSON 文字列としてエクスポートする
   */
  public exportScenariosJson(scenarioIds?: readonly string[]): string {
    const envelope = createExportEnvelope(this.state.scenarios, {
      scenarioIds,
    });
    return JSON.stringify(envelope, null, 2);
  }

  /**
   * インポート予定 JSON を検証し、未許可オリジンを検出する
   */
  public async previewImportJson(
    rawJson: string,
  ): Promise<ImportPreviewResult> {
    const parsed = parseAndValidateImportJson(rawJson);
    if (!parsed.ok) {
      return parsed;
    }

    const originSet = new Set<string>();
    for (const scenario of parsed.envelope.scenarios) {
      const origin = extractOriginPattern(scenario.urlRule.pattern);
      if (origin) {
        originSet.add(origin);
      }
    }

    const unpermittedOrigins: string[] = [];
    for (const origin of originSet) {
      const sampleUrl = origin.replace(/\*$/, "");
      if (!(await this.deps.hasSitePermission(sampleUrl))) {
        unpermittedOrigins.push(origin);
      }
    }

    return { ok: true, envelope: parsed.envelope, unpermittedOrigins };
  }

  /**
   * 検証済みインポートデータを指定戦略でマージ保存する
   */
  public async commitImport(
    envelope: AnchorNoteExportEnvelope,
    strategy: ImportMergeStrategy,
  ): Promise<MergeScenariosResult> {
    const result = mergeScenarios(
      this.state.scenarios,
      envelope.scenarios,
      strategy,
    );
    await this.commitScenarios(result.merged, this.state.selectedScenarioId);
    this.showToast(
      `インポート完了（追加 ${result.addedCount} / 更新 ${result.updatedCount} / スキップ ${result.skippedCount}）`,
    );
    return result;
  }

  /**
   * 対象サイトのホスト権限を要求する
   */
  public async enableUrlPermission(url: string): Promise<boolean> {
    const granted = await this.deps.requestSitePermission(url);
    if (granted && this.state.activeTab?.url === url) {
      this.updateState({ sitePermitted: true });
      await this.deps.notifyTabRefresh(this.state.activeTab.tabId);
    }
    return granted;
  }

  /**
   * アプリ設定を更新保存する
   */
  public async updateSettings(settings: AnchorNoteSettings): Promise<void> {
    await this.deps.saveSettings(settings);
    this.updateState({ settings });
    if (typeof this.state.activeTab?.tabId === "number") {
      await this.deps.notifyTabRefresh(this.state.activeTab.tabId);
    }
  }

  /**
   * カラーテーマを切り替える
   */
  public async setThemeMode(mode: ExtensionThemeMode): Promise<void> {
    applyThemeToRoot(mode);
    await this.deps.saveTheme(mode);
    this.updateState({ themeMode: mode });
  }

  /**
   * 通知トーストを表示する
   */
  public showToast(message: string | null): void {
    this.updateState({ toastMessage: message });
  }

  private async commitScenarios(
    next: readonly GuideScenario[],
    selectedId: string | null,
  ): Promise<void> {
    await this.deps.saveScenarios(next);
    const matching = this.state.activeTab?.url
      ? findMatchingScenarios(this.state.activeTab.url, next, true)
      : [];
    this.updateState({
      scenarios: [...next],
      matchingScenarioIds: matching.map((s) => s.id),
      selectedScenarioId: selectedId,
    });
    if (
      typeof this.state.activeTab?.tabId === "number" &&
      this.state.sitePermitted
    ) {
      await this.deps.notifyTabRefresh(this.state.activeTab.tabId);
    }
  }

  private updateState(patch: Partial<SidePanelUiState>): void {
    this.state = { ...this.state, ...patch };
    this.host?.requestUpdate();
  }
}
