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
  REMINDER_SIDEPANEL_COMMAND,
  REMINDER_SIDEPANEL_PORT_NAME,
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
  type SidePanelOpenApiLike,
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
  CommandHandlerDeps,
  CommandTabLike,
  ContextMenuClickInfoLike,
  ContextMenusApiLike,
  ContextMenusCreateProperties,
  NotificationsApiLike,
  SidePanelBehaviorApi,
  SidePanelOpenApi,
  SidePanelOpenApiLike,
  SidePanelPortLike,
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

function openSidePanel(
  tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeBackgroundApi();
  const sidePanel = deps?.sidePanel ?? chromeApi?.sidePanel;
  if (!sidePanel?.open) {
    return Promise.resolve();
  }
  const openApi: SidePanelOpenApi = {
    open: sidePanel.open.bind(sidePanel),
    close: sidePanel.close?.bind(sidePanel),
  };
  const getLastFocusedWindow =
    deps?.getLastFocusedWindow ??
    (() =>
      chromeApi?.windows?.getLastFocused
        ? chromeApi.windows.getLastFocused()
        : Promise.resolve<{ id?: number }>({}));

  return openSidePanelForTab(openApi, tab, { getLastFocusedWindow });
}

/**
 * 右クリックメニュー（選択文字列から Side Panel 登録起動）を登録する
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
export function handleContextMenuClick(
  info: ContextMenuClickInfoLike,
  tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  if (info.menuItemId !== CONTEXT_MENU_ADD_SELECTION_ID) {
    return Promise.resolve();
  }

  const chromeApi = getChromeBackgroundApi();
  const storageArea =
    deps?.sessionStorage ??
    chromeApi?.storage?.session ??
    chromeApi?.storage?.local;

  // ユーザージェスチャー保持のため await を挟まず同期的に Side Panel を開く
  const openPromise = openSidePanel(tab, deps).catch((err: unknown) => {
    console.error("Failed to open side panel from context menu:", err);
  });

  const savePromise = info.selectionText
    ? savePendingDraftText(info.selectionText, storageArea).then(
        () => undefined,
      )
    : Promise.resolve();

  return Promise.all([openPromise, savePromise]).then(() => undefined);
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

const sidePanelController = createSidePanelBackground({
  commandName: REMINDER_SIDEPANEL_COMMAND,
  portName: REMINDER_SIDEPANEL_PORT_NAME,
});

export const {
  clearRegisteredSidePanelPorts,
  registerSidePanelPort,
  initSidePanelBehavior,
  handleCommand,
} = sidePanelController;

sidePanelController.registerServiceWorkerListeners();
registerServiceWorkerListeners();
