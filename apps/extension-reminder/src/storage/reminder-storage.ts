import {
  DEFAULT_REMINDER_SETTINGS,
  type ReminderRecord,
  type ReminderSettings,
} from "../models/reminder.model";
import {
  applyLifecycleCleanup,
  mergePopupIds,
  normalizeReminderSettings,
  removePopupId,
} from "../utils/reminder.utils";

export const REMINDERS_STORAGE_KEY = "reminder:items";
export const REMINDER_SETTINGS_STORAGE_KEY = "reminder:settings";
export const REMINDER_POPUP_IDS_STORAGE_KEY = "reminder:popupIds";
export const REMINDER_POPUP_WINDOW_ID_STORAGE_KEY = "reminder:popupWindowId";

export interface LocalStorageAreaLike {
  get: (key: string) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
}

export interface StorageChangeRecord {
  readonly oldValue?: unknown;
  readonly newValue?: unknown;
}

export type StorageChangeListener = (
  changes: Record<string, StorageChangeRecord>,
  areaName: string,
) => void;

export interface StorageOnChangedLike {
  addListener: (cb: StorageChangeListener) => void;
  removeListener: (cb: StorageChangeListener) => void;
}

export interface ReminderStorageOptions {
  readonly storage?: LocalStorageAreaLike;
  readonly now?: number;
  readonly createId?: () => string;
  readonly settings?: ReminderSettings;
  readonly currentReminders?: ReminderRecord[];
}

interface ChromeStorageGlobalLike {
  storage?: {
    local?: LocalStorageAreaLike;
    onChanged?: StorageOnChangedLike;
  };
}

function getDefaultLocalStorage(): LocalStorageAreaLike | undefined {
  return (globalThis as { chrome?: ChromeStorageGlobalLike }).chrome?.storage
    ?.local;
}

