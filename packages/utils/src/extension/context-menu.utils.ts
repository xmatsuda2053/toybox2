import type {
  CommandTabLike,
  SidePanelOpenApi,
} from "./sidepanel-background.utils";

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
  readonly linkUrl?: string;
  readonly pageUrl?: string;
}

export interface OpenSidePanelOptions {
  readonly getLastFocusedWindow?: () => Promise<{ id?: number }>;
}

/**
 * 右クリックメニューを一括再登録する（Promise reject 時もフォールバック登録を実行）
 */
export function setupContextMenus(
  items: readonly ContextMenusCreateProperties[],
  contextMenusApi?: ContextMenusApiLike,
): Promise<void> {
  if (!contextMenusApi) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const createMenus = () => {
      for (const item of items) {
        contextMenusApi.create(item);
      }
      resolve();
    };

    const result = contextMenusApi.removeAll(createMenus);
    if (result && typeof (result as Promise<void>).then === "function") {
      void (result as Promise<void>).catch(() => {
        createMenus();
      });
    }
  });
}

/**
 * タブ情報（windowId 優先、tabId フォールバック、未指定時は最終フォーカスウィンドウ）で Side Panel を開く
 */
export function openSidePanelForTab(
  sidePanel: SidePanelOpenApi | undefined,
  tab?: CommandTabLike,
  options?: OpenSidePanelOptions,
): Promise<void> {
  if (!sidePanel?.open) {
    return Promise.resolve();
  }
  if (typeof tab?.windowId === "number") {
    return sidePanel.open({ windowId: tab.windowId });
  }
  if (typeof tab?.id === "number") {
    return sidePanel.open({ tabId: tab.id });
  }
  if (!options?.getLastFocusedWindow) {
    return Promise.resolve();
  }

  return options.getLastFocusedWindow().then((win) => {
    if (typeof win.id === "number") {
      return sidePanel.open({ windowId: win.id });
    }
    return Promise.resolve();
  });
}
