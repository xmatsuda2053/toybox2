import { describe, it, expect } from "vitest";
import {
  DEFAULT_REMINDER_SETTINGS,
  type ReminderRecord,
} from "../models/reminder.model";
import {
  applyLifecycleCleanup,
  extractNotificationBody,
  extractReminderTitle,
  filterRemindersByQuery,
  findDueReminders,
  formatReminderDateTimeValue,
  formatReminderDisplayDateTime,
  normalizeReminderSettings,
  parseReminderDateTimeValue,
  sortReminders,
  mergePopupIds,
  removePopupId,
  resolvePopupReminderItems,
} from "./reminder.utils";

/**
 * 【reminder.utils 仕様 (リマインダー純粋関数ユーティリティ)】
 *
 * 1. タイトル・本文抽出（extractReminderTitle / extractNotificationBody）
 *    - 1-1. 説明の1行目をタイトルとして抽出し、前後の空白をトリムすること
 *    - 1-2. 先頭に空行がある場合は最初の非空行をタイトルとして抽出すること
 *    - 1-3. 空文字・空白のみの説明にはフォールバックタイトル「（無題のリマインダー）」を返すこと
 *    - 1-4. extractNotificationBody は2行目以降を連結して返し、1行のみの場合は補足テキストを返すこと
 *
 * 2. 日時変換・フォーマット（parseReminderDateTimeValue / formatReminderDateTimeValue / formatReminderDisplayDateTime）
 *    - 2-1. "yyyy-MM-dd HH:mm" 文字列をローカルタイムの Unix ミリ秒へ正しく変換し、不正文字列には null を返すこと
 *    - 2-2. Unix ミリ秒を "yyyy-MM-dd HH:mm" および表示用 "yyyy-MM-dd (EEE) HH:mm" へ変換できること
 *
 * 3. 期限到来判定・ソート・フィルタ（findDueReminders / sortReminders / filterRemindersByQuery）
 *    - 3-1. findDueReminders が status === "scheduled" かつ scheduledAt <= now のみ抽出し、scheduledAt 昇順で返すこと
 *    - 3-2. sortReminders が予定（scheduledAt 昇順）・通知済（notifiedAt 降順）・ゴミ箱（deletedAt 降順）でソートすること
 *    - 3-3. filterRemindersByQuery が大文字小文字を区別せず説明文で部分一致検索し、空クエリ時は全件返すこと
 *
 * 4. 設定正規化および自動ライフサイクル遷移（normalizeReminderSettings / applyLifecycleCleanup）
 *    - 4-1. normalizeReminderSettings が不正値・0以下の値をデフォルト値または最小値1へ補正すること
 *    - 4-2. applyLifecycleCleanup が通知後 autoTrashDays 日経過した項目を論理削除（status: "deleted"）へ移行すること
 *    - 4-3. applyLifecycleCleanup が論理削除後 autoPurgeDays 日経過した項目を完全削除（除外）すること
 *    - 4-4. mergePopupIds / removePopupId が重複排除および対象ID除外を行うこと
 *    - 4-5. resolvePopupReminderItems が popupIds に含まれ status === "notified" の項目のみを通知時刻降順で返すこと
 */

function createRecord(overrides: Partial<ReminderRecord>): ReminderRecord {
  return {
    id: "rem-1",
    description: "会議準備\n資料を共有する",
    scheduledAt: 1_000_000,
    notifiedAt: null,
    snoozedCount: 0,
    createdAt: 900_000,
    updatedAt: 900_000,
    deletedAt: null,
    status: "scheduled",
    ...overrides,
  };
}

