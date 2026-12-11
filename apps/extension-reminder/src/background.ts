import {
  setupContextMenus as setupExtensionContextMenus,
  type ContextMenuClickInfoLike,
  type ContextMenusApiLike,
  type ContextMenusCreateProperties,
} from "@shared/utils";
import {
  REMINDER_BOARD_COMMAND,
  REMINDER_BOARD_PAGE,
} from "./models/reminder.model";
import {
  REMINDERS_STORAGE_KEY,
  type StorageChangeRecord,
} from "./storage/reminder-storage";
import { savePendingDraftText } from "./storage/pending-draft-storage";
import {
  ensureCleanupAlarm,
  getChromeBackgroundApi,
  handleAlarm,
  handleNotificationButtonClick,
  handleNotificationClick,
  handlePopupWindowRemoved,
  processDueReminders,
  type AlarmsApiLike,
  type BackgroundDeps,
  type NotificationsApiLike,
  type RuntimeApiLike,
  type RuntimeContextLike,
  type TabsApiLike,
  type WindowsApiLike,
} from "./background-notifications";

export const CONTEXT_MENU_ADD_SELECTION_ID = "reminder-add-selection";
export const CONTEXT_MENU_ADD_SELECTION_TITLE = "「%s」をリマインダー登録";

export interface BrowserTabLike {
  readonly id?: number;
  readonly windowId?: number;
}

export type {
  AlarmsApiLike,
  BackgroundDeps,
  ContextMenuClickInfoLike,
  ContextMenusApiLike,
  ContextMenusCreateProperties,
  NotificationsApiLike,
  RuntimeApiLike,
  RuntimeContextLike,
  TabsApiLike,
  WindowsApiLike,
};

export {
  ensureCleanupAlarm,
  handleAlarm,
  handleNotificationButtonClick,
  handleNotificationClick,
  handlePopupWindowRemoved,
  NOTIFICATION_POPUP_PAGE,
  openOrFocusNotificationPopup,
  processDueReminders,
  REMINDER_CLEANUP_ALARM_NAME,
  REMINDER_DUE_ALARM_NAME,
  REMINDER_NOTIFICATION_PREFIX,
  syncNextAlarm,
} from "./background-notifications";

const CONTEXT_MENU_ITEMS: readonly ContextMenusCreateProperties[] = [
  {
    id: CONTEXT_MENU_ADD_SELECTION_ID,
    title: CONTEXT_MENU_ADD_SELECTION_TITLE,
    contexts: ["selection"],
  },
];

function resolveBoardUrl(deps?: BackgroundDeps): string {
  const chromeApi = getChromeBackgroundApi();
  return (
    deps?.runtime?.getURL?.(REMINDER_BOARD_PAGE) ??
    chromeApi?.runtime?.getURL?.(REMINDER_BOARD_PAGE) ??
    REMINDER_BOARD_PAGE
  );
}

async function findExistingBoardContext(
  boardUrl: string,
  runtime: RuntimeApiLike | undefined,
): Promise<RuntimeContextLike | undefined> {
  if (!runtime?.getContexts) {
    return undefined;
  }
  const contexts = await runtime.getContexts({
    contextTypes: ["TAB"],
    documentUrls: [boardUrl],
  });
  return contexts.find(
    (ctx) => typeof ctx.tabId === "number" && ctx.tabId >= 0,
  );
}

/**
 * 独自タブ管理画面を開くか、既に開いている場合はそのタブ・ウィンドウを前面フォーカスする
 */
export async function openOrFocusBoardTab(
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeBackgroundApi();
  const tabsApi = deps?.tabs ?? chromeApi?.tabs;
  const windowsApi = deps?.windows ?? chromeApi?.windows;
  const runtimeApi = deps?.runtime ?? chromeApi?.runtime;
  const boardUrl = resolveBoardUrl(deps);

  const existing = await findExistingBoardContext(boardUrl, runtimeApi);
  if (existing && typeof existing.tabId === "number") {
    await tabsApi?.update?.(existing.tabId, { active: true });
    if (typeof existing.windowId === "number" && existing.windowId >= 0) {
      await windowsApi?.update?.(existing.windowId, { focused: true });
    }
    return;
  }

  await tabsApi?.create?.({ url: boardUrl });
}

/**
 * 拡張機能アイコン押下時のハンドラ
 */
export function handleActionClick(deps?: BackgroundDeps): Promise<void> {
  return openOrFocusBoardTab(deps);
}

/**
 * ショートカットコマンド実行時のハンドラ
 */
export function handleCommand(
  command: string,
  _tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  if (command !== REMINDER_BOARD_COMMAND) {
    return Promise.resolve();
  }
  return openOrFocusBoardTab(deps);
}

/**
 * 右クリックメニュー（選択文字列から独自タブ登録起動）を登録する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeBackgroundApi()
    ?.contextMenus,
): Promise<void> {
  return setupExtensionContextMenus(CONTEXT_MENU_ITEMS, contextMenusApi);
}

/**
 * 右クリックメニュークリック時の処理を実行する
 */
export async function handleContextMenuClick(
  info: ContextMenuClickInfoLike,
  _tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  if (info.menuItemId !== CONTEXT_MENU_ADD_SELECTION_ID) {
    return;
  }

  const chromeApi = getChromeBackgroundApi();
  const storageArea =
    deps?.sessionStorage ??
    chromeApi?.storage?.session ??
    chromeApi?.storage?.local;

  if (info.selectionText) {
    await savePendingDraftText(info.selectionText, storageArea);
  }

  await openOrFocusBoardTab(deps).catch((err: unknown) => {
    console.error("Failed to open board tab from context menu:", err);
  });
}

function registerServiceWorkerListeners(): void {
  const chromeApi = getChromeBackgroundApi();
  if (!chromeApi) return;

  const bootstrap = () => {
    void setupContextMenus();
    void ensureCleanupAlarm();
    void processDueReminders();
  };

  chromeApi.runtime?.onInstalled?.addListener(bootstrap);
  chromeApi.runtime?.onStartup?.addListener(() => {
    void ensureCleanupAlarm();
    void processDueReminders();
  });
  chromeApi.action?.onClicked?.addListener(() => {
    void handleActionClick();
  });
  chromeApi.commands?.onCommand?.addListener((command) => {
    void handleCommand(command);
  });
  chromeApi.contextMenus?.onClicked?.addListener((info, tab) => {
    void handleContextMenuClick(info, tab);
  });
  chromeApi.alarms?.onAlarm?.addListener((alarm) => {
    void handleAlarm(alarm);
  });
  chromeApi.notifications?.onButtonClicked?.addListener(
    (notificationId, buttonIndex) => {
      void handleNotificationButtonClick(notificationId, buttonIndex);
    },
  );
  chromeApi.notifications?.onClicked?.addListener((notificationId) => {
    void handleNotificationClick(notificationId);
  });
  chromeApi.windows?.onRemoved?.addListener((windowId) => {
    void handlePopupWindowRemoved(windowId);
  });
  chromeApi.storage?.onChanged?.addListener(
    (changes: Record<string, StorageChangeRecord>, areaName: string) => {
      if (areaName === "local" && REMINDERS_STORAGE_KEY in changes) {
        void processDueReminders();
      }
    },
  );
}

registerServiceWorkerListeners();
