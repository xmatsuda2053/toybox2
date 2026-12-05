import type { ExtensionThemeMode } from "@shared/utils";

export type ThemeMode = ExtensionThemeMode;

/**
 * リマインダーの状態コード
 */
export type ReminderStatus = "scheduled" | "notified" | "deleted";

/**
 * リマインダー本体レコード
 */
export interface ReminderRecord {
  readonly id: string;
  readonly description: string;
  readonly scheduledAt: number;
  readonly notifiedAt: number | null;
  readonly snoozedCount: number;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly deletedAt: number | null;
  readonly status: ReminderStatus;
}

/**
 * リマインダー設定値
 */
export interface ReminderSettings {
  readonly snoozeMinutes: number;
  readonly autoTrashDays: number;
  readonly autoPurgeDays: number;
  readonly osNotification: boolean;
  readonly persistentPopup: boolean;
}

/**
 * 既定のリマインダー設定値
 */
export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  snoozeMinutes: 10,
  autoTrashDays: 7,
  autoPurgeDays: 14,
  osNotification: true,
  persistentPopup: true,
} as const;

export const REMINDER_SIDEPANEL_COMMAND = "open-reminder-sidepanel";
export const REMINDER_SIDEPANEL_PORT_NAME = "reminder-sidepanel";
export const REMINDER_NOTIFICATION_PREFIX = "reminder:";
