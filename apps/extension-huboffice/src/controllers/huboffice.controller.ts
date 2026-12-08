import type { ReactiveController, ReactiveControllerHost } from "lit";
import type {
  ActiveView,
  ThemeMode,
  ToolDefinition,
} from "../models/huboffice.model";
import { TOOL_REGISTRY, findToolById } from "../tools/tool-registry";
import {
  filterAndSortTools,
  togglePinnedToolId,
} from "../utils/tool-list.utils";
import {
  applyThemeToRoot,
  loadTheme,
  saveTheme,
  type StorageAreaLike,
} from "../storage/theme-storage";
import {
  loadLastView,
  loadPinnedToolIds,
  saveLastView,
  savePinnedToolIds,
} from "../storage/office-storage";
import {
  DEFAULT_QR_LOG_MAX_COUNT,
  loadQrReaderSettings,
  saveQrReaderSettings,
} from "../storage/qr-reader-storage";
import {
  consumePendingToolAction,
  subscribePendingToolAction,
  type ExternalToolInputRequest,
  type PendingToolAction,
  type PendingToolId,
  type SessionStorageAreaLike,
  type StorageOnChangedLike,
} from "../storage/pending-tool-storage";

export interface HubOfficeControllerOptions {
  storageArea?: StorageAreaLike;
  sessionStorage?: SessionStorageAreaLike;
  storageOnChanged?: StorageOnChangedLike;
  tools?: readonly ToolDefinition[];
}

const TOAST_DURATION_MS = 2200;

/**
 * HubOffice の画面遷移・フィルタ・ピン留め・テーマ・トーストを一元管理する Reactive Controller
 */
