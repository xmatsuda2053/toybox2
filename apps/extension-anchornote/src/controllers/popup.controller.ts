import type { ReactiveController, ReactiveControllerHost } from "lit";
import {
  ANCHORNOTE_MESSAGE_TYPES,
  type DisplayMode,
} from "../messaging/messages";
import type { TabGuideStatusSnapshot } from "../content/content-controller";
import {
  ensureContentScriptAndSend,
  getActiveTabInfo,
  hasSitePermission,
  notifySyncContentScripts,
  openSidePanelForWindow,
  requestSitePermission,
  type ActiveTabInfo,
} from "../utils/tab-bridge.utils";
import { extractOriginPattern } from "../utils/url-matcher.utils";

export interface PopupControllerDeps {
  readonly getActiveTab: () => Promise<ActiveTabInfo | null>;
  readonly hasSitePermission: (url: string) => Promise<boolean>;
  readonly requestSitePermission: (url: string) => Promise<boolean>;
  readonly sendToTab: (
    tabId: number,
    message: unknown,
  ) => Promise<TabGuideStatusSnapshot | null>;
  readonly openSidePanel: (windowId: number) => Promise<void>;
}

export interface PopupUiState {
  readonly loading: boolean;
  readonly activeTab: ActiveTabInfo | null;
  readonly supportedUrl: boolean;
  readonly sitePermitted: boolean;
  readonly status: TabGuideStatusSnapshot | null;
  readonly errorMessage: string | null;
}

export function createDefaultPopupDeps(): PopupControllerDeps {
  return {
    getActiveTab: () => getActiveTabInfo(),
    hasSitePermission: (url) => hasSitePermission(url),
    requestSitePermission: (url) => requestSitePermission(url),
    sendToTab: (tabId, message) =>
      ensureContentScriptAndSend<TabGuideStatusSnapshot>(tabId, message),
    openSidePanel: (windowId) => openSidePanelForWindow(windowId),
  };
}

/**
 * Popup UI の状態管理・権限確認・モード切替を担うコントローラ
 */
export class PopupController implements ReactiveController {
  public state: PopupUiState = {
    loading: true,
    activeTab: null,
    supportedUrl: false,
    sitePermitted: false,
    status: null,
    errorMessage: null,
  };

  constructor(
    private readonly deps: PopupControllerDeps = createDefaultPopupDeps(),
    private readonly host?: ReactiveControllerHost,
  ) {
    this.host?.addController(this);
  }

  public hostConnected(): void {
    void this.initialize();
  }

  /**
   * アクティブタブ情報・権限・ガイド表示状態を取得して初期化する
   */
  public async initialize(): Promise<void> {
    this.updateState({ loading: true, errorMessage: null });
    const tab = await this.deps.getActiveTab();
    if (!tab || !extractOriginPattern(tab.url)) {
      this.updateState({
        loading: false,
        activeTab: tab,
        supportedUrl: false,
        sitePermitted: false,
        status: null,
      });
      return;
    }

    const permitted = await this.deps.hasSitePermission(tab.url);
    if (!permitted) {
      this.updateState({
        loading: false,
        activeTab: tab,
        supportedUrl: true,
        sitePermitted: false,
        status: null,
      });
      return;
    }

    const status = await this.deps.sendToTab(tab.tabId, {
      type: ANCHORNOTE_MESSAGE_TYPES.GET_TAB_STATUS,
    });
    this.updateState({
      loading: false,
      activeTab: tab,
      supportedUrl: true,
      sitePermitted: true,
      status,
    });
  }

  /**
   * 現在表示中サイトのホスト権限を要求し、許可されたら即座にガイドを読み込む
   */
  public async enableCurrentSite(): Promise<boolean> {
    const tab = this.state.activeTab;
    if (!tab) {
      return false;
    }
    const granted = await this.deps.requestSitePermission(tab.url);
    if (!granted) {
      return false;
    }
    await notifySyncContentScripts();
    const status = await this.deps.sendToTab(tab.tabId, {
      type: ANCHORNOTE_MESSAGE_TYPES.REFRESH_GUIDES,
    });
    this.updateState({ sitePermitted: true, status });
    return true;
  }

  /**
   * ガイド表示モードを変更する
   */
  public async setDisplayMode(mode: DisplayMode): Promise<void> {
    const tab = this.state.activeTab;
    if (!tab) {
      return;
    }
    const status = await this.deps.sendToTab(tab.tabId, {
      type: ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE,
      mode,
    });
    if (status) {
      this.updateState({ status });
    }
  }

  /**
   * ガイド表示の ON / OFF を切り替える
   */
  public async toggleOverlay(): Promise<void> {
    const tab = this.state.activeTab;
    if (!tab) {
      return;
    }
    const status = await this.deps.sendToTab(tab.tabId, {
      type: ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY,
    });
    if (status) {
      this.updateState({ status });
    }
  }

  /**
   * アクティブなシナリオを切り替える
   */
  public async selectScenario(scenarioId: string): Promise<void> {
    const tab = this.state.activeTab;
    if (!tab) {
      return;
    }
    const status = await this.deps.sendToTab(tab.tabId, {
      type: ANCHORNOTE_MESSAGE_TYPES.SET_ACTIVE_SCENARIO,
      scenarioId,
    });
    if (status) {
      this.updateState({ status });
    }
  }

  /**
   * Side Panel（管理・編集画面）を開く
   */
  public async openSidePanel(): Promise<void> {
    const windowId = this.state.activeTab?.windowId;
    if (typeof windowId === "number") {
      await this.deps.openSidePanel(windowId);
    }
  }

  private updateState(patch: Partial<PopupUiState>): void {
    this.state = { ...this.state, ...patch };
    this.host?.requestUpdate();
  }
}
