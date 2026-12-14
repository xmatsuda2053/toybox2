import type {
  ContextMenusApiLike,
  ContextMenuClickInfoLike,
} from "@shared/utils";
import {
  REMINDER_NOTIFICATION_PREFIX,
  type ReminderRecord,
} from "./models/reminder.model";
import {
  appendPopupIds,
  clearPopupIds,
  loadPopupWindowId,
  loadReminders,
  loadSettings,
  markRemindersNotified,
  removePopupIdFromStorage,
  runLifecycleCleanup,
  savePopupWindowId,
  snoozeReminder,
  type LocalStorageAreaLike,
  type StorageOnChangedLike,
} from "./storage/reminder-storage";
import type { SessionStorageAreaLike } from "./storage/pending-draft-storage";
import {
  extractNotificationBody,
  extractReminderTitle,
  findDueReminders,
} from "./utils/reminder.utils";

export const REMINDER_DUE_ALARM_NAME = "reminder:due";
export const REMINDER_CLEANUP_ALARM_NAME = "reminder:cleanup";
export { REMINDER_NOTIFICATION_PREFIX };
export const NOTIFICATION_POPUP_PAGE = "notification.html";

const CLEANUP_INTERVAL_MINUTES = 60;
const NOTIFICATION_ICON_URL = "icons/icon-128.png";
const POPUP_WINDOW_WIDTH = 400;
const POPUP_WINDOW_HEIGHT = 480;

export interface TabsApiLike {
  create?: (options: {
    url: string;
  }) => Promise<{ id?: number; windowId?: number } | undefined>;
  update?: (
    tabId: number,
    updateProperties: { active?: boolean },
  ) => Promise<{ id?: number; windowId?: number } | undefined>;
}

export interface RuntimeContextLike {
  readonly tabId?: number;
  readonly windowId?: number;
}

export interface RuntimeApiLike {
  getURL?: (path: string) => string;
  getContexts?: (filter: {
    contextTypes?: readonly string[];
    documentUrls?: readonly string[];
  }) => Promise<RuntimeContextLike[]>;
  onInstalled?: { addListener: (cb: () => void) => void };
  onStartup?: { addListener: (cb: () => void) => void };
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

export interface WindowsApiLike {
  create?: (options: {
    url: string;
    type: "popup";
    width?: number;
    height?: number;
    focused?: boolean;
  }) => Promise<{ id?: number } | undefined>;
  update?: (
    windowId: number,
    updateInfo: { focused?: boolean },
  ) => Promise<{ id?: number } | undefined>;
  remove?: (windowId: number) => Promise<void>;
  onRemoved?: {
    addListener: (cb: (windowId: number) => void) => void;
  };
}

export interface BackgroundDeps {
  readonly localStorage?: LocalStorageAreaLike;
  readonly sessionStorage?: SessionStorageAreaLike;
  readonly tabs?: TabsApiLike;
  readonly runtime?: RuntimeApiLike;
  readonly alarms?: AlarmsApiLike;
  readonly notifications?: NotificationsApiLike;
  readonly windows?: WindowsApiLike;
  readonly getPopupUrl?: () => string;
  readonly getLastFocusedWindow?: () => Promise<{ id?: number }>;
  readonly now?: () => number;
}

export interface ChromeBackgroundGlobalLike {
  action?: {
    onClicked?: { addListener: (cb: () => void) => void };
  };
  commands?: {
    onCommand?: { addListener: (cb: (command: string) => void) => void };
  };
  tabs?: TabsApiLike;
  contextMenus?: ContextMenusApiLike & {
    onClicked?: {
      addListener: (
        cb: (
          info: ContextMenuClickInfoLike,
          tab?: { id?: number; windowId?: number },
        ) => void,
      ) => void;
    };
  };
  alarms?: AlarmsApiLike;
  notifications?: NotificationsApiLike;
  windows?: WindowsApiLike & {
    getLastFocused?: () => Promise<{ id?: number }>;
  };
  storage?: {
    local?: LocalStorageAreaLike & SessionStorageAreaLike;
    session?: SessionStorageAreaLike;
    onChanged?: StorageOnChangedLike;
  };
  runtime?: RuntimeApiLike;
}

export function getChromeBackgroundApi():
  ChromeBackgroundGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeBackgroundGlobalLike }).chrome;
}

/**
 * 次に到来する予定リマインダーに合わせてアラームを再スケジュールする
 */
