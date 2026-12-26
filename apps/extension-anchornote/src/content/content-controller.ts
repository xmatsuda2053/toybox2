import {
  ANCHORNOTE_MESSAGE_TYPES,
  type AnchorNoteMessage,
  type DisplayMode,
} from "../messaging/messages";
import type { AnchorNoteSettings, GuideScenario } from "../models/guide.model";
import {
  findMatchingScenarios,
  isOriginBlocked,
} from "../utils/url-matcher.utils";
import {
  stepNextIndex,
  stepPrevIndex,
  toggleDisplayMode,
} from "./overlay-state";

export interface ScenarioStepMatchSummary {
  readonly matchedCount: number;
  readonly totalCount: number;
}

export interface ContentGuideControllerDeps {
  readonly loadScenarios: () => Promise<GuideScenario[]>;
  readonly loadSettings: () => Promise<AnchorNoteSettings>;
  readonly resolveStepCount: (
    scenario: GuideScenario,
  ) => ScenarioStepMatchSummary;
}

export interface TabGuideStatusSnapshot {
  readonly url: string;
  readonly blocked: boolean;
  readonly displayMode: DisplayMode;
  readonly activeScenarioId: string | null;
  readonly matchedStepCount: number;
  readonly totalStepCount: number;
  readonly pickerActive: boolean;
  readonly activeStepIndex: number;
  readonly matchingScenarios: ReadonlyArray<{
    readonly id: string;
    readonly title: string;
    readonly defaultDisplayMode: DisplayMode;
    readonly stepCount: number;
  }>;
}

/**
 * Content Script 側のガイド表示状態・シナリオ選択・ピッカー状態を管理するコントローラ
 */
export class ContentGuideController {
  private currentUrl = "";
  private blocked = false;
  private matchingScenarios: GuideScenario[] = [];
  private activeScenarioId: string | null = null;
  private displayMode: DisplayMode = "hidden";
  private lastActiveMode: DisplayMode = "hover";
  private activeStepIndex = 0;
  private pickerActive = false;

  constructor(private readonly deps: ContentGuideControllerDeps) {}

  /**
   * 指定 URL に基づいて設定と一致シナリオを再読込し、表示状態を初期化する
   */
  public async refreshForUrl(url: string): Promise<void> {
    this.currentUrl = url;
    const [scenarios, settings] = await Promise.all([
      this.deps.loadScenarios(),
      this.deps.loadSettings(),
    ]);

    this.blocked = isOriginBlocked(url, settings.blockedOrigins);
    if (this.blocked) {
      this.matchingScenarios = [];
      this.activeScenarioId = null;
      this.displayMode = "hidden";
      return;
    }

    this.matchingScenarios = findMatchingScenarios(url, scenarios);
    const active = this.resolveActiveScenario();
    this.activeScenarioId = active ? active.id : null;
    this.activeStepIndex = 0;

    if (!active) {
      this.displayMode = "hidden";
      return;
    }

    const preferredMode =
      active.defaultDisplayMode ?? settings.defaultDisplayMode;
    this.lastActiveMode = preferredMode === "hidden" ? "hover" : preferredMode;
    this.displayMode =
      settings.autoShowOnLoad && active.autoShowOnLoad
        ? preferredMode
        : "hidden";
  }

  /**
   * 現在アクティブなシナリオを返す
   */
  public getActiveScenario(): GuideScenario | null {
    return (
      this.matchingScenarios.find((s) => s.id === this.activeScenarioId) ?? null
    );
  }

  /**
   * ポップアップ・サイドパネル向けのタブ現在状態スナップショットを返す
   */
  public getTabStatus(): TabGuideStatusSnapshot {
    const active = this.getActiveScenario();
    const summary = active
      ? this.deps.resolveStepCount(active)
      : { matchedCount: 0, totalCount: 0 };

    return {
      url: this.currentUrl,
      blocked: this.blocked,
      displayMode: this.displayMode,
      activeScenarioId: this.activeScenarioId,
      matchedStepCount: summary.matchedCount,
      totalStepCount: summary.totalCount,
      pickerActive: this.pickerActive,
      activeStepIndex: this.activeStepIndex,
      matchingScenarios: this.matchingScenarios.map((s) => ({
        id: s.id,
        title: s.title,
        defaultDisplayMode: s.defaultDisplayMode,
        stepCount: s.steps.length,
      })),
    };
  }

  /**
   * 受信メッセージに応じて表示モード・シナリオ・ピッカー状態を更新する
   */
  public async handleMessage(
    message: AnchorNoteMessage,
  ): Promise<TabGuideStatusSnapshot> {
    if (message.type === ANCHORNOTE_MESSAGE_TYPES.REFRESH_GUIDES) {
      await this.refreshForUrl(this.currentUrl);
      return this.getTabStatus();
    }

    if (message.type === ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY) {
      this.applyToggle();
      return this.getTabStatus();
    }

    if (message.type === ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE) {
      this.setDisplayMode(message.mode);
      return this.getTabStatus();
    }

    if (message.type === ANCHORNOTE_MESSAGE_TYPES.SET_ACTIVE_SCENARIO) {
      this.selectScenario(message.scenarioId);
      return this.getTabStatus();
    }

    if (message.type === ANCHORNOTE_MESSAGE_TYPES.START_PICKER) {
      this.pickerActive = true;
      return this.getTabStatus();
    }

    if (message.type === ANCHORNOTE_MESSAGE_TYPES.CANCEL_PICKER) {
      this.pickerActive = false;
      return this.getTabStatus();
    }

    return this.getTabStatus();
  }

  /**
   * ステップ進行モードで次ステップへ進む
   */
  public nextStep(visibleCount: number): void {
    this.activeStepIndex = stepNextIndex(this.activeStepIndex, visibleCount);
  }

  /**
   * ステップ進行モードで前ステップへ戻る
   */
  public prevStep(): void {
    this.activeStepIndex = stepPrevIndex(this.activeStepIndex);
  }

  /**
   * 表示モードを直接設定する（Esc 退避等にも使用）
   */
  public setDisplayMode(mode: DisplayMode): void {
    if (mode !== "hidden") {
      this.lastActiveMode = mode;
    }
    this.displayMode = mode;
  }

  /**
   * ピッカー終了を反映する
   */
  public finishPicker(): void {
    this.pickerActive = false;
  }

  private resolveActiveScenario(): GuideScenario | null {
    if (this.matchingScenarios.length === 0) {
      return null;
    }
    const kept = this.matchingScenarios.find(
      (s) => s.id === this.activeScenarioId,
    );
    return kept ?? this.matchingScenarios[0] ?? null;
  }

  private applyToggle(): void {
    if (this.blocked || !this.getActiveScenario()) {
      this.displayMode = "hidden";
      return;
    }
    const toggled = toggleDisplayMode(this.displayMode, this.lastActiveMode);
    this.displayMode = toggled.mode;
    this.lastActiveMode = toggled.lastActiveMode;
  }

  private selectScenario(scenarioId: string | null): void {
    if (!scenarioId) {
      this.activeScenarioId = null;
      this.displayMode = "hidden";
      return;
    }
    const found = this.matchingScenarios.find((s) => s.id === scenarioId);
    if (!found) {
      return;
    }
    this.activeScenarioId = found.id;
    this.activeStepIndex = 0;
    if (this.displayMode === "hidden") {
      this.displayMode =
        found.defaultDisplayMode === "hidden"
          ? "hover"
          : found.defaultDisplayMode;
    }
  }
}
