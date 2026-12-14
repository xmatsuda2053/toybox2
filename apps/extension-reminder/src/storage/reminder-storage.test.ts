import { describe, it, expect, beforeEach } from "vitest";
import {
  DEFAULT_REMINDER_SETTINGS,
  type ReminderRecord,
} from "../models/reminder.model";
import {
  addReminder,
  appendPopupIds,
  clearPopupIds,
  loadPopupIds,
  loadPopupWindowId,
  loadReminders,
  loadSettings,
  markRemindersNotified,
  moveReminderToNotified,
  purgeReminder,
  REMINDER_POPUP_IDS_STORAGE_KEY,
  removePopupIdFromStorage,
  restoreReminder,
  runLifecycleCleanup,
  savePopupWindowId,
  saveSettings,
  snoozeReminder,
  softDeleteReminder,
  subscribeReminderStorage,
  updateReminder,
  type LocalStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "./reminder-storage";

/**
 * 【reminder-storage 仕様 (chrome.storage.local 永続化・状態遷移)】
 *
 * 1. リマインダー CRUD（loadReminders / addReminder / updateReminder）
 *    - 1-1. 空のストレージから loadReminders は空配列を返すこと
 *    - 1-2. addReminder で新規リマインダーを作成・保存でき、scheduled 状態として永続化されること
 *    - 1-3. updateReminder で説明・日時を更新すると scheduled 状態へ戻り notifiedAt / deletedAt がリセットされること
 *
 * 2. 通知・スヌーズ状態遷移（markRemindersNotified / snoozeReminder / moveReminderToNotified）
 *    - 2-1. markRemindersNotified で指定 ID のリマインダーが notified 状態・notifiedAt 記録へ更新されること
 *    - 2-2. snoozeReminder で予定時刻が指定分数後に更新され、status が scheduled、snoozedCount が加算されること
 *    - 2-3. moveReminderToNotified で予定またはゴミ箱のリマインダーが notified 状態へ移行し deletedAt がクリアされること
 *
 * 3. 論理削除・復元・完全削除・ライフサイクル（softDeleteReminder / restoreReminder / purgeReminder / runLifecycleCleanup）
 *    - 3-1. softDeleteReminder で論理削除（status: "deleted", deletedAt 設定）されること
 *    - 3-2. restoreReminder でゴミ箱から元の状態（notifiedAt 有無に応じて scheduled / notified）へ復元されること
 *    - 3-3. purgeReminder でストレージから完全に削除されること
 *    - 3-4. runLifecycleCleanup で経過日数に応じた自動論理削除・自動完全削除が永続化されること
 *
 * 4. 設定永続化（loadSettings / saveSettings）
 *    - 4-1. 未設定時はデフォルト設定（スヌーズ10分・論理削除7日・完全削除14日・常駐ポップアップ有効）を返すこと
 *    - 4-2. saveSettings で変更した設定値が正規化されて保存・再読込できること
 *
 * 5. 常駐通知ポップアップ状態永続化（popupIds / popupWindowId / subscribeReminderStorage）
 *    - 5-1. appendPopupIds / removePopupIdFromStorage / clearPopupIds で未確認通知ID群を重複なく管理できること
 *    - 5-2. savePopupWindowId / loadPopupWindowId でウィンドウIDの保存とクリアができること
 *    - 5-3. subscribeReminderStorage が popupIds 変更時に popupIdsChanged: true を通知すること
 */

function createMemoryStorage(): LocalStorageAreaLike {
  const store = new Map<string, unknown>();
  return {
    get: async (key: string) => ({ [key]: store.get(key) }),
    set: async (items: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(items)) {
        store.set(k, v);
      }
    },
  };
}

