import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  CONTEXT_MENU_ADD_SELECTION_ID,
  REMINDER_CLEANUP_ALARM_NAME,
  REMINDER_DUE_ALARM_NAME,
  REMINDER_NOTIFICATION_PREFIX,
  clearRegisteredSidePanelPorts,
  handleAlarm,
  handleCommand,
  handleContextMenuClick,
  handleNotificationButtonClick,
  handleNotificationClick,
  initSidePanelBehavior,
  processDueReminders,
  registerSidePanelPort,
  setupContextMenus,
  syncNextAlarm,
  type BackgroundDeps,
  type SidePanelPortLike,
} from "./background";
import {
  REMINDER_SIDEPANEL_COMMAND,
  REMINDER_SIDEPANEL_PORT_NAME,
} from "./models/reminder.model";
import {
  addReminder,
  loadReminders,
  saveSettings,
  type LocalStorageAreaLike,
} from "./storage/reminder-storage";
import {
  consumePendingDraftText,
  type SessionStorageAreaLike,
} from "./storage/pending-draft-storage";

/**
 * 【background 仕様 (Service Worker: アラーム・OS通知・スヌーズ・右クリックメニュー)】
 *
 * 1. コンテキストメニュー登録と Side Panel 起動・トグル（setupContextMenus / handleContextMenuClick / handleCommand）
 *    - 1-1. 選択文字列用メニュー（contexts: ["selection"]）のみを登録すること
 *    - 1-2. 選択文字列メニュークリック時にテキストを一時保存し、chrome.sidePanel.open() を同期的に呼び出すこと
 *    - 1-3. initSidePanelBehavior および Alt+Shift+R コマンドで Side Panel の開閉（トグル）が行われること
 *
 * 2. アラームスケジュール・期限到来通知・起動時リカバリ（syncNextAlarm / processDueReminders / handleAlarm）
 *    - 2-1. syncNextAlarm が scheduled の最短予定時刻で reminder:due アラームを設定し、予定なし時はクリアすること
 *    - 2-2. processDueReminders が期限到来済みかつ未通知のリマインダーに OS 通知（1行目タイトル・2行目以降本文・スヌーズ/閉じるボタン）を発行し notified へ更新すること
 *    - 2-3. 次回起動時等で複数件が期限超過している場合もすべて検知・通知され、次の予定があれば再スケジュールされること
 *    - 2-4. クリーンアップアラーム（reminder:cleanup）発火時に自動論理削除・完全削除が実行されること
 *
 * 3. OS 通知インタラクション（handleNotificationButtonClick / handleNotificationClick）
 *    - 3-1. スヌーズボタン（buttonIndex: 0）押下で設定分数後に再スケジュールされ、通知がクリアされること
 *    - 3-2. 閉じるボタン（buttonIndex: 1）または通知本体クリックで通知がクリアされること
 */