describe("reminder.utils", () => {
  describe("1. タイトル・本文抽出", () => {
    it("1-1. 説明の1行目をタイトルとして抽出し、前後の空白をトリムすること", () => {
      expect(
        extractReminderTitle("  週次ミーティング  \n議事録を作成する"),
      ).toBe("週次ミーティング");
    });

    it("1-2. 先頭に空行がある場合は最初の非空行をタイトルとして抽出すること", () => {
      expect(extractReminderTitle("\n\n  経費精算の提出  \nレシート添付")).toBe(
        "経費精算の提出",
      );
    });

    it("1-3. 空文字・空白のみの説明にはフォールバックタイトル「（無題のリマインダー）」を返すこと", () => {
      expect(extractReminderTitle("")).toBe("（無題のリマインダー）");
      expect(extractReminderTitle("   \n  \n ")).toBe("（無題のリマインダー）");
    });

    it("1-4. extractNotificationBody は2行目以降を返し、1行のみの場合は補足テキストを返すこと", () => {
      expect(
        extractNotificationBody("週次ミーティング\n14:00 開始\nA会議室"),
      ).toBe("14:00 開始\nA会議室");
      expect(extractNotificationBody("牛乳を買う")).toBe(
        "予定時刻になりました",
      );
    });
  });

  describe("2. 日時変換・フォーマット", () => {
    it('2-1. "yyyy-MM-dd HH:mm" 文字列をローカルタイムの Unix ミリ秒へ正しく変換し、不正文字列には null を返すこと', () => {
      const ts = parseReminderDateTimeValue("2026-12-03 09:30");
      expect(ts).not.toBeNull();
      const d = new Date(ts!);
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(11);
      expect(d.getDate()).toBe(3);
      expect(d.getHours()).toBe(9);
      expect(d.getMinutes()).toBe(30);

      expect(parseReminderDateTimeValue("2026-02-30 09:00")).toBeNull();
      expect(parseReminderDateTimeValue("2026-12-03 24:00")).toBeNull();
      expect(parseReminderDateTimeValue("")).toBeNull();
    });

    it('2-2. Unix ミリ秒を "yyyy-MM-dd HH:mm" および表示用 "yyyy-MM-dd (EEE) HH:mm" へ変換できること', () => {
      const ts = new Date(2026, 11, 3, 9, 5).getTime();
      expect(formatReminderDateTimeValue(ts)).toBe("2026-12-03 09:05");
      expect(formatReminderDisplayDateTime(ts)).toBe("2026-12-03 (木) 09:05");
    });
  });

  describe("3. 期限到来判定・ソート・フィルタ", () => {
    it('3-1. findDueReminders が status === "scheduled" かつ scheduledAt <= now のみ抽出し、scheduledAt 昇順で返すこと', () => {
      const now = 5_000;
      const items: ReminderRecord[] = [
        createRecord({
          id: "pending",
          scheduledAt: null,
          status: "scheduled",
        }),
        createRecord({ id: "future", scheduledAt: 6_000, status: "scheduled" }),
        createRecord({
          id: "due-late",
          scheduledAt: 5_000,
          status: "scheduled",
        }),
        createRecord({
          id: "due-early",
          scheduledAt: 3_000,
          status: "scheduled",
        }),
        createRecord({
          id: "notified",
          scheduledAt: 2_000,
          status: "notified",
          notifiedAt: 2_100,
        }),
        createRecord({
          id: "deleted",
          scheduledAt: 1_000,
          status: "deleted",
          deletedAt: 1_500,
        }),
      ];

      expect(findDueReminders(items, now).map((item) => item.id)).toEqual([
        "due-early",
        "due-late",
      ]);
    });

    it("3-2. sortReminders が予定・通知済・ゴミ箱それぞれ適切な順序でソートすること", () => {
      const scheduled = sortReminders(
        [
          createRecord({ id: "s2", scheduledAt: 200, status: "scheduled" }),
          createRecord({
            id: "s-pending-1",
            scheduledAt: null,
            createdAt: 10,
            status: "scheduled",
          }),
          createRecord({ id: "s1", scheduledAt: 100, status: "scheduled" }),
          createRecord({
            id: "s-pending-2",
            scheduledAt: null,
            createdAt: 20,
            status: "scheduled",
          }),
        ],
        "scheduled",
      );
      expect(scheduled.map((x) => x.id)).toEqual([
        "s-pending-2",
        "s-pending-1",
        "s1",
        "s2",
      ]);

      const notified = sortReminders(
        [
          createRecord({ id: "n1", notifiedAt: 100, status: "notified" }),
          createRecord({ id: "n2", notifiedAt: 200, status: "notified" }),
        ],
        "notified",
      );
      expect(notified.map((x) => x.id)).toEqual(["n2", "n1"]);

      const deleted = sortReminders(
        [
          createRecord({ id: "d1", deletedAt: 100, status: "deleted" }),
          createRecord({ id: "d2", deletedAt: 300, status: "deleted" }),
        ],
        "deleted",
      );
      expect(deleted.map((x) => x.id)).toEqual(["d2", "d1"]);
    });

    it("3-3. filterRemindersByQuery が大文字小文字を区別せず説明文で部分一致検索し、空クエリ時は全件返すこと", () => {
      const items = [
        createRecord({ id: "1", description: "API レビュー\nPR確認" }),
        createRecord({ id: "2", description: "牛乳を買う" }),
      ];

      expect(filterRemindersByQuery(items, "api").map((x) => x.id)).toEqual([
        "1",
      ]);
      expect(filterRemindersByQuery(items, "  ").map((x) => x.id)).toEqual([
        "1",
        "2",
      ]);
    });
  });

  describe("4. 設定正規化および自動ライフサイクル遷移", () => {
    it("4-1. normalizeReminderSettings が不正値・0以下の値をデフォルト値または最小値1へ補正すること", () => {
      expect(normalizeReminderSettings(undefined)).toEqual(
        DEFAULT_REMINDER_SETTINGS,
      );
      expect(
        normalizeReminderSettings({
          snoozeMinutes: 0,
          autoTrashDays: -5,
          autoPurgeDays: 21.8,
          osNotification: false,
          persistentPopup: false,
        }),
      ).toEqual({
        snoozeMinutes: 1,
        autoTrashDays: 1,
        autoPurgeDays: 21,
        osNotification: false,
        persistentPopup: false,
      });
    });

    it("4-2. applyLifecycleCleanup が通知後 autoTrashDays 日経過した項目を論理削除へ移行すること", () => {
      const dayMs = 24 * 60 * 60 * 1000;
      const now = 100 * dayMs;
      const items = [
        createRecord({
          id: "keep-notified",
          status: "notified",
          notifiedAt: now - 6 * dayMs,
        }),
        createRecord({
          id: "auto-trash",
          status: "notified",
          notifiedAt: now - 7 * dayMs,
        }),
      ];

      const result = applyLifecycleCleanup(
        items,
        {
          snoozeMinutes: 10,
          autoTrashDays: 7,
          autoPurgeDays: 14,
          osNotification: true,
          persistentPopup: true,
        },
        now,
      );

      expect(result.changed).toBe(true);
      expect(
        result.reminders.find((r) => r.id === "keep-notified")?.status,
      ).toBe("notified");
      const trashed = result.reminders.find((r) => r.id === "auto-trash");
      expect(trashed?.status).toBe("deleted");
      expect(trashed?.deletedAt).toBe(now);
    });

    it("4-3. applyLifecycleCleanup が論理削除後 autoPurgeDays 日経過した項目を完全削除すること", () => {
      const dayMs = 24 * 60 * 60 * 1000;
      const now = 100 * dayMs;
      const items = [
        createRecord({
          id: "keep-deleted",
          status: "deleted",
          deletedAt: now - 13 * dayMs,
        }),
        createRecord({
          id: "auto-purge",
          status: "deleted",
          deletedAt: now - 14 * dayMs,
        }),
      ];

      const result = applyLifecycleCleanup(
        items,
        {
          snoozeMinutes: 10,
          autoTrashDays: 7,
          autoPurgeDays: 14,
          osNotification: true,
          persistentPopup: true,
        },
        now,
      );

      expect(result.changed).toBe(true);
      expect(result.reminders.map((r) => r.id)).toEqual(["keep-deleted"]);
    });

    it("4-4. mergePopupIds / removePopupId が重複排除および対象ID除外を行うこと", () => {
      expect(mergePopupIds(["a", "b"], ["b", "c", "a", "d"])).toEqual([
        "a",
        "b",
        "c",
        "d",
      ]);
      expect(removePopupId(["a", "b", "c"], "b")).toEqual(["a", "c"]);
    });

    it('4-5. resolvePopupReminderItems が popupIds に含まれ status === "notified" の項目のみを通知時刻降順で返すこと', () => {
      const items = [
        createRecord({
          id: "old",
          status: "notified",
          notifiedAt: 1000,
          scheduledAt: 900,
        }),
        createRecord({
          id: "new",
          status: "notified",
          notifiedAt: 3000,
          scheduledAt: 2900,
        }),
        createRecord({
          id: "snoozed",
          status: "scheduled",
          notifiedAt: 2000,
          scheduledAt: 5000,
        }),
        createRecord({
          id: "dismissed",
          status: "notified",
          notifiedAt: 4000,
        }),
      ];

      expect(
        resolvePopupReminderItems(items, ["old", "new", "snoozed"]).map(
          (i) => i.id,
        ),
      ).toEqual(["new", "old"]);
    });
  });
});