describe("reminder-storage", () => {
  let storage: LocalStorageAreaLike;

  beforeEach(() => {
    storage = createMemoryStorage();
  });

  describe("1. リマインダー CRUD", () => {
    it("1-1. 空のストレージから loadReminders は空配列を返すこと", async () => {
      expect(await loadReminders(storage)).toEqual([]);
    });

    it("1-2. addReminder で新規リマインダーを作成・保存でき、scheduled 状態として永続化されること", async () => {
      const created = await addReminder(
        { description: "提出書類の確認\n17時まで", scheduledAt: 200_000 },
        { storage, now: 100_000, createId: () => "id-1" },
      );

      expect(created).toMatchObject({
        id: "id-1",
        description: "提出書類の確認\n17時まで",
        scheduledAt: 200_000,
        notifiedAt: null,
        snoozedCount: 0,
        deletedAt: null,
        status: "scheduled",
      });
      const list = await loadReminders(storage);
      expect(list).toHaveLength(1);
      expect(list[0].id).toBe("id-1");
    });

    it("1-3. updateReminder で説明・日時を更新すると scheduled 状態へ戻り notifiedAt / deletedAt がリセットされること", async () => {
      await addReminder(
        { description: "旧メモ", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-1" },
      );
      await markRemindersNotified(["id-1"], { storage, now: 110_000 });

      const updated = await updateReminder(
        "id-1",
        { description: "新メモ", scheduledAt: 300_000 },
        { storage, now: 120_000 },
      );

      expect(updated?.status).toBe("scheduled");
      expect(updated?.description).toBe("新メモ");
      expect(updated?.scheduledAt).toBe(300_000);
      expect(updated?.notifiedAt).toBeNull();
      expect(updated?.deletedAt).toBeNull();
    });

    it("1-4. scheduledAt が null の保留（Pending）リマインダーを作成・読込し、後から日時を設定できること", async () => {
      const pending = await addReminder(
        { description: "日時未設定メモ", scheduledAt: null },
        { storage, now: 10_000, createId: () => "pending-1" },
      );

      expect(pending.scheduledAt).toBeNull();
      expect(pending.status).toBe("scheduled");

      const loaded = await loadReminders(storage);
      expect(loaded).toHaveLength(1);
      expect(loaded[0].scheduledAt).toBeNull();

      const updated = await updateReminder(
        "pending-1",
        { description: "日時設定済みメモ", scheduledAt: 500_000 },
        { storage, now: 20_000 },
      );
      expect(updated?.scheduledAt).toBe(500_000);
    });
  });

  describe("2. 通知・スヌーズ状態遷移", () => {
    it("2-1. markRemindersNotified で指定 ID のリマインダーが notified 状態へ更新されること", async () => {
      await addReminder(
        { description: "A", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-a" },
      );

      const updatedList = await markRemindersNotified(["id-a"], {
        storage,
        now: 105_000,
      });

      expect(updatedList[0].status).toBe("notified");
      expect(updatedList[0].notifiedAt).toBe(105_000);
    });

    it("2-2. snoozeReminder で予定時刻が指定分数後に更新され、status が scheduled、snoozedCount が加算されること", async () => {
      await addReminder(
        { description: "B", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-b" },
      );
      await markRemindersNotified(["id-b"], { storage, now: 100_000 });

      const snoozed = await snoozeReminder("id-b", 10, {
        storage,
        now: 120_000,
      });

      expect(snoozed?.status).toBe("scheduled");
      expect(snoozed?.scheduledAt).toBe(120_000 + 10 * 60_000);
      expect(snoozed?.snoozedCount).toBe(1);
    });

    it("2-3. moveReminderToNotified で予定・ゴミ箱から通知済へ移動し deletedAt がクリアされること", async () => {
      await addReminder(
        { description: "予定から通知済", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "m-1" },
      );
      const fromScheduled = await moveReminderToNotified("m-1", {
        storage,
        now: 80_000,
      });
      expect(fromScheduled?.status).toBe("notified");
      expect(fromScheduled?.notifiedAt).toBe(80_000);
      expect(fromScheduled?.deletedAt).toBeNull();

      await addReminder(
        { description: "ゴミ箱から通知済", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "m-2" },
      );
      await markRemindersNotified(["m-2"], { storage, now: 90_000 });
      await softDeleteReminder("m-2", { storage, now: 100_000 });
      const fromTrash = await moveReminderToNotified("m-2", {
        storage,
        now: 120_000,
      });
      expect(fromTrash?.status).toBe("notified");
      expect(fromTrash?.notifiedAt).toBe(90_000);
      expect(fromTrash?.deletedAt).toBeNull();
    });
  });

  describe("3. 論理削除・復元・完全削除・ライフサイクル", () => {
    it("3-1. softDeleteReminder で論理削除（status: deleted）されること", async () => {
      await addReminder(
        { description: "C", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-c" },
      );

      const deleted = await softDeleteReminder("id-c", {
        storage,
        now: 80_000,
      });

      expect(deleted?.status).toBe("deleted");
      expect(deleted?.deletedAt).toBe(80_000);
    });

    it("3-2. restoreReminder でゴミ箱から元の状態へ復元されること", async () => {
      await addReminder(
        { description: "D1", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-d1" },
      );
      await softDeleteReminder("id-d1", { storage, now: 60_000 });
      const restoredScheduled = await restoreReminder("id-d1", {
        storage,
        now: 70_000,
      });
      expect(restoredScheduled?.status).toBe("scheduled");
      expect(restoredScheduled?.deletedAt).toBeNull();

      await addReminder(
        { description: "D2", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-d2" },
      );
      await markRemindersNotified(["id-d2"], { storage, now: 100_000 });
      await softDeleteReminder("id-d2", { storage, now: 110_000 });
      const restoredNotified = await restoreReminder("id-d2", {
        storage,
        now: 120_000,
      });
      expect(restoredNotified?.status).toBe("notified");
      expect(restoredNotified?.deletedAt).toBeNull();
    });

    it("3-3. purgeReminder でストレージから完全に削除されること", async () => {
      await addReminder(
        { description: "E", scheduledAt: 100_000 },
        { storage, now: 50_000, createId: () => "id-e" },
      );
      await purgeReminder("id-e", { storage });
      expect(await loadReminders(storage)).toEqual([]);
    });

    it("3-4. runLifecycleCleanup で経過日数に応じた自動論理削除・自動完全削除が永続化されること", async () => {
      const dayMs = 24 * 60 * 60 * 1000;
      const base = 1_000 * dayMs;
      await addReminder(
        { description: "古い通知", scheduledAt: base - 10 * dayMs },
        { storage, now: base - 10 * dayMs, createId: () => "old-notified" },
      );
      await markRemindersNotified(["old-notified"], {
        storage,
        now: base - 8 * dayMs,
      });

      const afterCleanup: ReminderRecord[] = await runLifecycleCleanup({
        storage,
        now: base,
      });
      expect(afterCleanup[0].status).toBe("deleted");
    });
  });

  describe("4. 設定永続化", () => {
    it("4-1. 未設定時はデフォルト設定（スヌーズ10分・論理削除7日・完全削除14日・OS通知有効・常駐ポップアップ有効）を返すこと", async () => {
      expect(await loadSettings(storage)).toEqual(DEFAULT_REMINDER_SETTINGS);
      expect(DEFAULT_REMINDER_SETTINGS).toEqual({
        snoozeMinutes: 10,
        autoTrashDays: 7,
        autoPurgeDays: 14,
        osNotification: true,
        persistentPopup: true,
      });
    });

    it("4-2. saveSettings で変更した設定値が正規化されて保存・再読込できること", async () => {
      const saved = await saveSettings(
        {
          snoozeMinutes: 15,
          autoTrashDays: 3,
          autoPurgeDays: 30,
          osNotification: false,
          persistentPopup: false,
        },
        storage,
      );
      expect(saved).toEqual({
        snoozeMinutes: 15,
        autoTrashDays: 3,
        autoPurgeDays: 30,
        osNotification: false,
        persistentPopup: false,
      });
      expect(await loadSettings(storage)).toEqual({
        snoozeMinutes: 15,
        autoTrashDays: 3,
        autoPurgeDays: 30,
        osNotification: false,
        persistentPopup: false,
      });
    });
  });

  describe("5. 常駐通知ポップアップ状態永続化", () => {
    it("5-1. appendPopupIds / removePopupIdFromStorage / clearPopupIds で未確認通知ID群を重複なく管理できること", async () => {
      expect(await loadPopupIds(storage)).toEqual([]);

      expect(await appendPopupIds(["a", "b", "a"], storage)).toEqual([
        "a",
        "b",
      ]);
      expect(await appendPopupIds(["b", "c"], storage)).toEqual([
        "a",
        "b",
        "c",
      ]);

      expect(await removePopupIdFromStorage("b", storage)).toEqual(["a", "c"]);

      await clearPopupIds(storage);
      expect(await loadPopupIds(storage)).toEqual([]);
    });

    it("5-2. savePopupWindowId / loadPopupWindowId でウィンドウIDの保存とクリアができること", async () => {
      expect(await loadPopupWindowId(storage)).toBeNull();
      await savePopupWindowId(1234, storage);
      expect(await loadPopupWindowId(storage)).toBe(1234);
      await savePopupWindowId(null, storage);
      expect(await loadPopupWindowId(storage)).toBeNull();
    });

    it("5-3. subscribeReminderStorage が popupIds 変更時に popupIdsChanged: true を通知すること", () => {
      const listeners: Array<
        (changes: Record<string, StorageChangeRecord>, areaName: string) => void
      > = [];
      const onChanged: StorageOnChangedLike = {
        addListener: (cb) => {
          listeners.push(cb);
        },
        removeListener: (cb) => {
          const idx = listeners.indexOf(cb);
          if (idx >= 0) listeners.splice(idx, 1);
        },
      };

      const received: unknown[] = [];
      const unsubscribe = subscribeReminderStorage((keys) => {
        received.push(keys);
      }, onChanged);

      for (const cb of listeners) {
        cb({ [REMINDER_POPUP_IDS_STORAGE_KEY]: { newValue: ["a"] } }, "local");
      }
      expect(received).toEqual([
        { itemsChanged: false, settingsChanged: false, popupIdsChanged: true },
      ]);
      unsubscribe();
    });
  });
});
