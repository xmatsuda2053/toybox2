import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactiveControllerHost } from "lit";
import { ReminderPanelController } from "./reminder-panel.controller";
import {
  loadReminders,
  loadSettings,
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

/**
 * 【ReminderPanelController 仕様 (Side Panel 状態管理)】
 *
 * 1. 初期化・右クリック選択文字列の引き継ぎ
 *    - 1-1. 初期化時に pending-draft-storage の選択文字列を消費し、新規登録画面を開いて初期値へ反映すること
 *    - 1-2. 起動後に storage.onChanged で選択文字列ドラフトが届いた場合も新規登録画面を開くこと
 *
 * 2. 一覧管理・フォーム操作・設定
 *    - 2-1 / 2-2. 新規作成・編集・スヌーズ・論理削除・復元・完全削除が一貫して状態・ストレージへ反映されること
 *    - 2-3. プリセット操作（10分後・明日 9:00）で editorDateTimeValue が設定されること
 *    - 2-4. 検索クエリにより一覧表示対象をフィルタリングできること
 *    - 2-5. 設定更新（スヌーズ分数・論理削除日数・完全削除日数）を保存・反映できること
 *    - 2-6. 初期化時に reminder:settings のストレージ読み込みが 1 回のみで完了し重複取得されないこと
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
    it("1-1. 初期化時に選択文字列を消費し、現在日時を初期設定して新規登録画面を開くこと", async () => {
      const baseNow = new Date(2026, 11, 3, 9, 45).getTime();
      await savePendingDraftText("資料送付\n田中様宛", sessionStorage);
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        sessionStorage,
        now: () => baseNow,
      });
      controller.activeView = "settings";

      await controller.initialize();

      expect(controller.activeView).toBe("list");
      expect(controller.isEditorOpen).toBe(true);
      expect(controller.editingId).toBeNull();
      expect(controller.editorDescription).toBe("資料送付\n田中様宛");
      expect(controller.editorDateTimeValue).toBe("2026-12-03 09:45");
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

    it("2-3. 新規登録時に現在日時が初期設定され、プリセット変更および不正入力検証が行えること", async () => {
      const baseNow = new Date(2026, 11, 3, 14, 15).getTime();
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
        now: () => baseNow,
      });
      await controller.initialize();

      controller.openCreateEditor();
      expect(controller.editorDateTimeValue).toBe("2026-12-03 14:15");
      controller.applyEditorPresetMinutes(10);
      expect(controller.editorDateTimeValue).toBe("2026-12-03 14:25");

      controller.applyEditorTomorrowNine();
      expect(controller.editorDateTimeValue).toBe("2026-12-04 09:00");

      const ok = await controller.saveReminderForm({
        description: "",
        dateTimeValue: controller.editorDateTimeValue,
      });
      expect(ok).toBe(false);
      expect(controller.editorError).not.toBe("");
      expect(await loadReminders(localStorage)).toHaveLength(0);
    });

    it("2-4. 検索クエリにより一覧表示対象をフィルタリングできること", async () => {
      const controller = new ReminderPanelController(createHostStub(), {
        localStorage,
      });
      await controller.initialize();
      await controller.saveReminderForm({
        description: "請求書確認",
        dateTimeValue: "2026-12-03 10:00",
      });
      await controller.saveReminderForm({
        description: "メール返信",
        dateTimeValue: "2026-12-03 11:00",
      });

      controller.setSearchQuery("請求書");
      expect(controller.filteredActiveReminders).toHaveLength(1);
      expect(controller.filteredActiveReminders[0].description).toBe(
        "請求書確認",
      );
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
  });
});
