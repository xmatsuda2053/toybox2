import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactiveControllerHost } from "lit";
import { NotificationPopupController } from "./notification-popup.controller";
import {
  addReminder,
  appendPopupIds,
  loadPopupIds,
  loadReminders,
  markRemindersNotified,
  saveSettings,
  type LocalStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "../storage/reminder-storage";
import { REMINDER_NOTIFICATION_PREFIX } from "../background";
import {
  consumePendingEditId,
  type SessionStorageAreaLike,
} from "../storage/pending-edit-storage";

/**
 * 【NotificationPopupController 仕様 (常駐通知ポップアップ状態管理)】
 *
 * 1. 初期化および表示対象抽出（initialize / refresh）
 *    - 1-1. popupIds に含まれ notified 状態のリマインダー・設定・テーマを読み込んで保持すること
 *
 * 2. 通知ポップアップ上の操作（snooze / dismiss / deleteItem / dismissAll / openEditInBoard）
 *    - 2-1. snooze で対象リマインダーを再スケジュールし、popupIds 除外・OS通知クリアし、残件0件時に onCloseWindow を呼ぶこと
 *    - 2-2. dismiss で対象IDを popupIds から除外・OS通知クリアし、残件がある間はウィンドウを閉じず、0件時に onCloseWindow を呼ぶこと
 *    - 2-3. deleteItem で論理削除し、popupIds 除外・OS通知クリアし、0件時に onCloseWindow を呼ぶこと
 *    - 2-4. dismissAll で全 popupIds と対象 OS 通知をクリアし、onCloseWindow を呼ぶこと
 *    - 2-5. openEditInBoard で対象IDを pending-edit-storage へ保存して管理ボードタブを開き（ポップアップ自体は閉じず維持）、存在しないID時は false を返すこと
 *
 * 3. 外部変更同期（subscribeReminderStorage）
 *    - 3-1. 外部操作でアクティブなポップアップ項目が 0 件になった場合、自動的に onCloseWindow を呼ぶこと
 */

function createHost(): ReactiveControllerHost & {
  requestUpdate: ReturnType<typeof vi.fn<() => void>>;
} {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn<() => void>(),
    updateComplete: Promise.resolve(true),
  };
}

