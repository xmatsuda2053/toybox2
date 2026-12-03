import {
  createSidePanelBackground,
  type CommandHandlerDeps,
  type CommandTabLike,
  type SidePanelBehaviorApi,
  type SidePanelOpenApi,
  type SidePanelPortLike,
} from "@shared/utils";
import {
  REMINDER_SIDEPANEL_COMMAND,
  REMINDER_SIDEPANEL_PORT_NAME,
} from "./models/reminder.model";
import {
  loadReminders,
  loadSettings,
  markRemindersNotified,
  REMINDERS_STORAGE_KEY,
  runLifecycleCleanup,
  snoozeReminder,
  type LocalStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "./storage/reminder-storage";
import {
  savePendingDraftText,
  type SessionStorageAreaLike,
} from "./storage/pending-draft-storage";
import {
  extractNotificationBody,
  extractReminderTitle,
  findDueReminders,
} from "./utils/reminder.utils";

export const CONTEXT_MENU_ADD_SELECTION_ID = "reminder-add-selection";
export const CONTEXT_MENU_ADD_SELECTION_TITLE = "「%s」をリマインダー登録";

export const REMINDER_DUE_ALARM_NAME = "reminder:due";
export const REMINDER_CLEANUP_ALARM_NAME = "reminder:cleanup";
export const REMINDER_NOTIFICATION_PREFIX = "reminder:";
const CLEANUP_INTERVAL_MINUTES = 60;
const NOTIFICATION_ICON_URL = "icons/icon-128.png";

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
      cb: (info: ContextMenuClickInfoLike, tab?: BrowserTabLike) => void,
    ) => void;
  };
}

export interface ContextMenuClickInfoLike {
  readonly menuItemId: string | number;
  readonly selectionText?: string;
}

export interface BrowserTabLike {
  readonly id?: number;
  readonly windowId?: number;
}

export type {
  CommandHandlerDeps,
  CommandTabLike,
  SidePanelBehaviorApi,
  SidePanelOpenApi,
  SidePanelPortLike,
};

export interface SidePanelOpenApiLike {
  open?: (options: { windowId?: number; tabId?: number }) => Promise<void>;
  close?: (options: { windowId?: number; tabId?: number }) => Promise<void>;
}

export interface AlarmsApiLike {
  create: (
    name: string,
    alarmInfo: { when?: number; periodInMinutes?: number },
  ) => Promise<void> | void;
  clear: (name: string) => Promise<boolean> | void;
  onAlarm?: {
    addListener: (cb: (alarm: { name: string }) => void) => void;
  };
}

export interface NotificationsApiLike {
  create: (
    notificationId: string,
    options: {
      type: "basic";
      iconUrl: string;
      title: string;
      message: string;
      buttons?: Array<{ title: string }>;
      priority?: number;
      requireInteraction?: boolean;
    },
  ) => Promise<string | undefined> | void;
  clear: (notificationId: string) => Promise<boolean> | void;
  onButtonClicked?: {
    addListener: (
      cb: (notificationId: string, buttonIndex: number) => void,
    ) => void;
  };
  onClicked?: {
    addListener: (cb: (notificationId: string) => void) => void;
  };
}

export interface BackgroundDeps {
  readonly localStorage?: LocalStorageAreaLike;
  readonly sessionStorage?: SessionStorageAreaLike;
  readonly sidePanel?: SidePanelOpenApiLike;
  readonly alarms?: AlarmsApiLike;
  readonly notifications?: NotificationsApiLike;
  readonly getLastFocusedWindow?: () => Promise<{ id?: number }>;
  readonly now?: () => number;
}

interface ChromeBackgroundGlobalLike {
  sidePanel?: SidePanelOpenApiLike & Partial<SidePanelBehaviorApi>;
  contextMenus?: ContextMenusApiLike;
  alarms?: AlarmsApiLike;
  notifications?: NotificationsApiLike;
  windows?: {
    getLastFocused: () => Promise<{ id?: number }>;
  };
  storage?: {
    local?: LocalStorageAreaLike & SessionStorageAreaLike;
    session?: SessionStorageAreaLike;
    onChanged?: StorageOnChangedLike;
  };
  runtime?: {
    onInstalled?: { addListener: (cb: () => void) => void };
    onStartup?: { addListener: (cb: () => void) => void };
  };
}

function getChromeApi(): ChromeBackgroundGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeBackgroundGlobalLike }).chrome;
}

function openSidePanel(
  tab?: BrowserTabLike,
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeApi();
  const sidePanel = deps?.sidePanel ?? chromeApi?.sidePanel;
  if (!sidePanel?.open) {
    return Promise.resolve();
  }

  if (typeof tab?.windowId === "number") {
    return sidePanel.open({ windowId: tab.windowId });
  }
  if (typeof tab?.id === "number") {
    return sidePanel.open({ tabId: tab.id });
  }

  const getWindow =
    deps?.getLastFocusedWindow ??
    (() =>
      chromeApi?.windows
        ? chromeApi.windows.getLastFocused()
        : Promise.resolve<{ id?: number }>({}));

  return getWindow().then((win) => {
    if (typeof win.id === "number") {
      return sidePanel.open?.({ windowId: win.id }) ?? Promise.resolve();
    }
    return Promise.resolve();
  });
}