function createDualMemoryStorage(): LocalStorageAreaLike &
  SessionStorageAreaLike {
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

describe("background Service Worker", () => {
  let localStorage: LocalStorageAreaLike & SessionStorageAreaLike;
  let sessionStorage: LocalStorageAreaLike & SessionStorageAreaLike;

  beforeEach(() => {
    clearRegisteredSidePanelPorts();
    localStorage = createDualMemoryStorage();
    sessionStorage = createDualMemoryStorage();
  });

  describe("1. コンテキストメニュー登録と Side Panel 起動・トグル", () => {
    it("1-1. 選択文字列用メニューのみを登録すること", async () => {
      const created: unknown[] = [];
      const contextMenus = {
        removeAll: (cb?: () => void) => {
          cb?.();
        },
        create: (props: unknown) => {
          created.push(props);
        },
      };

      await setupContextMenus(contextMenus);

      expect(created).toEqual([
        expect.objectContaining({
          id: CONTEXT_MENU_ADD_SELECTION_ID,
          contexts: ["selection"],
        }),
      ]);
    });

    it("1-2. 選択文字列メニュークリック時にテキストを一時保存し、sidePanel.open() を同期的に呼び出すこと", async () => {
      const openSidePanel = vi.fn().mockResolvedValue(undefined);
      const deps: BackgroundDeps = {
        sidePanel: { open: openSidePanel },
        sessionStorage,
      };

      await handleContextMenuClick(
        {
          menuItemId: CONTEXT_MENU_ADD_SELECTION_ID,
          selectionText: "  重要な連絡\n折り返し電話する  ",
        },
        { id: 10, windowId: 20 },
        deps,
      );

      expect(openSidePanel).toHaveBeenCalledTimes(1);
      expect(openSidePanel).toHaveBeenCalledWith({ windowId: 20 });
      const draft = await consumePendingDraftText(sessionStorage);
      expect(draft?.text).toBe("重要な連絡\n折り返し電話する");
    });

    it("1-3. initSidePanelBehavior と Alt+Shift+R コマンドで Side Panel を開閉トグルできること", async () => {
      const setPanelBehavior = vi.fn().mockResolvedValue(undefined);
      await initSidePanelBehavior({ setPanelBehavior });
      expect(setPanelBehavior).toHaveBeenCalledWith({
        openPanelOnActionClick: true,
      });

      const openSidePanel = vi.fn().mockResolvedValue(undefined);
      const closeSidePanel = vi.fn().mockResolvedValue(undefined);

      await handleCommand(
        REMINDER_SIDEPANEL_COMMAND,
        { id: 1, windowId: 99 },
        { sidePanel: { open: openSidePanel, close: closeSidePanel } },
      );
      expect(openSidePanel).toHaveBeenCalledWith({ windowId: 99 });

      const port: SidePanelPortLike = {
        name: REMINDER_SIDEPANEL_PORT_NAME,
        sender: { windowId: 99 },
        postMessage: vi.fn(),
        onMessage: { addListener: vi.fn() },
        onDisconnect: { addListener: vi.fn() },
      };
      registerSidePanelPort(port);

      await handleCommand(
        REMINDER_SIDEPANEL_COMMAND,
        { id: 1, windowId: 99 },
        { sidePanel: { open: openSidePanel, close: closeSidePanel } },
      );
      expect(closeSidePanel).toHaveBeenCalledWith({ windowId: 99 });
    });
  });

  describe("2. アラームスケジュール・期限到来通知・起動時リカバリ", () => {
    it("2-1. syncNextAlarm が最短予定時刻でアラームを設定し、予定なし時はクリアすること", async () => {
      const createAlarm = vi.fn().mockResolvedValue(undefined);
      const clearAlarm = vi.fn().mockResolvedValue(true);
      const deps: BackgroundDeps = {
        localStorage,
        alarms: { create: createAlarm, clear: clearAlarm },
        now: () => 1_000,
      };

      await syncNextAlarm(deps);
      expect(clearAlarm).toHaveBeenCalledWith(REMINDER_DUE_ALARM_NAME);

      await addReminder(
        { description: "遅い予定", scheduledAt: 50_000 },
        { storage: localStorage, now: 1_000, createId: () => "late" },
      );
      await addReminder(
        { description: "早い予定", scheduledAt: 20_000 },
        { storage: localStorage, now: 1_000, createId: () => "early" },
      );

      await syncNextAlarm(deps);
      expect(createAlarm).toHaveBeenCalledWith(REMINDER_DUE_ALARM_NAME, {
        when: 20_000,
      });
    });

    it("2-2 / 2-3. processDueReminders が期限到来済み未通知をすべて OS 通知し、notified へ更新すること", async () => {
      await saveSettings(
        { snoozeMinutes: 15, autoTrashDays: 7, autoPurgeDays: 14 },
        localStorage,
      );
      await addReminder(
        { description: "会議A\n資料準備", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "due-1" },
      );
      await addReminder(
        { description: "タスクB", scheduledAt: 15_000 },
        { storage: localStorage, now: 1_000, createId: () => "due-2" },
      );
      await addReminder(
        { description: "未来C", scheduledAt: 90_000 },
        { storage: localStorage, now: 1_000, createId: () => "future-1" },
      );

      const createNotification = vi.fn().mockResolvedValue(undefined);
      const createAlarm = vi.fn().mockResolvedValue(undefined);
      const clearAlarm = vi.fn().mockResolvedValue(true);

      await processDueReminders({
        localStorage,
        notifications: {
          create: createNotification,
          clear: vi.fn().mockResolvedValue(true),
        },
        alarms: { create: createAlarm, clear: clearAlarm },
        now: () => 20_000,
      });

      expect(createNotification).toHaveBeenCalledTimes(2);
      expect(createNotification).toHaveBeenNthCalledWith(
        1,
        `${REMINDER_NOTIFICATION_PREFIX}due-1`,
        expect.objectContaining({
          type: "basic",
          title: "会議A",
          message: "資料準備",
          buttons: [{ title: "スヌーズ (15分)" }, { title: "閉じる" }],
        }),
      );
      expect(createNotification).toHaveBeenNthCalledWith(
        2,
        `${REMINDER_NOTIFICATION_PREFIX}due-2`,
        expect.objectContaining({
          title: "タスクB",
          message: "予定時刻になりました",
        }),
      );

      const stored = await loadReminders(localStorage);
      expect(stored.find((r) => r.id === "due-1")?.status).toBe("notified");
      expect(stored.find((r) => r.id === "due-2")?.status).toBe("notified");
      expect(stored.find((r) => r.id === "future-1")?.status).toBe("scheduled");
      expect(createAlarm).toHaveBeenCalledWith(REMINDER_DUE_ALARM_NAME, {
        when: 90_000,
      });
    });

    it("2-4. クリーンアップアラーム発火時に自動論理削除が実行されること", async () => {
      const dayMs = 24 * 60 * 60 * 1000;
      const now = 100 * dayMs;
      await addReminder(
        { description: "過去通知", scheduledAt: now - 10 * dayMs },
        { storage: localStorage, now: now - 10 * dayMs, createId: () => "old" },
      );
      await processDueReminders({
        localStorage,
        notifications: {
          create: vi.fn().mockResolvedValue(undefined),
          clear: vi.fn().mockResolvedValue(true),
        },
        alarms: {
          create: vi.fn().mockResolvedValue(undefined),
          clear: vi.fn().mockResolvedValue(true),
        },
        now: () => now - 8 * dayMs,
      });

      await handleAlarm(
        { name: REMINDER_CLEANUP_ALARM_NAME },
        { localStorage, now: () => now },
      );

      const list = await loadReminders(localStorage);
      expect(list[0].status).toBe("deleted");
    });
  });

  describe("3. OS 通知インタラクション", () => {
    it("3-1. スヌーズボタン押下で設定分数後に再スケジュールされ、通知がクリアされること", async () => {
      await saveSettings(
        { snoozeMinutes: 10, autoTrashDays: 7, autoPurgeDays: 14 },
        localStorage,
      );
      await addReminder(
        { description: "スヌーズ対象", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "snz-1" },
      );

      const clearNotification = vi.fn().mockResolvedValue(true);
      const createAlarm = vi.fn().mockResolvedValue(undefined);

      await handleNotificationButtonClick(
        `${REMINDER_NOTIFICATION_PREFIX}snz-1`,
        0,
        {
          localStorage,
          notifications: {
            create: vi.fn().mockResolvedValue(undefined),
            clear: clearNotification,
          },
          alarms: {
            create: createAlarm,
            clear: vi.fn().mockResolvedValue(true),
          },
          now: () => 50_000,
        },
      );

      const list = await loadReminders(localStorage);
      expect(list[0].status).toBe("scheduled");
      expect(list[0].scheduledAt).toBe(50_000 + 10 * 60_000);
      expect(list[0].snoozedCount).toBe(1);
      expect(clearNotification).toHaveBeenCalledWith(
        `${REMINDER_NOTIFICATION_PREFIX}snz-1`,
      );
      expect(createAlarm).toHaveBeenCalledWith(REMINDER_DUE_ALARM_NAME, {
        when: 50_000 + 10 * 60_000,
      });
    });

    it("3-2. 閉じるボタンまたは通知本体クリックで通知がクリアされること", async () => {
      const clearNotification = vi.fn().mockResolvedValue(true);
      const deps: BackgroundDeps = {
        notifications: {
          create: vi.fn().mockResolvedValue(undefined),
          clear: clearNotification,
        },
      };

      await handleNotificationButtonClick(
        `${REMINDER_NOTIFICATION_PREFIX}x`,
        1,
        deps,
      );
      await handleNotificationClick(`${REMINDER_NOTIFICATION_PREFIX}y`, deps);

      expect(clearNotification).toHaveBeenNthCalledWith(
        1,
        `${REMINDER_NOTIFICATION_PREFIX}x`,
      );
      expect(clearNotification).toHaveBeenNthCalledWith(
        2,
        `${REMINDER_NOTIFICATION_PREFIX}y`,
      );
    });
  });
});