function createMemoryStorage(): LocalStorageAreaLike & SessionStorageAreaLike {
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

describe("NotificationPopupController", () => {
  let localStorage: LocalStorageAreaLike & SessionStorageAreaLike;
  let sessionStorage: SessionStorageAreaLike;
  let host: ReturnType<typeof createHost>;
  let clearNotification: ReturnType<
    typeof vi.fn<(notificationId: string) => Promise<unknown>>
  >;
  let onCloseWindow: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(async () => {
    localStorage = createMemoryStorage();
    sessionStorage = createMemoryStorage();
    host = createHost();
    clearNotification = vi
      .fn<(notificationId: string) => Promise<unknown>>()
      .mockResolvedValue(true);
    onCloseWindow = vi.fn<() => void>();

    await saveSettings(
      {
        snoozeMinutes: 15,
        autoTrashDays: 7,
        autoPurgeDays: 14,
        osNotification: true,
        persistentPopup: true,
      },
      localStorage,
    );
    await addReminder(
      { description: "通知1\n詳細1", scheduledAt: 10_000 },
      { storage: localStorage, now: 1_000, createId: () => "r-1" },
    );
    await addReminder(
      { description: "通知2\n詳細2", scheduledAt: 20_000 },
      { storage: localStorage, now: 1_000, createId: () => "r-2" },
    );
    await markRemindersNotified(["r-1", "r-2"], {
      storage: localStorage,
      now: 25_000,
    });
    await appendPopupIds(["r-1", "r-2"], localStorage);
  });

  it("1-1. popupIds に含まれる notified リマインダーと設定を読み込むこと", async () => {
    const controller = new NotificationPopupController(host, {
      localStorage,
      clearNotification,
      onCloseWindow,
      now: () => 30_000,
    });
    await controller.initialize();

    expect(controller.items.map((item) => item.id)).toEqual(["r-1", "r-2"]);
    expect(controller.settings.snoozeMinutes).toBe(15);
    expect(onCloseWindow).not.toHaveBeenCalled();
  });

  it("2-1 / 2-2. snooze と dismiss が対象のみ処理し、0件になったタイミングで onCloseWindow を呼ぶこと", async () => {
    const controller = new NotificationPopupController(host, {
      localStorage,
      clearNotification,
      onCloseWindow,
      now: () => 30_000,
    });
    await controller.initialize();

    await controller.snooze("r-1");
    expect(clearNotification).toHaveBeenCalledWith(
      `${REMINDER_NOTIFICATION_PREFIX}r-1`,
    );
    expect(controller.items.map((item) => item.id)).toEqual(["r-2"]);
    expect(onCloseWindow).not.toHaveBeenCalled();

    const reminders = await loadReminders(localStorage);
    expect(reminders.find((r) => r.id === "r-1")?.status).toBe("scheduled");

    await controller.dismiss("r-2");
    expect(clearNotification).toHaveBeenCalledWith(
      `${REMINDER_NOTIFICATION_PREFIX}r-2`,
    );
    expect(await loadPopupIds(localStorage)).toEqual([]);
    expect(onCloseWindow).toHaveBeenCalledTimes(1);
  });

  it("2-3. deleteItem で論理削除し、残件0件時に onCloseWindow を呼ぶこと", async () => {
    const controller = new NotificationPopupController(host, {
      localStorage,
      clearNotification,
      onCloseWindow,
      now: () => 30_000,
    });
    await controller.initialize();

    await controller.deleteItem("r-1");
    expect(onCloseWindow).not.toHaveBeenCalled();
    await controller.deleteItem("r-2");
    expect(onCloseWindow).toHaveBeenCalledTimes(1);

    const reminders = await loadReminders(localStorage);
    expect(reminders.every((r) => r.status === "deleted")).toBe(true);
  });

  it("2-4. dismissAll で全項目と OS 通知をクリアして onCloseWindow を呼ぶこと", async () => {
    const controller = new NotificationPopupController(host, {
      localStorage,
      clearNotification,
      onCloseWindow,
      now: () => 30_000,
    });
    await controller.initialize();

    await controller.dismissAll();
    expect(await loadPopupIds(localStorage)).toEqual([]);
    expect(clearNotification).toHaveBeenCalledWith(
      `${REMINDER_NOTIFICATION_PREFIX}r-1`,
    );
    expect(clearNotification).toHaveBeenCalledWith(
      `${REMINDER_NOTIFICATION_PREFIX}r-2`,
    );
    expect(onCloseWindow).toHaveBeenCalledTimes(1);
  });

  it("2-5. openEditInBoard で対象IDを保存して管理ボードタブを開き、ポップアップ表示は維持すること", async () => {
    const openBoardTab = vi.fn<() => Promise<void>>().mockResolvedValue();
    const controller = new NotificationPopupController(host, {
      localStorage,
      sessionStorage,
      clearNotification,
      onCloseWindow,
      openBoardTab,
      now: () => 30_000,
    });
    await controller.initialize();

    expect(await controller.openEditInBoard("missing-id")).toBe(false);
    expect(openBoardTab).not.toHaveBeenCalled();

    expect(await controller.openEditInBoard("r-1")).toBe(true);
    expect(openBoardTab).toHaveBeenCalledTimes(1);
    const pending = await consumePendingEditId(sessionStorage);
    expect(pending?.id).toBe("r-1");
    expect(controller.items.map((item) => item.id)).toEqual(["r-1", "r-2"]);
    expect(clearNotification).not.toHaveBeenCalled();
    expect(onCloseWindow).not.toHaveBeenCalled();
  });

  it("3-1. 外部変更でアクティブなポップアップ項目が0件になったら自動的に onCloseWindow を呼ぶこと", async () => {
    const listeners: Array<
      (changes: Record<string, StorageChangeRecord>, area: string) => void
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

    const controller = new NotificationPopupController(host, {
      localStorage,
      onChanged,
      clearNotification,
      onCloseWindow,
      now: () => 30_000,
    });
    controller.hostConnected();
    await controller.initialize();
    expect(onCloseWindow).not.toHaveBeenCalled();

    await appendPopupIds([], localStorage);
    await localStorage.set({ "reminder:popupIds": [] });
    for (const cb of listeners) {
      cb({ "reminder:popupIds": { newValue: [] } }, "local");
    }
    await new Promise((r) => setTimeout(r, 0));

    expect(onCloseWindow).toHaveBeenCalledTimes(1);
    controller.hostDisconnected();
  });
});