export class HubOfficeController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private readonly storageArea?: StorageAreaLike;
  private readonly sessionStorage?: SessionStorageAreaLike;
  private readonly storageOnChanged?: StorageOnChangedLike;
  private readonly tools: readonly ToolDefinition[];

  activeView: ActiveView = "home";
  private previousNonSettingsView: ActiveView = "home";
  filterQuery = "";
  pinnedToolIds: string[] = [];
  themeMode: ThemeMode = "system";
  qrLogMaxCount = DEFAULT_QR_LOG_MAX_COUNT;
  toastMessage = "";

  private toastTimerId: ReturnType<typeof setTimeout> | undefined;
  private mediaQuery: MediaQueryList | undefined;
  private unsubscribePendingAction: (() => void) | undefined;
  private isInitializing = false;
  private externalRequestSeq = 0;
  private readonly toolExternalRequests = new Map<
    PendingToolId,
    ExternalToolInputRequest
  >();

  private readonly handleSystemThemeChange = (): void => {
    if (this.themeMode === "system") {
      applyThemeToRoot(this.themeMode);
    }
  };

  constructor(
    host: ReactiveControllerHost,
    options: HubOfficeControllerOptions = {},
  ) {
    this.host = host;
    this.storageArea = options.storageArea;
    this.sessionStorage = options.sessionStorage;
    this.storageOnChanged = options.storageOnChanged;
    this.tools = options.tools ?? TOOL_REGISTRY;
    this.host.addController(this);
  }

  hostConnected(): void {
    if (
      typeof globalThis.window !== "undefined" &&
      typeof globalThis.window.matchMedia === "function"
    ) {
      this.mediaQuery = globalThis.window.matchMedia(
        "(prefers-color-scheme: dark)",
      );
      this.mediaQuery.addEventListener("change", this.handleSystemThemeChange);
    }
    this.attachPendingActionListener();
    void this.initialize();
  }

  hostDisconnected(): void {
    this.mediaQuery?.removeEventListener(
      "change",
      this.handleSystemThemeChange,
    );
    this.unsubscribePendingAction?.();
    this.unsubscribePendingAction = undefined;
    if (this.toastTimerId !== undefined) {
      clearTimeout(this.toastTimerId);
      this.toastTimerId = undefined;
    }
  }

  private attachPendingActionListener(): void {
    this.unsubscribePendingAction?.();
    this.unsubscribePendingAction = subscribePendingToolAction(
      (action) => {
        if (this.isInitializing) {
          return;
        }
        void consumePendingToolAction(this.sessionStorage);
        this.applyExternalToolAction(action);
      },
      { onChanged: this.storageOnChanged },
    );
  }

  getToolExternalRequest(
    toolId: PendingToolId,
  ): ExternalToolInputRequest | null {
    return this.toolExternalRequests.get(toolId) ?? null;
  }

  applyExternalToolAction(action: PendingToolAction): void {
    if (!this.validToolIds.includes(action.toolId)) {
      return;
    }
    this.externalRequestSeq += 1;
    this.toolExternalRequests.set(action.toolId, {
      requestId: this.externalRequestSeq,
      inputText: action.inputText,
    });
    this.activeView = action.toolId;
    this.previousNonSettingsView = action.toolId;
    this.host.requestUpdate();
    void saveLastView(action.toolId, this.storageArea);
  }

  get validToolIds(): string[] {
    return this.tools.map((t) => t.id);
  }

  get visibleTools(): ToolDefinition[] {
    return filterAndSortTools(this.tools, this.filterQuery, this.pinnedToolIds);
  }

  get activeTool(): ToolDefinition | undefined {
    if (this.activeView === "home" || this.activeView === "settings") {
      return undefined;
    }
    return findToolById(this.activeView);
  }

  isPinned(toolId: string): boolean {
    return this.pinnedToolIds.includes(toolId);
  }

  async initialize(): Promise<void> {
    this.isInitializing = true;
    try {
      const [theme, pinned, lastView, pendingAction, qrSettings] =
        await Promise.all([
          loadTheme(this.storageArea),
          loadPinnedToolIds(this.validToolIds, this.storageArea),
          loadLastView(this.validToolIds, this.storageArea),
          consumePendingToolAction(this.sessionStorage),
          loadQrReaderSettings(this.storageArea),
        ]);

      this.themeMode = theme;
      applyThemeToRoot(this.themeMode);
      this.pinnedToolIds = pinned;
      this.qrLogMaxCount = qrSettings.maxLogCount;
      this.activeView = lastView;
      if (lastView !== "settings") {
        this.previousNonSettingsView = lastView;
      }

      if (pendingAction) {
        this.applyExternalToolAction(pendingAction);
        return;
      }
      this.host.requestUpdate();
    } finally {
      this.isInitializing = false;
    }
  }

  async openTool(toolId: string): Promise<void> {
    if (!this.validToolIds.includes(toolId)) {
      return;
    }
    this.activeView = toolId;
    this.previousNonSettingsView = toolId;
    this.host.requestUpdate();
    await saveLastView(toolId, this.storageArea);
  }

  async goHome(): Promise<void> {
    this.activeView = "home";
    this.previousNonSettingsView = "home";
    this.host.requestUpdate();
    await saveLastView("home", this.storageArea);
  }

  async toggleSettings(): Promise<void> {
    if (this.activeView === "settings") {
      this.activeView = this.previousNonSettingsView;
    } else {
      this.previousNonSettingsView = this.activeView;
      this.activeView = "settings";
    }
    this.host.requestUpdate();
    await saveLastView(this.activeView, this.storageArea);
  }

  setFilterQuery(query: string): void {
    this.filterQuery = query;
    this.host.requestUpdate();
  }

  async togglePin(toolId: string): Promise<void> {
    this.pinnedToolIds = togglePinnedToolId(this.pinnedToolIds, toolId);
    this.host.requestUpdate();
    await savePinnedToolIds(this.pinnedToolIds, this.storageArea);
  }

  async setThemeMode(mode: ThemeMode): Promise<void> {
    this.themeMode = mode;
    applyThemeToRoot(mode);
    this.host.requestUpdate();
    await saveTheme(mode, this.storageArea);
  }

  async setQrLogMaxCount(maxLogCount: number): Promise<void> {
    const saved = await saveQrReaderSettings({ maxLogCount }, this.storageArea);
    this.qrLogMaxCount = saved.maxLogCount;
    this.host.requestUpdate();
  }

  showToast(message: string): void {
    this.toastMessage = message;
    this.host.requestUpdate();
    if (this.toastTimerId !== undefined) {
      clearTimeout(this.toastTimerId);
    }
    this.toastTimerId = setTimeout(() => {
      this.toastMessage = "";
      this.toastTimerId = undefined;
      this.host.requestUpdate();
    }, TOAST_DURATION_MS);
  }

  async copyText(label: string, value: string): Promise<void> {
    if (!value) {
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      this.showToast(`${label}をコピーしました: ${value}`);
    } catch {
      this.showToast("クリップボードへのコピーに失敗しました。");
    }
  }
}
