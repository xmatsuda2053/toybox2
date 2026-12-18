import { REMINDER_NOTIFICATION_PREFIX } from "../models/reminder.model";

export type ClearOsNotificationFn = (
  notificationId: string,
) => Promise<unknown>;

interface ChromeNotificationGlobalLike {
  notifications?: {
    clear: (notificationId: string) => Promise<boolean> | void;
  };
}

function defaultClearOsNotification(notificationId: string): Promise<unknown> {
  const api = (globalThis as { chrome?: ChromeNotificationGlobalLike }).chrome
    ?.notifications;
  if (!api) return Promise.resolve();
  return Promise.resolve(api.clear(notificationId));
}

/**
 * 指定リマインダーIDに紐づく OS デスクトップ通知を安全にクリアする
 */
export function clearReminderOsNotification(
  id: string,
  clearNotification?: ClearOsNotificationFn,
): Promise<unknown> {
  const clearFn = clearNotification ?? defaultClearOsNotification;
  return clearFn(`${REMINDER_NOTIFICATION_PREFIX}${id}`).catch(() => undefined);
}
