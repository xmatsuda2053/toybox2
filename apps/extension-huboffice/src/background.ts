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
  normalizeQrSelectionText,
  normalizeTableSelectionText,
  normalizeWarekiSelectionText,
  savePendingToolAction,
  type PendingToolId,
  type SessionStorageAreaLike,
} from "./storage/pending-tool-storage";

export const OPEN_SIDEPANEL_COMMAND = "open-huboffice-sidepanel";
export const SIDEPANEL_PORT_NAME = "huboffice-sidepanel";

export const CONTEXT_MENU_WAREKI_ID = "huboffice-wareki-selection";
export const CONTEXT_MENU_QR_SELECTION_ID = "huboffice-qr-selection";
export const CONTEXT_MENU_QR_LINK_ID = "huboffice-qr-link";
export const CONTEXT_MENU_QR_PAGE_ID = "huboffice-qr-page";
export const CONTEXT_MENU_TABLE_MD_TO_TSV_ID = "huboffice-table-md-to-tsv";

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

export interface ContextMenuTabLike extends CommandTabLike {
  readonly url?: string;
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

const CONTEXT_MENU_ITEMS: readonly ContextMenusCreateProperties[] = [
  {
    id: CONTEXT_MENU_WAREKI_ID,
    title: "西暦・和暦変換",
    contexts: ["selection"],
  },
  {
    id: CONTEXT_MENU_QR_SELECTION_ID,
    title: "選択テキストからQRコード生成",
    contexts: ["selection"],
  },
  {
    id: CONTEXT_MENU_QR_LINK_ID,
    title: "リンクURLからQRコード生成",
    contexts: ["link"],
  },
  {
    id: CONTEXT_MENU_QR_PAGE_ID,
    title: "このページのURLからQRコード生成",
    contexts: ["page"],
  },
  {
    id: CONTEXT_MENU_TABLE_MD_TO_TSV_ID,
    title: "Markdown表をExcel(TSV)へ変換",
    contexts: ["selection"],
  },
] as const;

function getChromeContextMenuApi(): ChromeContextMenuGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeContextMenuGlobalLike }).chrome;
}

function resolveContextMenuAction(
  info: ContextMenuClickInfoLike,
  tab?: ContextMenuTabLike,
): { toolId: PendingToolId; inputText: string } | null {
  if (info.menuItemId === CONTEXT_MENU_WAREKI_ID) {
    const inputText = normalizeWarekiSelectionText(info.selectionText ?? "");
    return inputText ? { toolId: "wareki-converter", inputText } : null;
  }
  if (info.menuItemId === CONTEXT_MENU_QR_SELECTION_ID) {
    const inputText = normalizeQrSelectionText(info.selectionText ?? "");
    return inputText ? { toolId: "qr-generator", inputText } : null;
  }
  if (info.menuItemId === CONTEXT_MENU_QR_LINK_ID) {
    const inputText = normalizeQrSelectionText(info.linkUrl ?? "");
    return inputText ? { toolId: "qr-generator", inputText } : null;
  }
  if (info.menuItemId === CONTEXT_MENU_QR_PAGE_ID) {
    const inputText = normalizeQrSelectionText(info.pageUrl ?? tab?.url ?? "");
    return inputText ? { toolId: "qr-generator", inputText } : null;
  }
  if (info.menuItemId === CONTEXT_MENU_TABLE_MD_TO_TSV_ID) {
    const inputText = normalizeTableSelectionText(info.selectionText ?? "");
    return inputText ? { toolId: "table-converter", inputText } : null;
  }
  return null;
}

/**
 * HubOffice の右クリックメニュー（西暦・和暦変換 / QRコード生成）を登録する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeContextMenuApi()
    ?.contextMenus,
): Promise<void> {
  return setupExtensionContextMenus(CONTEXT_MENU_ITEMS, contextMenusApi);
}

/**
 * 右クリックメニュークリック時にサイドパネルを同期起動し、対象ツールへの入力を保存する
 */
export function handleContextMenuClick(
  info: ContextMenuClickInfoLike,
  tab?: ContextMenuTabLike,
  deps?: ContextMenuHandlerDeps,
): Promise<void> {
  const action = resolveContextMenuAction(info, tab);
  if (!action) {
    return Promise.resolve();
  }

  // ユーザージェスチャー有効期間を保つため await を挟まず同期的に open を呼ぶ
  const sidePanel = deps?.sidePanel ?? getChromeContextMenuApi()?.sidePanel;
  const openPromise = openSidePanelForTab(sidePanel, tab).catch(
    (err: unknown) => {
      console.error("Failed to open side panel from context menu:", err);
    },
  );
  const savePromise = savePendingToolAction(action, deps?.sessionStorage).then(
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
    (info: ContextMenuClickInfoLike, tab?: ContextMenuTabLike) => {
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