export async function syncNextAlarm(deps?: BackgroundDeps): Promise<void> {
  const chromeApi = getChromeBackgroundApi();
  const alarms = deps?.alarms ?? chromeApi?.alarms;
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  const now = (deps?.now ?? Date.now)();
  if (!alarms) return;

  const reminders = await loadReminders(localStorage);
  const scheduledTimes = reminders
    .filter(
      (item): item is ReminderRecord & { scheduledAt: number } =>
        item.status === "scheduled" && item.scheduledAt !== null,
    )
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
 * 常駐通知ポップアップウィンドウを開くか、既に存在する場合は前面フォーカスする
 */
export async function openOrFocusNotificationPopup(
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeBackgroundApi();
  const windowsApi = deps?.windows ?? chromeApi?.windows;
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  if (!windowsApi?.create) return;

  const existingId = await loadPopupWindowId(localStorage);
  if (existingId !== null && windowsApi.update) {
    try {
      await windowsApi.update(existingId, { focused: true });
      return;
    } catch {
      await savePopupWindowId(null, localStorage);
    }
  }

  const popupUrl =
    deps?.getPopupUrl?.() ??
    chromeApi?.runtime?.getURL?.(NOTIFICATION_POPUP_PAGE) ??
    NOTIFICATION_POPUP_PAGE;
  const created = await windowsApi.create({
    url: popupUrl,
    type: "popup",
    width: POPUP_WINDOW_WIDTH,
    height: POPUP_WINDOW_HEIGHT,
    focused: true,
  });
  if (typeof created?.id === "number") {
    await savePopupWindowId(created.id, localStorage);
  }
}

/**
 * 通知ポップアップウィンドウ閉鎖時のクリーンアップ処理
 */
export async function handlePopupWindowRemoved(
  windowId: number,
  deps?: BackgroundDeps,
): Promise<void> {
  const localStorage =
    deps?.localStorage ?? getChromeBackgroundApi()?.storage?.local;
  const trackedId = await loadPopupWindowId(localStorage);
  if (trackedId === null || trackedId !== windowId) return;

  await savePopupWindowId(null, localStorage);
  await clearPopupIds(localStorage);
}

async function issueOsNotification(
  notifications: NotificationsApiLike,
  item: { readonly id: string; readonly description: string },
  snoozeMinutes: number,
  iconUrl: string,
): Promise<void> {
  try {
    await notifications.create(`${REMINDER_NOTIFICATION_PREFIX}${item.id}`, {
      type: "basic",
      iconUrl,
      title: extractReminderTitle(item.description),
      message: extractNotificationBody(item.description),
      buttons: [
        { title: `スヌーズ (${snoozeMinutes}分)` },
        { title: "閉じる" },
      ],
      priority: 2,
      requireInteraction: true,
    });
  } catch (err: unknown) {
    console.error("Failed to create OS notification:", err);
  }
}

/**
 * 期限到来済みかつ未通知のリマインダーを検知し、OS 通知・常駐ポップアップを発行する
 */
export async function processDueReminders(
  deps?: BackgroundDeps,
): Promise<void> {
  const chromeApi = getChromeBackgroundApi();
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  const notifications = deps?.notifications ?? chromeApi?.notifications;
  const now = (deps?.now ?? Date.now)();

  const reminders = await runLifecycleCleanup({
    storage: localStorage,
    now,
  });
  const dueList = findDueReminders(reminders, now);

  if (dueList.length > 0 && (notifications || deps?.windows)) {
    const settings = await loadSettings(localStorage);
    const notifiedIds: string[] = [];
    const iconUrl =
      chromeApi?.runtime?.getURL?.(NOTIFICATION_ICON_URL) ??
      NOTIFICATION_ICON_URL;

    for (const item of dueList) {
      if (settings.osNotification && notifications) {
        await issueOsNotification(
          notifications,
          item,
          settings.snoozeMinutes,
          iconUrl,
        );
      }
      notifiedIds.push(item.id);
    }

    await markRemindersNotified(notifiedIds, {
      storage: localStorage,
      now,
    });

    if (settings.persistentPopup) {
      await appendPopupIds(notifiedIds, localStorage);
      await openOrFocusNotificationPopup(deps);
    }
  }

  await syncNextAlarm(deps);
}

/**
 * 定期クリーンアップ用アラームを登録する
 */
export async function ensureCleanupAlarm(deps?: BackgroundDeps): Promise<void> {
  const alarms = deps?.alarms ?? getChromeBackgroundApi()?.alarms;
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
    const chromeApi = getChromeBackgroundApi();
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

async function clearPopupEntryAndCloseIfEmpty(
  reminderId: string | null,
  deps?: BackgroundDeps,
): Promise<void> {
  if (!reminderId) return;
  const chromeApi = getChromeBackgroundApi();
  const localStorage = deps?.localStorage ?? chromeApi?.storage?.local;
  const remaining = await removePopupIdFromStorage(reminderId, localStorage);
  if (remaining.length > 0) return;

  const popupWindowId = await loadPopupWindowId(localStorage);
  if (popupWindowId === null) return;

  const windowsApi = deps?.windows ?? chromeApi?.windows;
  try {
    await windowsApi?.remove?.(popupWindowId);
  } catch {
    // すでに閉じられている場合は無視
  }
  await savePopupWindowId(null, localStorage);
}

async function dismissNotificationEntry(
  notificationId: string,
  reminderId: string | null,
  deps?: BackgroundDeps,
): Promise<void> {
  const notifications =
    deps?.notifications ?? getChromeBackgroundApi()?.notifications;
  await clearPopupEntryAndCloseIfEmpty(reminderId, deps);
  await notifications?.clear(notificationId);
}

/**
 * OS 通知のアクションボタン押下時のハンドラ
 */
export async function handleNotificationButtonClick(
  notificationId: string,
  buttonIndex: number,
  deps?: BackgroundDeps,
): Promise<void> {
  const localStorage =
    deps?.localStorage ?? getChromeBackgroundApi()?.storage?.local;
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

  await dismissNotificationEntry(notificationId, reminderId, deps);
}

/**
 * OS 通知本体クリック時のハンドラ
 */
export async function handleNotificationClick(
  notificationId: string,
  deps?: BackgroundDeps,
): Promise<void> {
  const reminderId = extractReminderIdFromNotification(notificationId);
  await dismissNotificationEntry(notificationId, reminderId, deps);
}
