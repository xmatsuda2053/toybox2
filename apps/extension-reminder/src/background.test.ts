import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  CONTEXT_MENU_ADD_SELECTION_ID,
  REMINDER_CLEANUP_ALARM_NAME,
  REMINDER_DUE_ALARM_NAME,
  REMINDER_NOTIFICATION_PREFIX,
  handleActionClick,
  handleAlarm,
  handleCommand,
  handleContextMenuClick,
  handleNotificationButtonClick,
  handleNotificationClick,
  handlePopupWindowRemoved,
  NOTIFICATION_POPUP_PAGE,
  openOrFocusBoardTab,
  processDueReminders,
  setupContextMenus,
  syncNextAlarm,
  type BackgroundDeps,
} from "./background";
import {
  REMINDER_BOARD_COMMAND,
  REMINDER_BOARD_PAGE,
} from "./models/reminder.model";
import {
  addReminder,
  loadPopupIds,
  loadPopupWindowId,
  loadReminders,
  savePopupWindowId,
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
 * 1. コンテキストメニュー登録と独自タブ起動・前面フォーカス（setupContextMenus / openOrFocusBoardTab / handleActionClick / handleContextMenuClick / handleCommand）
 *    - 1-1. 選択文字列用メニュー（contexts: ["selection"]）のみを登録すること
 *    - 1-2. 選択文字列メニュークリック時にテキストを一時保存し、独自タブ（board.html）を開くこと
 *    - 1-3. アイコンクリック・Alt+Shift+R コマンドで未開設時はタブを新規作成し、既開タブがある場合は既存タブとウィンドウを前面フォーカスすること
 *
 * 2. アラームスケジュール・期限到来通知・起動時リカバリ（syncNextAlarm / processDueReminders / handleAlarm）
 *    - 2-1. syncNextAlarm が scheduled の最短予定時刻で reminder:due アラームを設定し、予定なし時はクリアすること
 *    - 2-2. processDueReminders が期限到来済みかつ未通知のリマインダーに OS 通知（1行目タイトル・2行目以降本文・スヌーズ/閉じるボタン）を発行し notified へ更新すること
 *    - 2-3. 次回起動時等で複数件が期限超過している場合もすべて検知・通知され、次の予定があれば再スケジュールされること
 *    - 2-4. クリーンアップアラーム（reminder:cleanup）発火時に自動論理削除・完全削除が実行されること
 *    - 2-5. persistentPopup 有効時、期限到来で popupIds を追記し type: "popup" ウィンドウを作成して windowId を保存すること
 *    - 2-6. 既に通知ポップアップウィンドウが存在する場合は新規作成せず windows.update({ focused: true }) で前面化すること
 *    - 2-7. persistentPopup 無効時は通知ポップアップウィンドウを作成しないこと
 *    - 2-8. osNotification 無効時は OS 通知を発行せず、常駐ポップアップウィンドウのみ表示すること
 *
 * 3. OS 通知・ポップアップ連動インタラクション（handleNotificationButtonClick / handleNotificationClick / handlePopupWindowRemoved）
 *    - 3-1. スヌーズボタン（buttonIndex: 0）押下で設定分数後に再スケジュールされ、通知がクリアされること
 *    - 3-2. 閉じるボタン（buttonIndex: 1）または通知本体クリックで通知がクリアされること
 *    - 3-3. OS 通知操作で popupIds から対象IDが除外され、残件 0 件時はポップアップウィンドウも閉じられること
 *    - 3-4. 通知ポップアップウィンドウが閉じられた際（handlePopupWindowRemoved）、popupWindowId と popupIds がクリアされること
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
    localStorage = createDualMemoryStorage();
    sessionStorage = createDualMemoryStorage();
  });

  describe("1. コンテキストメニュー登録と独自タブ起動・前面フォーカス", () => {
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

    it("1-2. 選択文字列メニュークリック時にテキストを一時保存し、独自タブを開くこと", async () => {
      const createTab = vi.fn().mockResolvedValue({ id: 42, windowId: 7 });
      const getContexts = vi.fn().mockResolvedValue([]);
      const boardUrl = `chrome-extension://ext/${REMINDER_BOARD_PAGE}`;
      const deps: BackgroundDeps = {
        tabs: { create: createTab, update: vi.fn() },
        runtime: { getContexts, getURL: () => boardUrl },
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

      expect(getContexts).toHaveBeenCalledWith({
        contextTypes: ["TAB"],
        documentUrls: [boardUrl],
      });
      expect(createTab).toHaveBeenCalledTimes(1);
      expect(createTab).toHaveBeenCalledWith({ url: boardUrl });
      const draft = await consumePendingDraftText(sessionStorage);
      expect(draft?.text).toBe("重要な連絡\n折り返し電話する");
    });

    it("1-3. アイコンクリックとコマンドで未開設時は新規タブ作成、既開タブがある場合は既存タブとウィンドウを前面フォーカスすること", async () => {
      const boardUrl = `chrome-extension://ext/${REMINDER_BOARD_PAGE}`;
      const createTab = vi.fn().mockResolvedValue({ id: 101, windowId: 5 });
      const updateTab = vi.fn().mockResolvedValue({ id: 101, windowId: 5 });
      const updateWindow = vi.fn().mockResolvedValue({ id: 5 });
      const getContexts = vi
        .fn()
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([{ tabId: 101, windowId: 5 }])
        .mockResolvedValueOnce([{ tabId: 101, windowId: 5 }]);

      const deps: BackgroundDeps = {
        tabs: { create: createTab, update: updateTab },
        windows: { update: updateWindow },
        runtime: { getContexts, getURL: () => boardUrl },
      };

      // 未開設時: アイコンクリックで新規タブ作成
      await handleActionClick(deps);
      expect(createTab).toHaveBeenCalledTimes(1);
      expect(createTab).toHaveBeenCalledWith({ url: boardUrl });

      // 既開時: コマンドで既存タブ・ウィンドウを前面化（新規作成はしない）
      await handleCommand(REMINDER_BOARD_COMMAND, undefined, deps);
      expect(createTab).toHaveBeenCalledTimes(1);
      expect(updateTab).toHaveBeenCalledWith(101, { active: true });
      expect(updateWindow).toHaveBeenCalledWith(5, { focused: true });

      // 無関係なコマンドは無視すること
      await handleCommand("other-command", undefined, deps);
      expect(updateTab).toHaveBeenCalledTimes(1);

      // openOrFocusBoardTab 直接呼び出しでも前面化すること
      await openOrFocusBoardTab(deps);
      expect(updateTab).toHaveBeenCalledTimes(2);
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
        { description: "日時未設定メモ", scheduledAt: null },
        { storage: localStorage, now: 1_000, createId: () => "pending" },
      );
      await syncNextAlarm(deps);
      expect(clearAlarm).toHaveBeenCalledTimes(2);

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
        { description: "保留メモ", scheduledAt: null },
        { storage: localStorage, now: 1_000, createId: () => "pending-1" },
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
      expect(stored.find((r) => r.id === "pending-1")?.status).toBe(
        "scheduled",
      );
      expect(stored.find((r) => r.id === "pending-1")?.scheduledAt).toBeNull();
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

    it('2-5 / 2-6. persistentPopup 有効時は type: "popup" ウィンドウを作成し、既存ウィンドウがある場合は focused: true で前面化すること', async () => {
      await addReminder(
        { description: "会議1", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "p-1" },
      );

      const createWindow = vi.fn().mockResolvedValue({ id: 777 });
      const updateWindow = vi.fn().mockResolvedValue({ id: 777 });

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
        windows: {
          create: createWindow,
          update: updateWindow,
        },
        getPopupUrl: () => `chrome-extension://ext/${NOTIFICATION_POPUP_PAGE}`,
        now: () => 20_000,
      });

      expect(createWindow).toHaveBeenCalledWith(
        expect.objectContaining({
          url: `chrome-extension://ext/${NOTIFICATION_POPUP_PAGE}`,
          type: "popup",
          focused: true,
        }),
      );
      expect(await loadPopupIds(localStorage)).toEqual(["p-1"]);
      expect(await loadPopupWindowId(localStorage)).toBe(777);

      // 2件目到来時は既存ウィンドウを前面化し、create は再実行しないこと
      await addReminder(
        { description: "会議2", scheduledAt: 25_000 },
        { storage: localStorage, now: 20_000, createId: () => "p-2" },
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
        windows: {
          create: createWindow,
          update: updateWindow,
        },
        getPopupUrl: () => `chrome-extension://ext/${NOTIFICATION_POPUP_PAGE}`,
        now: () => 30_000,
      });

      expect(createWindow).toHaveBeenCalledTimes(1);
      expect(updateWindow).toHaveBeenCalledWith(777, { focused: true });
      expect(await loadPopupIds(localStorage)).toEqual(["p-1", "p-2"]);
    });

    it("2-7. persistentPopup 無効時は通知ポップアップウィンドウを作成しないこと", async () => {
      await saveSettings(
        {
          snoozeMinutes: 10,
          autoTrashDays: 7,
          autoPurgeDays: 14,
          persistentPopup: false,
        },
        localStorage,
      );
      await addReminder(
        { description: "OS通知のみ", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "os-only" },
      );

      const createWindow = vi.fn().mockResolvedValue({ id: 888 });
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
        windows: {
          create: createWindow,
          update: vi.fn(),
        },
        now: () => 20_000,
      });

      expect(createWindow).not.toHaveBeenCalled();
      expect(await loadPopupIds(localStorage)).toEqual([]);
    });

    it("2-8. osNotification 無効時は OS 通知を発行せず、常駐ポップアップウィンドウのみ表示すること", async () => {
      await saveSettings(
        {
          snoozeMinutes: 10,
          autoTrashDays: 7,
          autoPurgeDays: 14,
          osNotification: false,
          persistentPopup: true,
        },
        localStorage,
      );
      await addReminder(
        { description: "ポップアップのみ", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "popup-only" },
      );

      const createNotification = vi.fn().mockResolvedValue(undefined);
      const createWindow = vi.fn().mockResolvedValue({ id: 999 });
      await processDueReminders({
        localStorage,
        notifications: {
          create: createNotification,
          clear: vi.fn().mockResolvedValue(true),
        },
        alarms: {
          create: vi.fn().mockResolvedValue(undefined),
          clear: vi.fn().mockResolvedValue(true),
        },
        windows: {
          create: createWindow,
          update: vi.fn(),
        },
        now: () => 20_000,
      });

      expect(createNotification).not.toHaveBeenCalled();
      expect(createWindow).toHaveBeenCalledTimes(1);
      expect(await loadPopupIds(localStorage)).toEqual(["popup-only"]);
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

    it("3-3. OS 通知操作で popupIds から対象IDが除外され、残件 0 件時はポップアップウィンドウも閉じられること", async () => {
      await addReminder(
        { description: "通知1", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "n-1" },
      );
      const createWindow = vi.fn().mockResolvedValue({ id: 555 });
      const removeWindow = vi.fn().mockResolvedValue(undefined);
      const deps: BackgroundDeps = {
        localStorage,
        notifications: {
          create: vi.fn().mockResolvedValue(undefined),
          clear: vi.fn().mockResolvedValue(true),
        },
        alarms: {
          create: vi.fn().mockResolvedValue(undefined),
          clear: vi.fn().mockResolvedValue(true),
        },
        windows: {
          create: createWindow,
          update: vi.fn().mockResolvedValue({ id: 555 }),
          remove: removeWindow,
        },
        now: () => 20_000,
      };

      await processDueReminders(deps);
      expect(await loadPopupIds(localStorage)).toEqual(["n-1"]);

      await handleNotificationClick(`${REMINDER_NOTIFICATION_PREFIX}n-1`, deps);
      expect(await loadPopupIds(localStorage)).toEqual([]);
      expect(removeWindow).toHaveBeenCalledWith(555);
      expect(await loadPopupWindowId(localStorage)).toBeNull();
    });

    it("3-4. 通知ポップアップウィンドウが閉じられた際、popupWindowId と popupIds がクリアされること", async () => {
      await savePopupWindowId(900, localStorage);
      await addReminder(
        { description: "通知A", scheduledAt: 10_000 },
        { storage: localStorage, now: 1_000, createId: () => "n-a" },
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
        windows: {
          create: vi.fn().mockResolvedValue({ id: 900 }),
          update: vi.fn().mockResolvedValue({ id: 900 }),
        },
        now: () => 20_000,
      });

      // 別ウィンドウIDは無視されること
      await handlePopupWindowRemoved(111, { localStorage });
      expect(await loadPopupWindowId(localStorage)).toBe(900);
      expect(await loadPopupIds(localStorage)).toEqual(["n-a"]);

      // 対象ウィンドウIDが閉じられたらクリアされること
      await handlePopupWindowRemoved(900, { localStorage });
      expect(await loadPopupWindowId(localStorage)).toBeNull();
      expect(await loadPopupIds(localStorage)).toEqual([]);
    });
  });
});
