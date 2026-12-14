import { format } from "@shared/utils";
import {
  DEFAULT_REMINDER_SETTINGS,
  type ReminderRecord,
  type ReminderSettings,
  type ReminderStatus,
} from "../models/reminder.model";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const FALLBACK_TITLE = "（無題のリマインダー）";
const FALLBACK_NOTIFICATION_BODY = "予定時刻になりました";

const padTwoDigits = (n: number): string => String(n).padStart(2, "0");

function splitNonEmptyLines(description: string): string[] {
  return description
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd());
}

/**
 * 説明の1行目（先頭空行を除く最初の非空行）をタイトルとして抽出する
 */
export function extractReminderTitle(description: string): string {
  const lines = splitNonEmptyLines(description);
  const firstNonEmpty = lines.find((line) => line.trim().length > 0);
  return firstNonEmpty ? firstNonEmpty.trim() : FALLBACK_TITLE;
}

/**
 * 説明の2行目以降を通知本文として抽出する（1行のみ時は補足文言を返す）
 */
export function extractNotificationBody(description: string): string {
  const lines = splitNonEmptyLines(description);
  const firstIdx = lines.findIndex((line) => line.trim().length > 0);
  if (firstIdx < 0) {
    return FALLBACK_NOTIFICATION_BODY;
  }

  const rest = lines
    .slice(firstIdx + 1)
    .join("\n")
    .trim();
  return rest.length > 0 ? rest : FALLBACK_NOTIFICATION_BODY;
}

/**
 * 説明の2行目以降を1行のプレビュー文字列として抽出する
 */
export function extractSummaryPreview(description: string): string {
  const lines = splitNonEmptyLines(description);
  const firstIdx = lines.findIndex((line) => line.trim().length > 0);
  if (firstIdx < 0) return "";

  return lines
    .slice(firstIdx + 1)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join(" / ");
}

/**
 * "yyyy-MM-dd HH:mm" 形式の日時文字列をローカルタイムの Unix ミリ秒へ変換する
 */
export function parseReminderDateTimeValue(value: string): number | null {
  const trimmed = value.trim();
  const match = trimmed.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})$/,
  );
  if (!match) return null;

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  const hour = Number.parseInt(match[4], 10);
  const minute = Number.parseInt(match[5], 10);

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  const dateObj = new Date(year, month - 1, day, hour, minute, 0, 0);
  dateObj.setFullYear(year);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    return null;
  }

  return dateObj.getTime();
}

/**
 * Unix ミリ秒を datepicker-input 用の "yyyy-MM-dd HH:mm" 形式へ変換する
 */
export function formatReminderDateTimeValue(timestamp: number): string {
  const dateObj = new Date(timestamp);
  if (Number.isNaN(dateObj.getTime())) return "";
  return `${format(dateObj, "yyyy-MM-dd")} ${padTwoDigits(dateObj.getHours())}:${padTwoDigits(dateObj.getMinutes())}`;
}

/**
 * Unix ミリ秒を一覧表示用の "yyyy-MM-dd (EEE) HH:mm" 形式へ変換する
 */
export function formatReminderDisplayDateTime(timestamp: number): string {
  const dateObj = new Date(timestamp);
  if (Number.isNaN(dateObj.getTime())) return "";
  return `${format(dateObj, "yyyy-MM-dd (EEE)")} ${padTwoDigits(dateObj.getHours())}:${padTwoDigits(dateObj.getMinutes())}`;
}

/**
 * 期限が到来しており未通知のリマインダーを scheduledAt 昇順で抽出する
 */
export function findDueReminders(
  reminders: readonly ReminderRecord[],
  now: number = Date.now(),
): ReminderRecord[] {
  return reminders
    .filter(
      (item): item is ReminderRecord & { scheduledAt: number } =>
        item.status === "scheduled" &&
        item.scheduledAt !== null &&
        item.scheduledAt <= now,
    )
    .sort((a, b) => a.scheduledAt - b.scheduledAt);
}

function compareScheduledReminders(
  a: ReminderRecord,
  b: ReminderRecord,
): number {
  if (a.scheduledAt === null && b.scheduledAt === null) {
    return b.createdAt - a.createdAt;
  }
  if (a.scheduledAt === null) return -1;
  if (b.scheduledAt === null) return 1;
  return a.scheduledAt - b.scheduledAt;
}

/**
 * タブ種別に応じてリマインダー一覧をソートする
 */