/**
 * 右クリックメニュー（選択文字列から Side Panel 登録起動）を登録する
 */
export function setupContextMenus(
  contextMenusApi: ContextMenusApiLike | undefined = getChromeApi()
    ?.contextMenus,
): Promise<void> {
  if (!contextMenusApi) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const createMenus = () => {
      contextMenusApi.create({
        id: CONTEXT_MENU_ADD_SELECTION_ID,
        title: CONTEXT_MENU_ADD_SELECTION_TITLE,
        contexts: ["selection"],
      });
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

  const chromeApi = getChromeApi();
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

/**
 * 次に到来する予定リマインダーに合わせてアラームを再スケジュールする
 */
export async function syncNextAlarm(deps?: BackgroundDeps): Promise<void> {
  const chromeApi = getChromeApi();
  const alarms = deps?.alarms ?? chromeApi?.alarms;
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  const now = (deps?.now ?? Date.now)();
  if (!alarms) return;

  const reminders = await loadReminders(localStorage);
  const scheduledTimes = reminders
    .filter((item) => item.status === "scheduled")
    .map((item) => item.scheduledAt);

  if (scheduledTimes.length === 0) {
    await alarms.clear(REMINDER_DUE_ALARM_NAME);
    return;
  }

  const nextAt = Math.min(...scheduledTimes);
  await alarms.create(REMINDER_DUE_ALARM_NAME, {
    when: Math.max(now, nextAt),
  });
}

/**
 * 期限到来済みかつ未通知のリマインダーを検知し、OS 通知を発行する
 */
export async function processDueReminders(
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeApi();
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  const notifications = deps?.notifications ?? chromeApi?.notifications;
  const now = (deps?.now ?? Date.now)();

  const reminders = await runLifecycleCleanup({
    storage: localStorage,
    now,
  });
  const dueList = findDueReminders(reminders, now);

  if (dueList.length > 0 && notifications) {
    const settings = await loadSettings(localStorage);
    const notifiedIds: string[] = [];

    for (const item of dueList) {
      await notifications.create(`${REMINDER_NOTIFICATION_PREFIX}${item.id}`, {
        type: "basic",
        iconUrl: NOTIFICATION_ICON_URL,
        title: extractReminderTitle(item.description),
        message: extractNotificationBody(item.description),
        buttons: [
          { title: `スヌーズ (${settings.snoozeMinutes}分)` },
          { title: "閉じる" },
        ],
        priority: 2,
        requireInteraction: true,
      });
      notifiedIds.push(item.id);
    }

    await markRemindersNotified(notifiedIds, {
      storage: localStorage,
      now,
    });
  }

  await syncNextAlarm(deps);
}

/**
 * 定期クリーンアップ用アラームを登録する
 */
export async function ensureCleanupAlarm(deps?: BackgroundDeps): Promise<void> {
  const alarms = deps?.alarms ?? getChromeApi()?.alarms;
  if (!alarms) return;

  await alarms.create(REMINDER_CLEANUP_ALARM_NAME, {
    periodInMinutes: CLEANUP_INTERVAL_MINUTES,
  });
}

/**
 * アラーム発火時のハンドラ
 */
export async function handleAlarm(
  alarm: { name: string },
  deps?: BackgroundDeps,
): Promise<void> {
  if (alarm.name === REMINDER_DUE_ALARM_NAME) {
    await processDueReminders(deps);
    return;
  }

  if (alarm.name === REMINDER_CLEANUP_ALARM_NAME) {
    const chromeApi = getChromeApi();
    const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
    const now = (deps?.now ?? Date.now)();
    await runLifecycleCleanup({ storage: localStorage, now });
    await syncNextAlarm(deps);
  }
}

function extractReminderIdFromNotification(
  notificationId: string,
): string | null {
  if (!notificationId.startsWith(REMINDER_NOTIFICATION_PREFIX)) {
    return null;
  }
  const id = notificationId.slice(REMINDER_NOTIFICATION_PREFIX.length);
  return id || null;
}

/**
 * OS 通知のアクションボタン押下時のハンドラ
 */
export async function handleNotificationButtonClick(
  notificationId: string,
  buttonIndex: number,
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeApi();
  const notifications = deps?.notifications ?? chromeApi?.notifications;
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  const reminderId = extractReminderIdFromNotification(notificationId);

  if (reminderId && buttonIndex === 0) {
    const settings = await loadSettings(localStorage);
    const now = (deps?.now ?? Date.now)();
    await snoozeReminder(reminderId, settings.snoozeMinutes, {
      storage: localStorage,
      now,
    });
    await syncNextAlarm(deps);
  }

  await notifications?.clear(notificationId);
}

/**
 * OS 通知本体クリック時のハンドラ
 */
export async function handleNotificationClick(
  notificationId: string,
  deps?: BackgroundDeps,
): Promise<void> {
  const notifications = deps?.notifications ?? getChromeApi()?.notifications;
  await notifications?.clear(notificationId);
}

function registerServiceWorkerListeners(): void {
  const chromeApi = getChromeApi();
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
