import { ANCHORNOTE_MESSAGE_TYPES } from "../messaging/messages";
import { extractOriginPattern } from "./url-matcher.utils";

export interface PermissionsApiLike {
  contains: (permissions: { origins: string[] }) => Promise<boolean>;
  request: (permissions: { origins: string[] }) => Promise<boolean>;
}

export interface ActiveTabInfo {
  readonly tabId: number;
  readonly windowId: number;
  readonly url: string;
  readonly title: string;
}

export interface TabsQueryApiLike {
  query: (queryInfo: { active?: boolean; currentWindow?: boolean }) => Promise<
    Array<{
      id?: number;
      windowId?: number;
      url?: string;
      title?: string;
    }>
  >;
}

export interface TabScriptBridgeDeps {
  readonly tabs?: {
    sendMessage: (tabId: number, message: unknown) => Promise<unknown>;
  };
  readonly scripting?: {
    executeScript: (injection: {
      target: { tabId: number };
      files: string[];
    }) => Promise<unknown>;
  };
}

export interface SidePanelOpenApiLike {
  open: (options: { windowId?: number; tabId?: number }) => Promise<void>;
}

interface ChromeBridgeGlobalLike {
  permissions?: PermissionsApiLike;
  tabs?: TabsQueryApiLike & {
    sendMessage: (tabId: number, message: unknown) => Promise<unknown>;
  };
  scripting?: {
    executeScript: (injection: {
      target: { tabId: number };
      files: string[];
    }) => Promise<unknown>;
  };
  sidePanel?: SidePanelOpenApiLike;
  storage?: {
    local?: {
      get: (keys: string) => Promise<Record<string, unknown>>;
      remove?: (keys: string) => Promise<void>;
    };
  };
}

export interface PendingPickPayload {
  readonly selector: string;
  readonly fallbacks: readonly string[];
  readonly textHint?: string;
  readonly url?: string;
  readonly pickedAt?: number;
}

function getChromeApi(): ChromeBridgeGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeBridgeGlobalLike }).chrome;
}

/**
 * 指定 URL のオリジンに対して既にホスト権限が付与されているか確認する
 */
export async function hasSitePermission(
  url: string,
  permissionsApi: PermissionsApiLike | undefined = getChromeApi()?.permissions,
): Promise<boolean> {
  const origin = extractOriginPattern(url);
  if (!origin || !permissionsApi) {
    return false;
  }
  return permissionsApi.contains({ origins: [origin] });
}

/**
 * 指定 URL のオリジンに対して実行時ホスト権限を要求する（ユーザージェスチャー内で呼ぶこと）
 */
export async function requestSitePermission(
  url: string,
  permissionsApi: PermissionsApiLike | undefined = getChromeApi()?.permissions,
): Promise<boolean> {
  const origin = extractOriginPattern(url);
  if (!origin || !permissionsApi) {
    return false;
  }
  return permissionsApi.request({ origins: [origin] });
}

/**
 * 現在のウィンドウでアクティブなタブの情報を取得する
 */
export async function getActiveTabInfo(
  tabsApi: TabsQueryApiLike | undefined = getChromeApi()?.tabs,
): Promise<ActiveTabInfo | null> {
  if (!tabsApi) {
    return null;
  }
  const [tab] = await tabsApi.query({ active: true, currentWindow: true });
  if (!tab || typeof tab.id !== "number") {
    return null;
  }
  return {
    tabId: tab.id,
    windowId: typeof tab.windowId === "number" ? tab.windowId : -1,
    url: tab.url ?? "",
    title: tab.title ?? "",
  };
}

/**
 * タブへメッセージを送信し、Content Script 未注入の場合は content.js を注入した上で再送する
 */
export async function ensureContentScriptAndSend<T = unknown>(
  tabId: number,
  message: unknown,
  deps?: TabScriptBridgeDeps,
): Promise<T | null> {
  const chromeApi = getChromeApi();
  const tabsApi = deps?.tabs ?? chromeApi?.tabs;
  const scriptingApi = deps?.scripting ?? chromeApi?.scripting;
  if (!tabsApi) {
    return null;
  }

  try {
    return (await tabsApi.sendMessage(tabId, message)) as T;
  } catch {
    if (!scriptingApi) {
      return null;
    }
    await scriptingApi.executeScript({
      target: { tabId },
      files: ["content.js"],
    });
    return (await tabsApi.sendMessage(tabId, message)) as T;
  }
}

/**
 * 指定ウィンドウの Side Panel を開く
 */
export async function openSidePanelForWindow(
  windowId: number,
  sidePanelApi: SidePanelOpenApiLike | undefined = getChromeApi()?.sidePanel,
): Promise<void> {
  if (!sidePanelApi || windowId < 0) {
    return;
  }
  await sidePanelApi.open({ windowId });
}

/**
 * 拡張側へ同期完了を通知する
 */
export async function notifySyncContentScripts(): Promise<void> {
  const chromeRuntime = (
    globalThis as {
      chrome?: {
        runtime?: { sendMessage?: (msg: unknown) => Promise<unknown> };
      };
    }
  ).chrome?.runtime;
  try {
    await chromeRuntime?.sendMessage?.({
      type: ANCHORNOTE_MESSAGE_TYPES.SYNC_CONTENT_SCRIPTS,
    });
  } catch {
    // ignore when SW is not ready
  }
}

/**
 * Element Picker がストレージへ保存した保留選択結果を取得しクリアする
 */
export async function consumePendingPickFromStorage(): Promise<PendingPickPayload | null> {
  const storage = getChromeApi()?.storage?.local;
  if (!storage) {
    return null;
  }
  const key = "anchornote_pending_pick";
  try {
    const result = await storage.get(key);
    const raw = result[key];
    if (typeof raw !== "object" || raw === null) {
      return null;
    }
    const obj = raw as Partial<PendingPickPayload>;
    if (typeof obj.selector !== "string" || !obj.selector) {
      return null;
    }
    await storage.remove?.(key);
    return {
      selector: obj.selector,
      fallbacks: Array.isArray(obj.fallbacks)
        ? obj.fallbacks.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
      textHint: typeof obj.textHint === "string" ? obj.textHint : undefined,
      url: typeof obj.url === "string" ? obj.url : undefined,
      pickedAt: typeof obj.pickedAt === "number" ? obj.pickedAt : undefined,
    };
  } catch {
    return null;
  }
}