export function sortReminders(
  reminders: readonly ReminderRecord[],
  status: ReminderStatus,
): ReminderRecord[] {
  const copy = [...reminders];
  if (status === "scheduled") {
    return copy.sort(compareScheduledReminders);
  }
  if (status === "notified") {
    return copy.sort(
      (a, b) => (b.notifiedAt ?? b.updatedAt) - (a.notifiedAt ?? a.updatedAt),
    );
  }
  return copy.sort(
    (a, b) => (b.deletedAt ?? b.updatedAt) - (a.deletedAt ?? a.updatedAt),
  );
}

/**
 * 検索クエリでリマインダー一覧を絞り込む
 */
export function filterRemindersByQuery(
  reminders: readonly ReminderRecord[],
  query: string,
): ReminderRecord[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...reminders];
  }
  return reminders.filter((item) =>
    item.description.toLowerCase().includes(normalized),
  );
}

function normalizePositiveInt(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  const truncated = Math.trunc(value);
  return truncated < 1 ? 1 : truncated;
}

/**
 * リマインダー設定値を安全な正の整数へ正規化する
 */
export function normalizeReminderSettings(
  raw: Partial<ReminderSettings> | undefined,
): ReminderSettings {
  if (!raw) {
    return { ...DEFAULT_REMINDER_SETTINGS };
  }
  return {
    snoozeMinutes: normalizePositiveInt(
      raw.snoozeMinutes,
      DEFAULT_REMINDER_SETTINGS.snoozeMinutes,
    ),
    autoTrashDays: normalizePositiveInt(
      raw.autoTrashDays,
      DEFAULT_REMINDER_SETTINGS.autoTrashDays,
    ),
    autoPurgeDays: normalizePositiveInt(
      raw.autoPurgeDays,
      DEFAULT_REMINDER_SETTINGS.autoPurgeDays,
    ),
    osNotification:
      typeof raw.osNotification === "boolean"
        ? raw.osNotification
        : DEFAULT_REMINDER_SETTINGS.osNotification,
    persistentPopup:
      typeof raw.persistentPopup === "boolean"
        ? raw.persistentPopup
        : DEFAULT_REMINDER_SETTINGS.persistentPopup,
  };
}

/**
 * 経過日数に基づく自動論理削除・自動完全削除を適用する
 */
export function applyLifecycleCleanup(
  reminders: readonly ReminderRecord[],
  settings: ReminderSettings,
  now: number = Date.now(),
): { reminders: ReminderRecord[]; changed: boolean } {
  const trashThresholdMs = settings.autoTrashDays * MS_PER_DAY;
  const purgeThresholdMs = settings.autoPurgeDays * MS_PER_DAY;
  let changed = false;
  const next: ReminderRecord[] = [];

  for (const item of reminders) {
    if (item.status === "deleted") {
      const deletedAt = item.deletedAt ?? item.updatedAt;
      if (now - deletedAt >= purgeThresholdMs) {
        changed = true;
        continue;
      }
      next.push(item);
      continue;
    }

    if (
      item.status === "notified" &&
      item.notifiedAt !== null &&
      now - item.notifiedAt >= trashThresholdMs
    ) {
      changed = true;
      next.push({
        ...item,
        status: "deleted",
        deletedAt: now,
        updatedAt: now,
      });
      continue;
    }

    next.push(item);
  }

  return { reminders: next, changed };
}

/**
 * 既存の通知ポップアップ表示ID一覧に新規ID群を重複なく追記する
 */
export function mergePopupIds(
  currentIds: readonly string[],
  incomingIds: readonly string[],
): string[] {
  const seen = new Set(currentIds);
  const merged = [...currentIds];

  for (const id of incomingIds) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    merged.push(id);
  }

  return merged;
}

/**
 * 通知ポップアップ表示ID一覧から指定IDを除外する
 */
export function removePopupId(
  currentIds: readonly string[],
  targetId: string,
): string[] {
  return currentIds.filter((id) => id !== targetId);
}

/**
 * ポップアップ表示ID一覧に一致する未確認（status === "notified"）リマインダーを通知時刻降順で抽出する
 */
export function resolvePopupReminderItems(
  reminders: readonly ReminderRecord[],
  popupIds: readonly string[],
): ReminderRecord[] {
  if (popupIds.length === 0) return [];
  const idSet = new Set(popupIds);
  return reminders
    .filter((item) => item.status === "notified" && idSet.has(item.id))
    .sort(
      (a, b) =>
        (b.notifiedAt ?? b.updatedAt) - (a.notifiedAt ?? a.updatedAt) ||
        (a.scheduledAt ?? Number.MAX_SAFE_INTEGER) -
          (b.scheduledAt ?? Number.MAX_SAFE_INTEGER),
    );
}