function defaultCreateId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `rem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isReminderRecord(value: unknown): value is ReminderRecord {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Partial<ReminderRecord>;
  return (
    typeof r.id === "string" &&
    typeof r.description === "string" &&
    (typeof r.scheduledAt === "number" || r.scheduledAt === null) &&
    typeof r.status === "string"
  );
}

/**
 * 保存済みリマインダー一覧を取得する
 */
export async function loadReminders(
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<ReminderRecord[]> {
  if (!storage) return [];

  try {
    const result = await storage.get(REMINDERS_STORAGE_KEY);
    const raw = result[REMINDERS_STORAGE_KEY];
    if (!Array.isArray(raw)) return [];
    return raw.filter(isReminderRecord);
  } catch {
    return [];
  }
}

/**
 * リマインダー一覧を保存する
 */
export async function saveReminders(
  reminders: readonly ReminderRecord[],
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<void> {
  if (!storage) return;
  await storage.set({ [REMINDERS_STORAGE_KEY]: [...reminders] });
}

async function mutateReminders(
  updater: (current: ReminderRecord[], now: number) => ReminderRecord[],
  options?: ReminderStorageOptions,
): Promise<ReminderRecord[]> {
  const storage = options?.storage ?? getDefaultLocalStorage();
  const now = options?.now ?? Date.now();
  const current = await loadReminders(storage);
  const next = updater(current, now);
  await saveReminders(next, storage);
  return next;
}

/**
 * リマインダーを新規作成して保存する
 */
export async function addReminder(
  input: { readonly description: string; readonly scheduledAt: number | null },
  options?: ReminderStorageOptions,
): Promise<ReminderRecord> {
  const now = options?.now ?? Date.now();
  const id = (options?.createId ?? defaultCreateId)();
  const record: ReminderRecord = {
    id,
    description: input.description,
    scheduledAt: input.scheduledAt,
    notifiedAt: null,
    snoozedCount: 0,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    status: "scheduled",
  };

  await mutateReminders((current) => [...current, record], {
    ...options,
    now,
  });
  return record;
}

async function updateSingleReminder(
  id: string,
  updater: (item: ReminderRecord, now: number) => ReminderRecord,
  options?: ReminderStorageOptions,
): Promise<ReminderRecord | null> {
  let updated: ReminderRecord | null = null;
  await mutateReminders(
    (current, now) =>
      current.map((item) => {
        if (item.id !== id) return item;
        updated = updater(item, now);
        return updated;
      }),
    options,
  );
  return updated;
}

/**
 * 既存リマインダーの内容・日時を更新し、予定状態へ戻す
 */
export async function updateReminder(
  id: string,
  changes: {
    readonly description: string;
    readonly scheduledAt: number | null;
  },
  options?: ReminderStorageOptions,
): Promise<ReminderRecord | null> {
  return updateSingleReminder(
    id,
    (item, now) => ({
      ...item,
      description: changes.description,
      scheduledAt: changes.scheduledAt,
      notifiedAt: null,
      deletedAt: null,
      updatedAt: now,
      status: "scheduled",
    }),
    options,
  );
}

/**
 * 指定 ID 群のリマインダーを通知済み状態へ更新する
 */
export async function markRemindersNotified(
  ids: readonly string[],
  options?: ReminderStorageOptions,
): Promise<ReminderRecord[]> {
  if (ids.length === 0) {
    return loadReminders(options?.storage);
  }
  const idSet = new Set(ids);
  return mutateReminders(
    (current, now) =>
      current.map((item) =>
        idSet.has(item.id)
          ? {
              ...item,
              status: "notified",
              notifiedAt: now,
              updatedAt: now,
            }
          : item,
      ),
    options,
  );
}

/**
 * 指定リマインダーを通知済状態へ移動する（ゴミ箱からの移動時は deletedAt を解除）
 */
export async function moveReminderToNotified(
  id: string,
  options?: ReminderStorageOptions,
): Promise<ReminderRecord | null> {
  return updateSingleReminder(
    id,
    (item, now) => ({
      ...item,
      notifiedAt: item.notifiedAt ?? now,
      deletedAt: null,
      updatedAt: now,
      status: "notified",
    }),
    options,
  );
}

/**
 * 指定リマインダーを指定分数後にスヌーズ再設定する
 */
export async function snoozeReminder(
  id: string,
  snoozeMinutes: number,
  options?: ReminderStorageOptions,
): Promise<ReminderRecord | null> {
  const safeMinutes = Math.max(1, Math.trunc(snoozeMinutes));
  return updateSingleReminder(
    id,
    (item, now) => ({
      ...item,
      scheduledAt: now + safeMinutes * 60_000,
      snoozedCount: item.snoozedCount + 1,
      deletedAt: null,
      updatedAt: now,
      status: "scheduled",
    }),
    options,
  );
}

/**
 * 指定リマインダーを論理削除（ゴミ箱移動）する
 */
export async function softDeleteReminder(
  id: string,
  options?: ReminderStorageOptions,
): Promise<ReminderRecord | null> {
  return updateSingleReminder(
    id,
    (item, now) => ({
      ...item,
      deletedAt: now,
      updatedAt: now,
      status: "deleted",
    }),
    options,
  );
}

/**
 * 論理削除されたリマインダーを元の状態（scheduled または notified）へ復元する
 */
export async function restoreReminder(
  id: string,
  options?: ReminderStorageOptions,
): Promise<ReminderRecord | null> {
  return updateSingleReminder(
    id,
    (item, now) => ({
      ...item,
      deletedAt: null,
      updatedAt: now,
      status: item.notifiedAt !== null ? "notified" : "scheduled",
    }),
    options,
  );
}

/**
 * 指定リマインダーを完全に削除する
 */
export async function purgeReminder(
  id: string,
  options?: ReminderStorageOptions,
): Promise<void> {
  await mutateReminders(
    (current) => current.filter((item) => item.id !== id),
    options,
  );
}

/**
 * 設定された保持日数に基づいて自動論理削除・自動完全削除を実行する
 */
export async function runLifecycleCleanup(
  options?: ReminderStorageOptions,
): Promise<ReminderRecord[]> {
  const storage = options?.storage ?? getDefaultLocalStorage();
  const now = options?.now ?? Date.now();
  const [current, settings] = await Promise.all([
    options?.currentReminders !== undefined
      ? Promise.resolve(options.currentReminders)
      : loadReminders(storage),
    options?.settings !== undefined
      ? Promise.resolve(options.settings)
      : loadSettings(storage),
  ]);
  const { reminders, changed } = applyLifecycleCleanup(current, settings, now);
  if (changed) {
    await saveReminders(reminders, storage);
  }
  return reminders;
}

/**
 * リマインダー設定を読み込む
 */
export async function loadSettings(
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<ReminderSettings> {
  if (!storage) return { ...DEFAULT_REMINDER_SETTINGS };

  try {
    const result = await storage.get(REMINDER_SETTINGS_STORAGE_KEY);
    const raw = result[REMINDER_SETTINGS_STORAGE_KEY];
    if (typeof raw !== "object" || raw === null) {
      return { ...DEFAULT_REMINDER_SETTINGS };
    }
    return normalizeReminderSettings(raw as Partial<ReminderSettings>);
  } catch {
    return { ...DEFAULT_REMINDER_SETTINGS };
  }
}

/**
 * リマインダー設定を正規化して保存する
 */
export async function saveSettings(
  settings: Partial<ReminderSettings>,
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<ReminderSettings> {
  const normalized = normalizeReminderSettings(settings);
  if (storage) {
    await storage.set({ [REMINDER_SETTINGS_STORAGE_KEY]: normalized });
  }
  return normalized;
}

/**
 * 常駐通知ポップアップに表示する未確認リマインダーID一覧を読み込む
 */
export async function loadPopupIds(
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<string[]> {
  if (!storage) return [];
  try {
    const result = await storage.get(REMINDER_POPUP_IDS_STORAGE_KEY);
    const raw = result[REMINDER_POPUP_IDS_STORAGE_KEY];
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (id): id is string => typeof id === "string" && id !== "",
    );
  } catch {
    return [];
  }
}

/**
 * 常駐通知ポップアップに表示する未確認リマインダーID一覧を保存する
 */
export async function savePopupIds(
  ids: readonly string[],
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<void> {
  if (!storage) return;
  await storage.set({ [REMINDER_POPUP_IDS_STORAGE_KEY]: [...ids] });
}

/**
 * 常駐通知ポップアップの未確認ID一覧へ新規ID群を追記する
 */
export async function appendPopupIds(
  incomingIds: readonly string[],
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<string[]> {
  const current = await loadPopupIds(storage);
  const merged = mergePopupIds(current, incomingIds);
  await savePopupIds(merged, storage);
  return merged;
}

/**
 * 常駐通知ポップアップの未確認ID一覧から指定IDを除外して保存する
 */
export async function removePopupIdFromStorage(
  targetId: string,
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<string[]> {
  const current = await loadPopupIds(storage);
  const next = removePopupId(current, targetId);
  await savePopupIds(next, storage);
  return next;
}

/**
 * 常駐通知ポップアップの未確認ID一覧をすべてクリアする
 */
export async function clearPopupIds(
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<void> {
  await savePopupIds([], storage);
}

/**
 * 常駐通知ポップアップのウィンドウIDを読み込む
 */
export async function loadPopupWindowId(
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<number | null> {
  if (!storage) return null;
  try {
    const result = await storage.get(REMINDER_POPUP_WINDOW_ID_STORAGE_KEY);
    const raw = result[REMINDER_POPUP_WINDOW_ID_STORAGE_KEY];
    return typeof raw === "number" && Number.isFinite(raw) ? raw : null;
  } catch {
    return null;
  }
}

/**
 * 常駐通知ポップアップのウィンドウIDを保存（null でクリア）する
 */
export async function savePopupWindowId(
  windowId: number | null,
  storage: LocalStorageAreaLike | undefined = getDefaultLocalStorage(),
): Promise<void> {
  if (!storage) return;
  await storage.set({ [REMINDER_POPUP_WINDOW_ID_STORAGE_KEY]: windowId });
}

/**
 * リマインダーおよび設定・ポップアップIDのストレージ変更を購読し、解除関数を返す
 */
export function subscribeReminderStorage(
  onChange: (keys: {
    itemsChanged: boolean;
    settingsChanged: boolean;
    popupIdsChanged: boolean;
  }) => void,
  onChangedApi: StorageOnChangedLike | undefined = (
    globalThis as { chrome?: ChromeStorageGlobalLike }
  ).chrome?.storage?.onChanged,
): () => void {
  if (!onChangedApi) {
    return () => {};
  }

  const listener = (
    changes: Record<string, StorageChangeRecord>,
    areaName: string,
  ): void => {
    if (areaName !== "local") return;
    const itemsChanged = REMINDERS_STORAGE_KEY in changes;
    const settingsChanged = REMINDER_SETTINGS_STORAGE_KEY in changes;
    const popupIdsChanged = REMINDER_POPUP_IDS_STORAGE_KEY in changes;
    if (itemsChanged || settingsChanged || popupIdsChanged) {
      onChange({ itemsChanged, settingsChanged, popupIdsChanged });
    }
  };

  onChangedApi.addListener(listener);
  return () => {
    onChangedApi.removeListener(listener);
  };
}
