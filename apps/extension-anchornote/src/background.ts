import {
  openSidePanelForTab,
  setupContextMenus as setupExtensionContextMenus,
  type CommandTabLike,
  type ContextMenuClickInfoLike,
  type ContextMenusApiLike,
  type ContextMenusCreateProperties,
  type SidePanelBehaviorApi,
  type SidePanelOpenApi,
} from "@shared/utils";
import { ANCHORNOTE_MESSAGE_TYPES } from "./messaging/messages";

export const ANCHORNOTE_CONTENT_SCRIPT_ID = "anchornote-overlay";
export const OPEN_SIDEPANEL_COMMAND = "open-anchornote-sidepanel";
export const TOGGLE_OVERLAY_COMMAND = "toggle-anchornote-overlay";
export const SIDEPANEL_PORT_NAME = "anchornote-sidepanel";
export const CONTEXT_MENU_OPEN_SIDEPANEL_ID = "anchornote-open-sidepanel";
export const CONTEXT_MENU_OPEN_SIDEPANEL_TITLE = "AnchorNote 編集パネルを開く";

export interface TabsMessagingApiLike {
  sendMessage: (tabId: number, message: unknown) => Promise<unknown>;
}

export interface RegisteredContentScriptLike {
  id: string;
  matches?: string[];
  js?: string[];
  runAt?: "document_start" | "document_end" | "document_idle";
  persistAcrossSessions?: boolean;
}

export interface ScriptingApiLike {
  getRegisteredScripts: (filter?: {
    ids?: string[];
  }) => Promise<RegisteredContentScriptLike[]>;
  registerContentScripts: (
    scripts: RegisteredContentScriptLike[],
  ) => Promise<void>;
  updateContentScripts: (
    scripts: RegisteredContentScriptLike[],
  ) => Promise<void>;
  unregisterContentScripts: (filter?: { ids?: string[] }) => Promise<void>;
}

export interface AnchorNoteCommandDeps {
  readonly sidePanel?: SidePanelOpenApi;
  readonly tabs?: TabsMessagingApiLike;
  readonly getLastFocusedWindow?: () => Promise<{ id?: number }>;
}

interface ChromeBackgroundGlobalLike {
  sidePanel?: SidePanelBehaviorApi & SidePanelOpenApi;
  tabs?: TabsMessagingApiLike & {
    query?: (queryInfo: {
      active?: boolean;
      currentWindow?: boolean;
    }) => Promise<CommandTabLike[]>;
  };
  scripting?: ScriptingApiLike;
  contextMenus?: ContextMenusApiLike;
  permissions?: {
    getAll: () => Promise<{ origins?: string[] }>;
    onAdded?: { addListener: (cb: () => void) => void };
    onRemoved?: { addListener: (cb: () => void) => void };
  };
  windows?: {
    getLastFocused: () => Promise<{ id?: number }>;
  };
  commands?: {
    onCommand?: {
      addListener: (
        cb: (command: string, tab?: CommandTabLike) => void,
      ) => void;
    };
  };
  runtime?: {
    onInstalled?: { addListener: (cb: () => void) => void };
    onStartup?: { addListener: (cb: () => void) => void };
    onConnect?: {
      addListener: (cb: (port: SidePanelPortLike) => void) => void;
    };
    onMessage?: {
      addListener: (
        cb: (
          message: unknown,
          sender: unknown,
          sendResponse: (res: unknown) => void,
        ) => boolean | void,
      ) => void;
    };
  };
}

export interface SidePanelPortLike {
  name: string;
  onDisconnect: { addListener: (cb: () => void) => void };
}

const CONTEXT_MENU_ITEMS: readonly ContextMenusCreateProperties[] = [
  {
    id: CONTEXT_MENU_OPEN_SIDEPANEL_ID,
    title: CONTEXT_MENU_OPEN_SIDEPANEL_TITLE,
    contexts: ["page", "editable"],
  },
];

const activePorts = new Set<SidePanelPortLike>();

function getChromeApi(): ChromeBackgroundGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeBackgroundGlobalLike }).chrome;
}

/**
 * 登録済み Side Panel ポート一覧をクリアする（テスト用）
 */
export function clearRegisteredSidePanelPorts(): void {
  activePorts.clear();
}

/**
 * Popup 共存のためアイコンクリックでの自動 Side Panel 起動を無効化する
 */
export async function initSidePanelBehavior(
  sidePanel: SidePanelBehaviorApi | undefined = getChromeApi()?.sidePanel,
): Promise<void> {
  if (!sidePanel?.setPanelBehavior) {
    return;
  }
  await sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
}

/**
 * 右クリックメニューを初期化する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeApi()
    ?.contextMenus,
): Promise<void> {
  return setupExtensionContextMenus(CONTEXT_MENU_ITEMS, contextMenusApi);
}

/**
 * ショートカットコマンドに応じた処理（Side Panel 起動またはガイド表示切替）を実行する
 */
