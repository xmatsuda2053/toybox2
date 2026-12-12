import {
  setupContextMenus as setupExtensionContextMenus,
  type ContextMenuClickInfoLike,
  type ContextMenusApiLike,
  type ContextMenusCreateProperties,
} from "@shared/utils";
import {
  HUBOFFICE_TAB_COMMAND,
  HUBOFFICE_TAB_PAGE,
} from "./models/huboffice.model";
import {
  normalizeQrSelectionText,
  normalizeTableSelectionText,
  normalizeWarekiSelectionText,
  savePendingToolAction,
  type PendingToolId,
  type SessionStorageAreaLike,
} from "./storage/pending-tool-storage";

export { HUBOFFICE_TAB_COMMAND, HUBOFFICE_TAB_PAGE };

export const CONTEXT_MENU_WAREKI_ID = "huboffice-wareki-selection";
export const CONTEXT_MENU_QR_SELECTION_ID = "huboffice-qr-selection";
export const CONTEXT_MENU_QR_LINK_ID = "huboffice-qr-link";
export const CONTEXT_MENU_QR_PAGE_ID = "huboffice-qr-page";
export const CONTEXT_MENU_TABLE_MD_TO_TSV_ID = "huboffice-table-md-to-tsv";

export type {
  ContextMenuClickInfoLike,
  ContextMenusApiLike,
  ContextMenusCreateProperties,
};

export interface BrowserTabLike {
  readonly id?: number;
  readonly windowId?: number;
  readonly url?: string;
}

export interface TabsApiLike {
  readonly create?: (createProperties: { url: string }) => Promise<unknown>;
  readonly update?: (
    tabId: number,
    updateProperties: { active: boolean },
  ) => Promise<unknown>;
}

export interface WindowsApiLike {
  readonly update?: (
    windowId: number,
    updateInfo: { focused: boolean },
  ) => Promise<unknown>;
}

export interface RuntimeContextLike {
  readonly tabId?: number;
  readonly windowId?: number;
}

export interface RuntimeApiLike {
  readonly getURL?: (path: string) => string;
  readonly getContexts?: (filter: {
    contextTypes?: readonly string[];
    documentUrls?: readonly string[];
  }) => Promise<readonly RuntimeContextLike[]>;
}

export interface BackgroundDeps {
  readonly tabs?: TabsApiLike;
  readonly windows?: WindowsApiLike;
  readonly runtime?: RuntimeApiLike;
  readonly sessionStorage?: SessionStorageAreaLike;
}

interface ChromeBackgroundApiLike {
  readonly tabs?: TabsApiLike;
  readonly windows?: WindowsApiLike;
  readonly contextMenus?: ContextMenusApiLike;
  readonly action?: {
    onClicked?: { addListener: (cb: () => void) => void };
  };
  readonly commands?: {
    onCommand?: {
      addListener: (
        cb: (command: string, tab?: BrowserTabLike) => void,
      ) => void;
    };
  };
  readonly runtime?: RuntimeApiLike & {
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

function getChromeBackgroundApi(): ChromeBackgroundApiLike | undefined {
  return (globalThis as { chrome?: ChromeBackgroundApiLike }).chrome;
}

function resolveTabUrl(deps?: BackgroundDeps): string {
  const chromeApi = getChromeBackgroundApi();
  return (
    deps?.runtime?.getURL?.(HUBOFFICE_TAB_PAGE) ??
    chromeApi?.runtime?.getURL?.(HUBOFFICE_TAB_PAGE) ??
    HUBOFFICE_TAB_PAGE
  );
}

async function findExistingTabContext(
  tabUrl: string,
  runtime: RuntimeApiLike | undefined,
): Promise<RuntimeContextLike | undefined> {
  if (!runtime?.getContexts) {
    return undefined;
  }
  const contexts = await runtime.getContexts({
    contextTypes: ["TAB"],
    documentUrls: [tabUrl],
  });
  return contexts.find(
    (ctx) => typeof ctx.tabId === "number" && ctx.tabId >= 0,
  );
}

/**
 * HubOffice 独自タブを開くか、既に開いている場合はそのタブ・ウィンドウを前面フォーカスする
 */
export async function openOrFocusHubOfficeTab(
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeBackgroundApi();
  const tabsApi = deps?.tabs ?? chromeApi?.tabs;
  const windowsApi = deps?.windows ?? chromeApi?.windows;
  const runtimeApi = deps?.runtime ?? chromeApi?.runtime;
  const tabUrl = resolveTabUrl(deps);

  const existing = await findExistingTabContext(tabUrl, runtimeApi);
  if (existing && typeof existing.tabId === "number") {
    await tabsApi?.update?.(existing.tabId, { active: true });
    if (typeof existing.windowId === "number" && existing.windowId >= 0) {
      await windowsApi?.update?.(existing.windowId, { focused: true });
    }
    return;
  }

  await tabsApi?.create?.({ url: tabUrl });
}

/**
 * 拡張機能アイコン押下時のハンドラ
 */
export function handleActionClick(deps?: BackgroundDeps): Promise<void> {
  return openOrFocusHubOfficeTab(deps);
}

/**
 * ショートカットコマンド実行時のハンドラ
 */
export function handleCommand(
  command: string,
  _tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  if (command !== HUBOFFICE_TAB_COMMAND) {
    return Promise.resolve();
  }
  return openOrFocusHubOfficeTab(deps);
}

function resolveContextMenuAction(
  info: ContextMenuClickInfoLike,
  tab?: BrowserTabLike,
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
 * HubOffice の右クリックメニュー（西暦・和暦変換 / QRコード生成 / 表変換）を登録する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeBackgroundApi()
    ?.contextMenus,
): Promise<void> {
  return setupExtensionContextMenus(CONTEXT_MENU_ITEMS, contextMenusApi);
}

/**
 * 右クリックメニュークリック時に対象ツールへの入力を保存し、HubOffice 独自タブを開く／フォーカスする
 */
export async function handleContextMenuClick(
  info: ContextMenuClickInfoLike,
  tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  const action = resolveContextMenuAction(info, tab);
  if (!action) {
    return;
  }

  await savePendingToolAction(action, deps?.sessionStorage);
  await openOrFocusHubOfficeTab(deps).catch((err: unknown) => {
    console.error("Failed to open HubOffice tab from context menu:", err);
  });
}

function registerServiceWorkerListeners(): void {
  const chromeApi = getChromeBackgroundApi();
  if (!chromeApi) {
    return;
  }

  chromeApi.runtime?.onInstalled?.addListener(() => {
    void setupContextMenus().catch((err: unknown) => {
      console.error("Failed to setup context menus:", err);
    });
  });

  chromeApi.action?.onClicked?.addListener(() => {
    void handleActionClick().catch((err: unknown) => {
      console.error("Failed to open HubOffice tab from action:", err);
    });
  });

  chromeApi.commands?.onCommand?.addListener((command, tab) => {
    void handleCommand(command, tab).catch((err: unknown) => {
      console.error("Failed to open HubOffice tab from command:", err);
    });
  });

  chromeApi.contextMenus?.onClicked?.addListener(
    (info: ContextMenuClickInfoLike, tab?: BrowserTabLike) => {
      void handleContextMenuClick(info, tab).catch((err: unknown) => {
        console.error("Failed to handle context menu click:", err);
      });
    },
  );
}

registerServiceWorkerListeners();
