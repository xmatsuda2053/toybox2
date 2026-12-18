import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactiveControllerHost } from "lit";
import { ReminderPanelController } from "./reminder-panel.controller";
import { REMINDER_NOTIFICATION_PREFIX } from "../models/reminder.model";
import {
  addReminder,
  appendPopupIds,
  loadPopupIds,
  loadReminders,
  loadSettings,
  markRemindersNotified,
  REMINDER_SETTINGS_STORAGE_KEY,
  type LocalStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "../storage/reminder-storage";
import {
  PENDING_DRAFT_TEXT_STORAGE_KEY,
  savePendingDraftText,
  type SessionStorageAreaLike,
} from "../storage/pending-draft-storage";
import {
  PENDING_EDIT_ID_STORAGE_KEY,
  savePendingEditId,
} from "../storage/pending-edit-storage";

/**
 * 【ReminderPanelController 仕様 (Side Panel 状態管理)】
 *
 * 1. 初期化・右クリック選択文字列および通知ポップアップからの編集遷移引き継ぎ
 *    - 1-1. 初期化時に pending-draft-storage の選択文字列を消費し、新規登録画面を開いて初期値へ反映すること（設定ドロワーが開いていれば閉じること）
 *    - 1-2. 起動後に storage.onChanged で選択文字列ドラフトが届いた場合も新規登録画面を開くこと
 *    - 1-3. 初期化時に pending-edit-storage の対象IDを消費し、該当リマインダーの編集ダイアログを開くこと（設定ドロワーが開いていれば閉じること）
 *    - 1-4. 起動後に storage.onChanged で編集対象IDが届いた場合も、該当リマインダーの編集ダイアログを開くこと
 *
 * 2. 一覧管理・フォーム操作・設定・カンバンD&D移動
 *    - 2-1 / 2-2. 新規作成・編集・スヌーズ・論理削除・復元・完全削除が一貫して状態・ストレージへ反映されること
 *    - 2-3. プリセット操作（10分後・明日 9:00）で editorDateTimeValue が設定されること
 *    - 2-4. 検索クエリにより予定・通知済・ゴミ箱の3ペイン一覧を横断フィルタリングできること
 *    - 2-5. 設定更新（スヌーズ分数・論理削除日数・完全削除日数）を保存・反映できること
 *    - 2-6. 初期化時に reminder:settings のストレージ読み込みが 1 回のみで完了し重複取得されないこと
 *    - 2-7. ペイン間D&D移動（moveReminderByDrop）で、通知済/ゴミ箱への移動は即確定し、予定への移動は編集ダイアログが開き保存後に確定すること
 *    - 2-8. toggleSettings / openSettings / closeSettings で設定ドロワーを開閉でき、編集ダイアログ起動時に閉じること
 *    - 2-9. 通知済みリマインダーを編集保存して予定状態へ戻した際、popupIds から除外され OS 通知もクリアされること
 */

function createHostStub(): ReactiveControllerHost {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

function createMemoryArea(): LocalStorageAreaLike & SessionStorageAreaLike {
  const store = new Map<string, unknown>();
  return {
    get: async (key: string) => ({ [key]: store.get(key) }),
    set: async (items: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(items)) {
        store.set(k, v);
      }
    },
    remove: async (key: string) => {
      store.delete(key);
    },
  };
}

describe("Reminder Controllers", () => {
  let localStorage: LocalStorageAreaLike & SessionStorageAreaLike;
  let sessionStorage: LocalStorageAreaLike & SessionStorageAreaLike;

  beforeEach(() => {
    localStorage = createMemoryArea();
    sessionStorage = createMemoryArea();
  });

  describe("1. 初期化・右クリック選択文字列の引き継ぎ", () => {
    it("1-1. 初期化時に選択文字列を消費し、日時未設定（空欄）を初期状態として新規登録画面を開くこと", async () => {
      const baseNow = new Date(2026, 11, 3, 9, 45).getTime();
      await savePendingDraftText("資料送付\n田中様宛", sessionStorage);
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        sessionStorage,
        now: () => baseNow,
      });
      controller.openSettings();

      await controller.initialize();

      expect(controller.isSettingsOpen).toBe(false);
      expect(controller.isEditorOpen).toBe(true);
      expect(controller.editingId).toBeNull();
      expect(controller.editorDescription).toBe("資料送付\n田中様宛");
      expect(controller.editorDateTimeValue).toBe("");
    });

    it("1-2. 起動後に storage.onChanged で選択文字列ドラフトが届いた場合も新規登録画面を開くこと", async () => {
      const listeners = new Set<
        (changes: Record<string, StorageChangeRecord>, areaName: string) => void
      >();
      const onChanged: StorageOnChangedLike = {
        addListener: (cb) => listeners.add(cb),
        removeListener: (cb) => listeners.delete(cb),
      };

      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        sessionStorage,
        pendingDraftAreaName: "session",
        onChanged,
      });

      controller.hostConnected();
      await controller.initialize();
      expect(controller.isEditorOpen).toBe(false);

      await savePendingDraftText("あとで確認\nURLメモ", sessionStorage);
      for (const listener of listeners) {
        listener(
          {
            [PENDING_DRAFT_TEXT_STORAGE_KEY]: {
              newValue: { text: "あとで確認\nURLメモ", requestedAt: 100 },
            },
          },
          "session",
        );
      }

      expect(controller.isEditorOpen).toBe(true);
      expect(controller.editingId).toBeNull();
      expect(controller.editorDescription).toBe("あとで確認\nURLメモ");
      controller.hostDisconnected();
    });

    it("1-3. 初期化時に pending-edit-storage の対象IDを消費し、該当リマインダーの編集ダイアログを開くこと", async () => {
      const scheduledAt = new Date(2026, 11, 3, 10, 30).getTime();
      await addReminder(
        { description: "会議資料\n要修正", scheduledAt },
        { storage: localStorage, now: 1_000, createId: () => "edit-1" },
      );
      await markRemindersNotified(["edit-1"], {
        storage: localStorage,
        now: 2_000,
      });
      await savePendingEditId("edit-1", sessionStorage);

      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        sessionStorage,
      });
      controller.openSettings();

      await controller.initialize();

      expect(controller.isSettingsOpen).toBe(false);
      expect(controller.isEditorOpen).toBe(true);
      expect(controller.editingId).toBe("edit-1");
      expect(controller.editorDescription).toBe("会議資料\n要修正");
      expect(controller.editorDateTimeValue).toBe("2026-12-03 10:30");
    });

    it("1-4. 起動後に storage.onChanged で編集対象IDが届いた場合も該当リマインダーの編集ダイアログを開くこと", async () => {
      const scheduledAt = new Date(2026, 11, 4, 15, 0).getTime();
      await addReminder(
        { description: "定期連絡\n週次報告", scheduledAt },
        { storage: localStorage, now: 1_000, createId: () => "edit-2" },
      );
      const listeners = new Set<
        (changes: Record<string, StorageChangeRecord>, areaName: string) => void
      >();
      const onChanged: StorageOnChangedLike = {
        addListener: (cb) => listeners.add(cb),
        removeListener: (cb) => listeners.delete(cb),
      };

      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        sessionStorage,
        pendingDraftAreaName: "session",
        onChanged,
      });

      controller.hostConnected();
      await controller.initialize();
      expect(controller.isEditorOpen).toBe(false);

      await savePendingEditId("edit-2", sessionStorage);
      for (const listener of listeners) {
        listener(
          {
            [PENDING_EDIT_ID_STORAGE_KEY]: {
              newValue: { id: "edit-2", requestedAt: 200 },
            },
          },
          "session",
        );
      }

      expect(controller.isEditorOpen).toBe(true);
      expect(controller.editingId).toBe("edit-2");
      expect(controller.editorDescription).toBe("定期連絡\n週次報告");
      expect(controller.editorDateTimeValue).toBe("2026-12-04 15:00");
      controller.hostDisconnected();
    });
  });

  describe("2. 一覧管理・フォーム操作・設定", () => {
    it("2-1 / 2-2. 新規作成・編集・スヌーズ・論理削除・復元・完全削除が状態・ストレージへ反映されること", async () => {
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        now: () => new Date(2026, 11, 3, 9, 0).getTime(),
      });
      await controller.initialize();

      await controller.saveReminderForm({
        description: "タスク1\n詳細",
        dateTimeValue: "2026-12-03 10:00",
      });
      expect(controller.scheduledReminders).toHaveLength(1);
      const id = controller.scheduledReminders[0].id;

      await controller.saveReminderForm(
        { description: "タスク1改\n詳細2", dateTimeValue: "2026-12-03 11:00" },
        id,
      );
      expect(controller.scheduledReminders[0].description).toBe(
        "タスク1改\n詳細2",
      );

      await controller.snoozeByDefault(id);
      expect(controller.scheduledReminders[0].snoozedCount).toBe(1);

      await controller.moveToTrash(id);
      expect(controller.scheduledReminders).toHaveLength(0);
      expect(controller.deletedReminders).toHaveLength(1);

      await controller.restoreFromTrash(id);
      expect(controller.scheduledReminders).toHaveLength(1);
      expect(controller.deletedReminders).toHaveLength(0);

      await controller.moveToTrash(id);
      await controller.purgePermanently(id);
      expect(controller.deletedReminders).toHaveLength(0);
    });

    it("2-3. 新規登録時に日時未設定が初期値となり、日時未設定での保存・プリセット変更・不正日時検証・後追い日時設定が行えること", async () => {
      const baseNow = new Date(2026, 11, 3, 14, 15).getTime();
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        now: () => baseNow,
      });
      await controller.initialize();

      controller.openCreateEditor();
      expect(controller.editorDateTimeValue).toBe("");

      // 日時未設定のまま保存（Pending作成）
      const pendingSaved = await controller.saveReminderForm({
        description: "保留メモ",
        dateTimeValue: "",
      });
      expect(pendingSaved).toBe(true);
      expect(controller.scheduledReminders).toHaveLength(1);
      expect(controller.scheduledReminders[0].scheduledAt).toBeNull();

      // 後追い編集でプリセット日時を設定
      const pendingId = controller.scheduledReminders[0].id;
      controller.openEditEditor(controller.scheduledReminders[0], "");
      controller.applyEditorPresetMinutes(10);
      expect(controller.editorDateTimeValue).toBe("2026-12-03 14:25");

      controller.applyEditorTomorrowNine();
      expect(controller.editorDateTimeValue).toBe("2026-12-04 09:00");

      const updatedSaved = await controller.saveReminderForm(
        {
          description: "保留メモ",
          dateTimeValue: controller.editorDateTimeValue,
        },
        pendingId,
      );
      expect(updatedSaved).toBe(true);
      expect(controller.scheduledReminders[0].scheduledAt).toBe(
        new Date(2026, 11, 4, 9, 0).getTime(),
      );

      // 不正な日時文字列および空説明は保存不可
      const invalidDateOk = await controller.saveReminderForm({
        description: "不正日時テスト",
        dateTimeValue: "2026-99-99 99:99",
      });
      expect(invalidDateOk).toBe(false);
      expect(controller.editorError).not.toBe("");

      const emptyDescOk = await controller.saveReminderForm({
        description: "",
        dateTimeValue: "",
      });
      expect(emptyDescOk).toBe(false);
      expect(controller.editorError).not.toBe("");
      expect(await loadReminders(localStorage)).toHaveLength(1);
    });

    it("2-4. 検索クエリにより3ペインの一覧表示対象を横断フィルタリングできること", async () => {
      const baseNow = new Date(2026, 11, 3, 12, 0).getTime();
      await addReminder(
        {
          description: "請求書確認",
          scheduledAt: new Date(2026, 11, 3, 10, 0).getTime(),
        },
        { storage: localStorage, now: baseNow, createId: () => "q-1" },
      );
      await addReminder(
        {
          description: "メール返信",
          scheduledAt: new Date(2026, 11, 3, 11, 0).getTime(),
        },
        { storage: localStorage, now: baseNow, createId: () => "q-2" },
      );
      await addReminder(
        {
          description: "請求書アーカイブ",
          scheduledAt: new Date(2026, 11, 3, 9, 0).getTime(),
        },
        { storage: localStorage, now: baseNow, createId: () => "q-3" },
      );
      await markRemindersNotified(["q-3"], {
        storage: localStorage,
        now: baseNow,
      });

      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        now: () => baseNow,
      });
      await controller.initialize();

      controller.setSearchQuery("請求書");
      expect(controller.filteredScheduledReminders).toHaveLength(1);
      expect(controller.filteredScheduledReminders[0].description).toBe(
        "請求書確認",
      );
      expect(controller.filteredNotifiedReminders).toHaveLength(1);
      expect(controller.filteredNotifiedReminders[0].description).toBe(
        "請求書アーカイブ",
      );
      expect(controller.filteredDeletedReminders).toHaveLength(0);
    });

    it("2-5. 設定更新を保存・反映できること", async () => {
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
      });
      await controller.initialize();

      await controller.updateSettings({
        snoozeMinutes: 20,
        autoTrashDays: 5,
        autoPurgeDays: 21,
      });

      expect(controller.settings).toEqual({
        snoozeMinutes: 20,
        autoTrashDays: 5,
        autoPurgeDays: 21,
        osNotification: true,
        persistentPopup: true,
      });
      expect(await loadSettings(localStorage)).toEqual({
        snoozeMinutes: 20,
        autoTrashDays: 5,
        autoPurgeDays: 21,
        osNotification: true,
        persistentPopup: true,
      });

      await controller.updateSettings({
        osNotification: false,
        persistentPopup: false,
      });
      expect(controller.settings.osNotification).toBe(false);
      expect(controller.settings.persistentPopup).toBe(false);
    });

    it("2-6. 初期化時に reminder:settings の読み込みが 1 回のみ実行されること", async () => {
      const getSpy = vi.spyOn(localStorage, "get");
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        sessionStorage,
      });

      await controller.initialize();

      const settingsGetCount = getSpy.mock.calls.filter(
        ([key]) => key === REMINDER_SETTINGS_STORAGE_KEY,
      ).length;
      expect(settingsGetCount).toBe(1);
    });

    it("2-7. ペイン間D&D移動で通知済/ゴミ箱は即確定し、予定への移動時は編集ダイアログが開いて保存後に予定へ移行すること", async () => {
      const baseNow = new Date(2026, 11, 3, 9, 0).getTime();
      await addReminder(
        {
          description: "移動対象タスク",
          scheduledAt: new Date(2026, 11, 3, 10, 0).getTime(),
        },
        { storage: localStorage, now: baseNow, createId: () => "drag-1" },
      );

      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        now: () => baseNow,
      });
      await controller.initialize();

      // 同一ペインへのドロップは何もしない
      expect(await controller.moveReminderByDrop("drag-1", "scheduled")).toBe(
        "noop",
      );

      // 予定 -> 通知済
      expect(await controller.moveReminderByDrop("drag-1", "notified")).toBe(
        "moved",
      );
      expect(controller.scheduledReminders).toHaveLength(0);
      expect(controller.notifiedReminders).toHaveLength(1);

      // 通知済 -> 予定（編集ダイアログが開き、キャンセル前はまだ通知済のまま）
      expect(await controller.moveReminderByDrop("drag-1", "scheduled")).toBe(
        "edit",
      );
      expect(controller.isEditorOpen).toBe(true);
      expect(controller.editingId).toBe("drag-1");
      expect(controller.notifiedReminders).toHaveLength(1);

      // ダイアログ保存で予定へ確定
      await controller.saveReminderForm({
        description: "移動対象タスク",
        dateTimeValue: "2026-12-03 15:00",
      });
      expect(controller.scheduledReminders).toHaveLength(1);
      expect(controller.notifiedReminders).toHaveLength(0);

      // 予定 -> ゴミ箱 -> 通知済
      expect(await controller.moveReminderByDrop("drag-1", "deleted")).toBe(
        "moved",
      );
      expect(controller.deletedReminders).toHaveLength(1);
      expect(await controller.moveReminderByDrop("drag-1", "notified")).toBe(
        "moved",
      );
      expect(controller.deletedReminders).toHaveLength(0);
      expect(controller.notifiedReminders).toHaveLength(1);
    });

    it("2-8. toggleSettings / openSettings / closeSettings で設定ドロワーを開閉でき、編集ダイアログ起動時に閉じること", async () => {
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
      });
      await controller.initialize();

      expect(controller.isSettingsOpen).toBe(false);

      controller.toggleSettings();
      expect(controller.isSettingsOpen).toBe(true);

      controller.toggleSettings();
      expect(controller.isSettingsOpen).toBe(false);

      controller.openSettings();
      expect(controller.isSettingsOpen).toBe(true);

      controller.openCreateEditor();
      expect(controller.isSettingsOpen).toBe(false);

      controller.openSettings();
      expect(controller.isSettingsOpen).toBe(true);
      controller.closeSettings();
      expect(controller.isSettingsOpen).toBe(false);
    });

    it("2-9. 通知済みリマインダーを編集保存して予定状態へ戻した際、popupIds から除外され OS 通知もクリアされること", async () => {
      const clearNotification = vi
        .fn<(notificationId: string) => Promise<unknown>>()
        .mockResolvedValue(true);
      await addReminder(
        {
          description: "再通知テスト",
          scheduledAt: new Date(2026, 11, 3, 9, 0).getTime(),
        },
        { storage: localStorage, now: 1_000, createId: () => "sync-1" },
      );
      await markRemindersNotified(["sync-1"], {
        storage: localStorage,
        now: 2_000,
      });
      await appendPopupIds(["sync-1", "other-1"], localStorage);

      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        clearNotification,
      });
      await controller.initialize();

      const saved = await controller.saveReminderForm(
        {
          description: "再通知テスト更新",
          dateTimeValue: "2026-12-05 11:00",
        },
        "sync-1",
      );

      expect(saved).toBe(true);
      expect(await loadPopupIds(localStorage)).toEqual(["other-1"]);
      expect(clearNotification).toHaveBeenCalledWith(
        `${REMINDER_NOTIFICATION_PREFIX}sync-1`,
      );
    });
  });
});