export async function handleCommand(
  command: string,
  tab?: CommandTabLike,
  deps?: AnchorNoteCommandDeps,
): Promise<void> {
  const chromeApi = getChromeApi();

  if (command === OPEN_SIDEPANEL_COMMAND) {
    const sidePanel = deps?.sidePanel ?? chromeApi?.sidePanel;
    const getLastFocusedWindow =
      deps?.getLastFocusedWindow ?? chromeApi?.windows?.getLastFocused;
    await openSidePanelForTab(sidePanel, tab, { getLastFocusedWindow });
    return;
  }

  if (command === TOGGLE_OVERLAY_COMMAND && typeof tab?.id === "number") {
    const tabsApi = deps?.tabs ?? chromeApi?.tabs;
    await tabsApi?.sendMessage(tab.id, {
      type: ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY,
    });
  }
}

/**
 * 許可されたオリジン一覧に合わせて自動注入用 Content Script を同期する
 */
export async function syncRegisteredContentScripts(
  origins: readonly string[],
  scriptingApi: ScriptingApiLike | undefined = getChromeApi()?.scripting,
): Promise<void> {
  if (!scriptingApi) {
    return;
  }

  const normalized = Array.from(new Set(origins)).filter((o) => o.length > 0);
  const existing = await scriptingApi.getRegisteredScripts({
    ids: [ANCHORNOTE_CONTENT_SCRIPT_ID],
  });
  const isRegistered = existing.some(
    (entry) => entry.id === ANCHORNOTE_CONTENT_SCRIPT_ID,
  );

  if (normalized.length === 0) {
    if (isRegistered) {
      await scriptingApi.unregisterContentScripts({
        ids: [ANCHORNOTE_CONTENT_SCRIPT_ID],
      });
    }
    return;
  }

  const definition: RegisteredContentScriptLike = {
    id: ANCHORNOTE_CONTENT_SCRIPT_ID,
    matches: normalized,
    js: ["content.js"],
    runAt: "document_idle",
    persistAcrossSessions: true,
  };

  if (isRegistered) {
    await scriptingApi.updateContentScripts([definition]);
    return;
  }
  await scriptingApi.registerContentScripts([definition]);
}

async function syncPermittedOriginsFromBrowser(): Promise<void> {
  const chromeApi = getChromeApi();
  if (!chromeApi?.permissions || !chromeApi.scripting) {
    return;
  }
  const { origins = [] } = await chromeApi.permissions.getAll();
  await syncRegisteredContentScripts(origins, chromeApi.scripting);
}

function handleContextMenuClick(
  info: ContextMenuClickInfoLike,
  tab?: CommandTabLike,
): void {
  if (info.menuItemId !== CONTEXT_MENU_OPEN_SIDEPANEL_ID) {
    return;
  }
  const chromeApi = getChromeApi();
  void openSidePanelForTab(chromeApi?.sidePanel, tab, {
    getLastFocusedWindow: chromeApi?.windows?.getLastFocused,
  }).catch((err: unknown) => {
    console.error("Failed to open side panel from context menu:", err);
  });
}

function registerMessageAndPortListeners(
  chromeApi: ChromeBackgroundGlobalLike,
): void {
  chromeApi.runtime?.onMessage?.addListener(
    (message, _sender, sendResponse) => {
      if (
        typeof message === "object" &&
        message !== null &&
        (message as { type?: unknown }).type ===
          ANCHORNOTE_MESSAGE_TYPES.SYNC_CONTENT_SCRIPTS
      ) {
        void syncPermittedOriginsFromBrowser()
          .then(() => sendResponse({ ok: true }))
          .catch(() => sendResponse({ ok: false }));
        return true;
      }
      return false;
    },
  );

  chromeApi.runtime?.onConnect?.addListener((port: SidePanelPortLike) => {
    if (port.name !== SIDEPANEL_PORT_NAME) {
      return;
    }
    activePorts.add(port);
    port.onDisconnect.addListener(() => {
      activePorts.delete(port);
    });
  });
}

function registerBackgroundListeners(): void {
  const chromeApi = getChromeApi();
  if (!chromeApi) {
    return;
  }

  chromeApi.runtime?.onInstalled?.addListener(() => {
    void initSidePanelBehavior().catch((err: unknown) => {
      console.error("Failed to init side panel behavior:", err);
    });
    void setupContextMenus().catch((err: unknown) => {
      console.error("Failed to setup context menus:", err);
    });
    void syncPermittedOriginsFromBrowser().catch((err: unknown) => {
      console.error("Failed to sync content scripts on install:", err);
    });
  });

  chromeApi.runtime?.onStartup?.addListener(() => {
    void syncPermittedOriginsFromBrowser().catch((err: unknown) => {
      console.error("Failed to sync content scripts on startup:", err);
    });
  });

  chromeApi.permissions?.onAdded?.addListener(() => {
    void syncPermittedOriginsFromBrowser();
  });
  chromeApi.permissions?.onRemoved?.addListener(() => {
    void syncPermittedOriginsFromBrowser();
  });

  chromeApi.commands?.onCommand?.addListener(
    (command: string, tab?: CommandTabLike) => {
      void handleCommand(command, tab).catch((err: unknown) => {
        console.error("Failed to handle command:", err);
      });
    },
  );

  chromeApi.contextMenus?.onClicked?.addListener(handleContextMenuClick);
  registerMessageAndPortListeners(chromeApi);
}

registerBackgroundListeners();
