import {
  createSidePanelBackground,
  openSidePanelForTab,
  setupContextMenus as setupExtensionContextMenus,
  type CommandHandlerDeps,
  type CommandTabLike,
  type ContextMenuClickInfoLike,
  type ContextMenusApiLike,
  type ContextMenusCreateProperties,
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
  ContextMenuClickInfoLike,
  ContextMenusApiLike,
  ContextMenusCreateProperties,
  SidePanelBehaviorApi,
  SidePanelOpenApi,
  SidePanelPortLike,
};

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

const CONTEXT_MENU_ITEMS: readonly ContextMenusCreateProperties[] = [
  {
    id: CONTEXT_MENU_SEARCH_ID,
    title: CONTEXT_MENU_SEARCH_TITLE,
    contexts: ["selection"],
  },
];

function getChromeContextMenuApi(): ChromeContextMenuGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeContextMenuGlobalLike }).chrome;
}

/**
 * テキスト選択時の右クリックメニューを登録する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeContextMenuApi()
    ?.contextMenus,
): Promise<void> {
  return setupExtensionContextMenus(CONTEXT_MENU_ITEMS, contextMenusApi);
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
