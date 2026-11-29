import {
  createSidePanelBackground,
  type CommandHandlerDeps,
  type CommandTabLike,
  type SidePanelBehaviorApi,
  type SidePanelOpenApi,
  type SidePanelPortLike,
} from "@shared/utils";
import {
  normalizeSelectionSearchQuery,
  savePendingSearch,
  type SessionStorageAreaLike,
} from "./storage/pending-search-storage";

export const OPEN_SIDEPANEL_COMMAND = "open-hubaddress-sidepanel";
export const SIDEPANEL_PORT_NAME = "hubaddress-sidepanel";
export const CONTEXT_MENU_SEARCH_ID = "hubaddress-search-selection";
export const CONTEXT_MENU_SEARCH_TITLE = "HubAddress で「%s」を検索";

export type {
  CommandHandlerDeps,
  CommandTabLike,
  SidePanelBehaviorApi,
  SidePanelOpenApi,
  SidePanelPortLike,
};

export interface ContextMenusCreateProperties {
  readonly id: string;
  readonly title: string;
  readonly contexts: readonly string[];
}

export interface ContextMenusApiLike {
  removeAll: (callback?: () => void) => void | Promise<void>;
  create: (properties: ContextMenusCreateProperties) => void;
  onClicked?: {
    addListener: (
      cb: (info: ContextMenuClickInfoLike, tab?: CommandTabLike) => void,
    ) => void;
  };
}

export interface ContextMenuClickInfoLike {
  readonly menuItemId: string | number;
  readonly selectionText?: string;
}

export interface ContextMenuHandlerDeps {
  readonly sidePanel?: SidePanelOpenApi;
  readonly sessionStorage?: SessionStorageAreaLike;
}

interface ChromeContextMenuGlobalLike {
  sidePanel?: SidePanelOpenApi;
  contextMenus?: ContextMenusApiLike;
  runtime?: {
    onInstalled?: { addListener: (cb: () => void) => void };
  };
}

function getChromeContextMenuApi(): ChromeContextMenuGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeContextMenuGlobalLike }).chrome;
}

function openSidePanelForTab(
  sidePanel: SidePanelOpenApi | undefined,
  tab?: CommandTabLike,
): Promise<void> {
  if (!sidePanel?.open || !tab) {
    return Promise.resolve();
  }
  if (typeof tab.windowId === "number") {
    return sidePanel.open({ windowId: tab.windowId });
  }
  if (typeof tab.id === "number") {
    return sidePanel.open({ tabId: tab.id });
  }
  return Promise.resolve();
}

/**
 * テキスト選択時の右クリックメニューを登録する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeContextMenuApi()
    ?.contextMenus,
): Promise<void> {
  if (!contextMenusApi) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const createMenu = () => {
      contextMenusApi.create({
        id: CONTEXT_MENU_SEARCH_ID,
        title: CONTEXT_MENU_SEARCH_TITLE,
        contexts: ["selection"],
      });
      resolve();
    };

    const result = contextMenusApi.removeAll(createMenu);
    if (result && typeof (result as Promise<void>).then === "function") {
      void (result as Promise<void>).catch(() => {
        createMenu();
      });
    }
  });
}

/**
 * 右クリックメニュークリック時にサイドパネルを同期起動し、選択文字列を保存する
 */
export function handleContextMenuClick(
  info: ContextMenuClickInfoLike,
  tab?: CommandTabLike,
  deps?: ContextMenuHandlerDeps,
): Promise<void> {
  if (info.menuItemId !== CONTEXT_MENU_SEARCH_ID) {
    return Promise.resolve();
  }

  const query = normalizeSelectionSearchQuery(info.selectionText ?? "");
  if (!query) {
    return Promise.resolve();
  }

  // ユーザージェスチャー有効期間を保つため await を挟まず同期的に open を呼ぶ
  const sidePanel = deps?.sidePanel ?? getChromeContextMenuApi()?.sidePanel;
  const openPromise = openSidePanelForTab(sidePanel, tab).catch(
    (err: unknown) => {
      console.error("Failed to open side panel from context menu:", err);
    },
  );
  const savePromise = savePendingSearch(query, deps?.sessionStorage).then(
    () => undefined,
  );

  return Promise.all([openPromise, savePromise]).then(() => undefined);
}

function registerContextMenuListeners(): void {
  const chromeApi = getChromeContextMenuApi();
  if (!chromeApi) {
    return;
  }

  chromeApi.runtime?.onInstalled?.addListener(() => {
    void setupContextMenus().catch((err: unknown) => {
      console.error("Failed to setup context menus:", err);
    });
  });

  chromeApi.contextMenus?.onClicked?.addListener(
    (info: ContextMenuClickInfoLike, tab?: CommandTabLike) => {
      void handleContextMenuClick(info, tab).catch((err: unknown) => {
        console.error("Failed to handle context menu click:", err);
      });
    },
  );
}

const controller = createSidePanelBackground({
  commandName: OPEN_SIDEPANEL_COMMAND,
  portName: SIDEPANEL_PORT_NAME,
});

export const {
  clearRegisteredSidePanelPorts,
  registerSidePanelPort,
  initSidePanelBehavior,
  handleCommand,
} = controller;

controller.registerServiceWorkerListeners();
registerContextMenuListeners();
