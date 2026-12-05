import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/db/schema/database.schema";
import type { TaskRecord } from "@/db/models/task.model";
import {
  TaskListQuery,
  calculateQuickAccessTaskCounts,
} from "./task-list.query";

/**
 * 【TaskListQuery テスト仕様】
 *
 * 1. 横断検索機能（searchTasks / searchTaskIds）
 *    - 1-1. タスクの name にキーワードが含まれる場合、合致するタスクが抽出されること
 *    - 1-2. タスクの description にキーワードが含まれる場合、合致するタスクが抽出されること
 *    - 1-3. 紐づく issues の title または value にキーワードが含まれる場合、親タスクが抽出されること
 *    - 1-4. 紐づく logs の content にキーワードが含まれる場合、親タスクが抽出されること
 *    - 1-5. 紐づく notes の content にキーワードが含まれる場合、親タスクが抽出されること
 *    - 1-6. 大文字小文字を区別せず部分一致すること
 *    - 1-7. キーワードが空または空白のみの場合、全件抽出されること
 *    - 1-8. タスクの contacts（部署・氏名・連絡先）にキーワードが含まれる場合、大文字小文字を区別せず該当タスクが抽出されること
 *    - 1-9. タグ名にキーワードが含まれる場合、該当タスクが抽出されること
 *    - 1-10. '#タグ名' 形式で検索した場合、タグのみを対象として部分一致検索を行うこと
 *    - 1-11. '#タグ名' と通常キーワードを組み合わせたAND検索ができること
 *    - 1-12. '-#タグ名' 形式で指定したタグを持たないタスクを抽出できること（単独・AND・大文字小文字無視・部分一致）
 *
 * 2. QuickAccess フィルタリング機能
 *    - 2-1. isBookmarkSelected が true の場合、bookmark が true のタスクのみ抽出されること
 *    - 2-2. isUncategorizedSelected が true の場合、labelId が未分類（undefined または 0）のタスクのみ抽出されること
 *    - 2-3. isOverdueSelected が true の場合、期限切れ（isOverdue）のタスクのみ抽出されること
 *    - 2-4. isAsapSelected が true の場合、期限当日（isAsap）のタスクのみ抽出されること
 *    - 2-5. isUpcomingSelected が true の場合、期限間近（isUpcoming: 3日以内）のタスクのみ抽出されること
 *    - 2-6. isDoneSelected が false の場合、ステータスが完了（statusCode: 9）のタスクが除外されること
 *    - 2-7. isProgressSelected が false の場合、ステータスが対応中（statusCode: 5）のタスクが除外されること
 *    - 2-8. isPendingSelected が false の場合、ステータスが未着手（statusCode: 0）のタスクが除外されること
 *    - 2-9. タスク本体の期限は未来だが、紐づく未完了 Issue が期限切れ（overdue）の場合、isOverdueSelected: true で抽出されること
 *    - 2-10. タスク本体の期限は未来だが、紐づく未完了 Issue が期限当日（asap）の場合、isAsapSelected: true で抽出されること
 *    - 2-11. タスク本体の期限は未来だが、紐づく未完了 Issue が期限間近（upcoming）の場合、isUpcomingSelected: true で抽出されること
 *
 * 3. 複合フィルタリングおよびソート
 *    - 3-1. fiscalYear, labelId, QuickAccess, 検索キーワードを同時に指定した場合、全ての条件を満たすタスクのみ抽出されること
 *    - 3-2. 抽出されたタスクが第1キー: dueDate 昇順、第2キー: name 昇順（五十音順）で正しくソートされること
 *    - 3-3. sortMode に "name" を指定した場合、第1キー: name 昇順（日本語自然順）、第2キー: dueDate 昇順で正しくソートされること
 *    - 3-4. sortMode に "dueDate" を指定した場合、期限日昇順 → タスク名昇順で正しくソートされること
 *
 * 4. QuickAccess タスク件数の集計機能（getQuickAccessTaskCounts）
 *    - 4-1. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、bookmark が true の件数が正しく集計され、完了タスクは除外されること
 *    - 4-2. 対象年度に属するタスクのうち、未分類（labelId が 0 または undefined）の件数が正しく集計されること（全ステータス対象）
 *    - 4-3. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、期限切れ（isOverdue）の件数が正しく集計され、完了タスクは除外されること
 *    - 4-4. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、期限当日（isAsap）の件数が正しく集計され、完了タスクは除外されること
 *    - 4-5. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、期限間近（isWithinAnyDaysBefore 3日以内）の件数が正しく集計され、完了タスクは除外されること
 *    - 4-6. 異なる年度のタスクが混在する場合、指定した年度のタスクのみが集計対象となること
 *    - 4-7. タスク本体の期限は未来だが、紐づく未完了 Issue が期限切れの場合、overdue 件数に加算されること
 *    - 4-8. タスク本体の期限は未来だが、紐づく未完了 Issue が期限当日の場合、asap 件数に加算されること
 *    - 4-9. タスク本体の期限は未来だが、紐づく未完了 Issue が期限間近の場合、upcoming 件数に加算されること
 *    - 4-10. 完了タスク（statusCode: 9）に紐づく未完了 Issue が期限切れであっても、overdue 件数には加算されないこと
 *
 * 5. QuickAccess タスク件数の純粋関数集計（calculateQuickAccessTaskCounts）
 *    - 5-1. 未完了タスクの期限日判定が正しく反映されること
 *    - 5-2. bookmark は未完了タスクのみ、未分類（labelId: undefined / 0）はステータスに関わらず正確に集計されること
 *    - 5-3. taskIssueDueStatusMap が渡された場合、未完了Issueの期限ステータスが overdue / asap / upcoming 件数に反映されること
 *
 * 6. Issues 件数の集計機能（getTaskIssueCounts）
 *    - 6-1. 指定会計年度のタスクに紐づく Issue の完了件数（done）と総件数（total）をタスクIDごとの Map で取得できること
 *    - 6-2. Issue が存在しないタスクは { done: 0, total: 0 } が返ること
 *    - 6-3. 異なる会計年度のタスクに紐づく Issue は集計に含まれないこと
 *    - 6-4. 未完了Issueの期限ステータス（overdue > asap > upcoming）が集計され、dueIconInfo に最優先ステータス情報が格納されること
 */
describe("TaskListQuery Tests", () => {
  let query: TaskListQuery;

  // 基準日（テスト実行時の現在日）
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueDate = new Date(today.getTime() - 24 * 60 * 60 * 1000); // 昨日（期限切れ）
  const asapDate = new Date(today.getTime()); // 当日
  const upcomingDate = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000); // 2日後（間近）
  const futureDate = new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000); // 10日後（将来）

  beforeEach(async () => {
    await db.tasks.clear();
    await db.issues.clear();
    await db.logs.clear();
    await db.notes.clear();
    await db.tags.clear();

    query = new TaskListQuery(db);
  });

  describe("1. 横断検索機能（searchTasks / searchTaskIds）", () => {
    it("1-1. タスクの name にキーワードが含まれる場合、合致するタスクが抽出されること", async () => {
      const id1 = await db.tasks.add({
        name: "要件定義書の作成",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "画面モックアップ設計",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "要件定義",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(id1);
    });

    it("1-2. タスクの description にキーワードが含まれる場合、合致するタスクが抽出されること", async () => {
      const id1 = await db.tasks.add({
        name: "タスクA",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "データベース設計の確認が必要",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "タスクB",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "UI実装の確認",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "データベース",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(id1);
    });

    it("1-3. 紐づく issues の title または value にキーワードが含まれる場合、親タスクが抽出されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスクA",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 0,
        title: "API認証エラーの解消",
        value: "トークンのリフレッシュ処理に不具合あり",
        dueDate: futureDate,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "トークン",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });

    it("1-4. 紐づく logs の content にキーワードが含まれる場合、親タスクが抽出されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスクA",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.logs.add({
        taskId,
        value: "クライアントと打合せ実施、仕様合意完了",
        createdAt: new Date(),
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "打合せ",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });

    it("1-5. 紐づく notes の content にキーワードが含まれる場合、親タスクが抽出されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスクA",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.notes.add({
        taskId,
        value: "参考URL: https://example.com/spec",
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "example.com",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });

    it("1-6. 大文字小文字を区別せず部分一致すること", async () => {
      const taskId = await db.tasks.add({
        name: "StepNote Project",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "Frontend Work",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "stepnote",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });

    it("1-7. キーワードが空または空白のみの場合、全件抽出されること", async () => {
      await db.tasks.add({
        name: "タスク1",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "タスク2",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "   ",
      });

      expect(results.length).toBe(2);
    });

    it("1-8. タスクの contacts（部署・氏名・連絡先）にキーワードが含まれる場合、大文字小文字を区別せず該当タスクが抽出されること", async () => {
      const id1 = await db.tasks.add({
        name: "タスクA",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [
          { div: "Marketing Dept", name: "山田花子", tel: "03-1234-5678" },
        ],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "タスクB",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [{ div: "総務部", name: "佐藤次郎", tel: "03-9999-0000" }],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const byDiv = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "marketing",
      });
      expect(byDiv.map((t) => t.id)).toEqual([id1]);

      const byName = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "山田",
      });
      expect(byName.map((t) => t.id)).toEqual([id1]);

      const byTel = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "1234-5678",
      });
      expect(byTel.map((t) => t.id)).toEqual([id1]);
    });

    it("1-9. 通常キーワード検索でタスクに付与されたタグ名にも合致すること", async () => {
      const tagId = await db.tags.add({
        name: "最優先",
        description: "",
        variant: "danger",
      });
      const id1 = await db.tasks.add({
        name: "定例会議の準備",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagId],
      });
      await db.tasks.add({
        name: "通常タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "特記事項なし",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [],
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "最優先",
      });
      expect(results.map((t) => t.id)).toEqual([id1]);
    });

    it("1-10. '#タグ名' 形式で検索した場合、タグのみを対象として部分一致検索を行うこと", async () => {
      const tagUrgentId = await db.tags.add({
        name: "緊急対応",
        description: "",
        variant: "danger",
      });
      const tagUiId = await db.tags.add({
        name: "UI改善",
        description: "",
        variant: "brand",
      });
      const idWithTag = await db.tasks.add({
        name: "サーバー設定",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "通常の説明",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagUrgentId],
      });
      // タスク名や説明に「緊急」を含むが、タグには「緊急」を持たないタスク
      await db.tasks.add({
        name: "緊急連絡網の更新",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "緊急対応手順の確認",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagUiId],
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "#緊急",
      });
      expect(results.map((t) => t.id)).toEqual([idWithTag]);
    });

    it("1-11. '#タグ名' と通常キーワードを組み合わせたAND検索ができること", async () => {
      const tagApiId = await db.tags.add({
        name: "API",
        description: "",
        variant: "brand",
      });
      const idMatch = await db.tasks.add({
        name: "認証エンドポイント修正",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagApiId],
      });
      await db.tasks.add({
        name: "画面デザイン修正",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagApiId],
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "#api 認証",
      });
      expect(results.map((t) => t.id)).toEqual([idMatch]);
    });

    it("1-12. '-#タグ名' 形式で指定したタグを持たないタスクを抽出できること（単独・AND・大文字小文字無視・部分一致）", async () => {
      const tagUrgentId = await db.tags.add({
        name: "緊急対応",
        description: "",
        variant: "danger",
      });
      const tagApiId = await db.tags.add({
        name: "API連携",
        description: "",
        variant: "brand",
      });

      const idNoTag = await db.tasks.add({
        name: "基盤タスクA",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "通常作業",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [],
      });
      const idApiOnly = await db.tasks.add({
        name: "基盤タスクB",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "API確認",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagApiId],
      });
      const idUrgentAndApi = await db.tasks.add({
        name: "基盤タスクC",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "緊急作業",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
        tagIds: [tagUrgentId, tagApiId],
      });
      await db.notes.add({
        taskId: idApiOnly,
        value: "進捗メモを残す",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await db.notes.add({
        taskId: idUrgentAndApi,
        value: "進捗メモを残す",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // -#タグ名 の単独指定（タグ未付与タスクも含む）
      const soloExcluded = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "-#緊急",
      });
      expect(soloExcluded.map((t) => t.id)).toEqual([idNoTag, idApiOnly]);

      // 通常キーワード（サブアイテム一致含む）＋ -#タグ名
      const combinedNoteExcluded = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "進捗メモ -#緊急",
      });
      expect(combinedNoteExcluded.map((t) => t.id)).toEqual([idApiOnly]);

      // #タグ名 ＋ -#タグ名（大文字小文字無視・部分一致）
      const tagCombined = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "#api -#緊急",
      });
      expect(tagCombined.map((t) => t.id)).toEqual([idApiOnly]);

      // 複数の -#タグ名 指定
      const multiExcluded = await query.getFilteredTasks({
        fiscalYear: 2026,
        searchKeyword: "-#緊急 -#api",
      });
      expect(multiExcluded.map((t) => t.id)).toEqual([idNoTag]);
    });
  });

  describe("2. QuickAccess フィルタリング機能", () => {
    it("2-1. isBookmarkSelected が true の場合、bookmark が true のタスクのみ抽出されること", async () => {
      const id1 = await db.tasks.add({
        name: "ブックマーク済みタスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: true,
        selected: false,
      });
      await db.tasks.add({
        name: "通常タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isBookmarkSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(id1);
    });

    it("2-2. isUncategorizedSelected が true の場合、labelId が未分類（undefined または 0）のタスクのみ抽出されること", async () => {
      const id1 = await db.tasks.add({
        name: "未分類タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 0,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "分類済みタスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 2,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isUncategorizedSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(id1);
    });

    it("2-3. isOverdueSelected が true の場合、期限切れ（isOverdue）のタスクのみ抽出されること", async () => {
      const idOverdue = await db.tasks.add({
        name: "期限切れタスク",
        statusCode: 0,
        dueDate: overdueDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "将来タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isOverdueSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(idOverdue);
    });

    it("2-4. isAsapSelected が true の場合、期限当日（isAsap）のタスクのみ抽出されること", async () => {
      const idAsap = await db.tasks.add({
        name: "当日タスク",
        statusCode: 0,
        dueDate: asapDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "将来タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isAsapSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(idAsap);
    });

    it("2-5. isUpcomingSelected が true の場合、期限間近（isUpcoming: 3日以内）のタスクのみ抽出されること", async () => {
      const idUpcoming = await db.tasks.add({
        name: "間近タスク",
        statusCode: 0,
        dueDate: upcomingDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.tasks.add({
        name: "将来タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isUpcomingSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(idUpcoming);
    });

    it("2-6. isDoneSelected が false の場合、ステータスが完了（statusCode: 9）のタスクが除外されること", async () => {
      await db.tasks.add({
        name: "完了タスク",
        statusCode: 9,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const idProgress = await db.tasks.add({
        name: "対応中タスク",
        statusCode: 5,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: {
          isDoneSelected: false,
          isProgressSelected: true,
          isPendingSelected: true,
        },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(idProgress);
    });

    it("2-7. isProgressSelected が false の場合、ステータスが対応中（statusCode: 5）のタスクが除外されること", async () => {
      await db.tasks.add({
        name: "対応中タスク",
        statusCode: 5,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const idPending = await db.tasks.add({
        name: "未着手タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: {
          isDoneSelected: true,
          isProgressSelected: false,
          isPendingSelected: true,
        },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(idPending);
    });

    it("2-8. isPendingSelected が false の場合、ステータスが未着手（statusCode: 0）のタスクが除外されること", async () => {
      await db.tasks.add({
        name: "未着手タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const idDone = await db.tasks.add({
        name: "完了タスク",
        statusCode: 9,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: {
          isDoneSelected: true,
          isProgressSelected: true,
          isPendingSelected: false,
        },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(idDone);
    });

    it("2-9. タスク本体の期限は未来だが、紐づく未完了 Issue が期限切れ（overdue）の場合、isOverdueSelected: true で抽出されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスク本体は余裕あり",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 0,
        title: "遅延中のサブ課題",
        value: "",
        dueDate: overdueDate,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isOverdueSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });

    it("2-10. タスク本体の期限は未来だが、紐づく未完了 Issue が期限当日（asap）の場合、isAsapSelected: true で抽出されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスク本体は余裕あり",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 5,
        title: "本日対応のサブ課題",
        value: "",
        dueDate: asapDate,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isAsapSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });

    it("2-11. タスク本体の期限は未来だが、紐づく未完了 Issue が期限間近（upcoming）の場合、isUpcomingSelected: true で抽出されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスク本体は余裕あり",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 0,
        title: "明日対応のサブ課題",
        value: "",
        dueDate: upcomingDate,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        quickAccess: { isUpcomingSelected: true },
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(taskId);
    });
  });

  describe("3. 複合フィルタリングおよびソート", () => {
    it("3-1. fiscalYear, labelId, QuickAccess, 検索キーワードを同時に指定した場合、全ての条件を満たすタスクのみ抽出されること", async () => {
      const matchId = await db.tasks.add({
        name: "本命タスク（重要開発）",
        statusCode: 5,
        dueDate: upcomingDate,
        contacts: [],
        description: "マッチするタスク",
        fiscalYear: 2026,
        labelId: 10,
        bookmark: true,
        selected: false,
      });

      // 年度違い
      await db.tasks.add({
        name: "他年度タスク（重要開発）",
        statusCode: 5,
        dueDate: upcomingDate,
        contacts: [],
        description: "マッチしない",
        fiscalYear: 2025,
        labelId: 10,
        bookmark: true,
        selected: false,
      });

      // ラベル違い
      await db.tasks.add({
        name: "他ラベルタスク（重要開発）",
        statusCode: 5,
        dueDate: upcomingDate,
        contacts: [],
        description: "マッチしない",
        fiscalYear: 2026,
        labelId: 99,
        bookmark: true,
        selected: false,
      });

      // ブックマークなし
      await db.tasks.add({
        name: "非ブックマーク（重要開発）",
        statusCode: 5,
        dueDate: upcomingDate,
        contacts: [],
        description: "マッチしない",
        fiscalYear: 2026,
        labelId: 10,
        bookmark: false,
        selected: false,
      });

      // キーワード不一致
      await db.tasks.add({
        name: "別件タスク",
        statusCode: 5,
        dueDate: upcomingDate,
        contacts: [],
        description: "マッチしない",
        fiscalYear: 2026,
        labelId: 10,
        bookmark: true,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        labelId: 10,
        quickAccess: { isBookmarkSelected: true },
        searchKeyword: "重要開発",
      });

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(matchId);
    });

    it("3-2. 抽出されたタスクが第1キー: dueDate 昇順、第2キー: name 昇順（五十音順）で正しくソートされること", async () => {
      const date1 = new Date("2026-05-01");
      const date2 = new Date("2026-06-01");

      const t1 = await db.tasks.add({
        name: "いタスク",
        statusCode: 0,
        dueDate: date1,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const t2 = await db.tasks.add({
        name: "あタスク",
        statusCode: 0,
        dueDate: date1,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const t3 = await db.tasks.add({
        name: "かタスク",
        statusCode: 0,
        dueDate: date2,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({ fiscalYear: 2026 });

      expect(results.length).toBe(3);
      // date1 で名前昇順: "あタスク" (t2) -> "いタスク" (t1)
      expect(results[0].id).toBe(t2);
      expect(results[1].id).toBe(t1);
      // date2: "かタスク" (t3)
      expect(results[2].id).toBe(t3);
    });

    it("3-3. sortMode に 'name' を指定した場合、第1キー: name 昇順（日本語自然順）、第2キー: dueDate 昇順で正しくソートされること", async () => {
      const dateEarly = new Date("2026-04-01");
      const dateLate = new Date("2026-08-01");

      const t1 = await db.tasks.add({
        name: "タスク10",
        statusCode: 0,
        dueDate: dateEarly,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const t2 = await db.tasks.add({
        name: "タスク2",
        statusCode: 0,
        dueDate: dateLate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const t3 = await db.tasks.add({
        name: "タスク2",
        statusCode: 0,
        dueDate: dateEarly,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        sortMode: "name",
      });

      expect(results.map((t) => t.id)).toEqual([t3, t2, t1]);
    });

    it("3-4. sortMode に 'dueDate' を指定した場合、期限日昇順 → タスク名昇順で正しくソートされること", async () => {
      const dateEarly = new Date("2026-04-01");
      const dateLate = new Date("2026-08-01");

      const t1 = await db.tasks.add({
        name: "タスク10",
        statusCode: 0,
        dueDate: dateEarly,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      const t2 = await db.tasks.add({
        name: "タスク2",
        statusCode: 0,
        dueDate: dateLate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const results = await query.getFilteredTasks({
        fiscalYear: 2026,
        sortMode: "dueDate",
      });

      expect(results.map((t) => t.id)).toEqual([t1, t2]);
    });
  });

  describe("4. QuickAccess タスク件数の集計機能（getQuickAccessTaskCounts）", () => {
    it("4-1. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、bookmark が true の件数が正しく集計され、完了タスクは除外されること", async () => {
      await db.tasks.bulkAdd([
        {
          name: "未着手・ブックマークあり",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: true,
          selected: false,
        },
        {
          name: "対応中・ブックマークあり",
          statusCode: 5,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: true,
          selected: false,
        },
        {
          name: "完了・ブックマークあり（除外対象）",
          statusCode: 9,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: true,
          selected: false,
        },
        {
          name: "未着手・ブックマークなし",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
      ]);

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.bookmark).toBe(2);
    });

    it("4-2. 対象年度に属するタスクのうち、未分類（labelId が 0 または undefined）の件数が正しく集計されること（全ステータス対象）", async () => {
      await db.tasks.bulkAdd([
        {
          name: "未分類タスク（labelId: 0）",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 0,
          bookmark: false,
          selected: false,
        },
        {
          name: "未分類タスク（完了・labelId: 0）",
          statusCode: 9,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 0,
          bookmark: false,
          selected: false,
        },
        {
          name: "分類済みタスク（labelId: 2）",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 2,
          bookmark: false,
          selected: false,
        },
      ]);

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.uncategorized).toBe(2);
    });

    it("4-3. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、期限切れ（isOverdue）の件数が正しく集計され、完了タスクは除外されること", async () => {
      await db.tasks.bulkAdd([
        {
          name: "期限切れ（未着手）",
          statusCode: 0,
          dueDate: overdueDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限切れ（対応中）",
          statusCode: 5,
          dueDate: overdueDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限切れ（完了：除外対象）",
          statusCode: 9,
          dueDate: overdueDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限内（未着手）",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
      ]);

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.overdue).toBe(2);
    });

    it("4-4. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、期限当日（isAsap）の件数が正しく集計され、完了タスクは除外されること", async () => {
      await db.tasks.bulkAdd([
        {
          name: "期限当日（未着手）",
          statusCode: 0,
          dueDate: asapDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限当日（対応中）",
          statusCode: 5,
          dueDate: asapDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限当日（完了：除外対象）",
          statusCode: 9,
          dueDate: asapDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "将来タスク（未着手）",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
      ]);

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.asap).toBe(2);
    });

    it("4-5. 対象年度に属する未完了タスク（対応中・開始待ち）のうち、期限間近（isWithinAnyDaysBefore 3日以内）の件数が正しく集計され、完了タスクは除外されること", async () => {
      await db.tasks.bulkAdd([
        {
          name: "期限間近（未着手）",
          statusCode: 0,
          dueDate: upcomingDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限間近（対応中）",
          statusCode: 5,
          dueDate: upcomingDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "期限間近（完了：除外対象）",
          statusCode: 9,
          dueDate: upcomingDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
        {
          name: "遠い将来タスク（10日後）",
          statusCode: 0,
          dueDate: futureDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: false,
        },
      ]);

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.upcoming).toBe(2);
    });

    it("4-6. 異なる年度のタスクが混在する場合、指定した年度のタスクのみが集計対象となること", async () => {
      await db.tasks.bulkAdd([
        {
          name: "2026年度タスク",
          statusCode: 0,
          dueDate: overdueDate,
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 0,
          bookmark: true,
          selected: false,
        },
        {
          name: "2025年度タスク（集計対象外）",
          statusCode: 0,
          dueDate: overdueDate,
          contacts: [],
          description: "",
          fiscalYear: 2025,
          labelId: 0,
          bookmark: true,
          selected: false,
        },
      ]);

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.bookmark).toBe(1);
      expect(counts.uncategorized).toBe(1);
      expect(counts.overdue).toBe(1);
    });

    it("4-7. タスク本体の期限は未来だが、紐づく未完了 Issue が期限切れの場合、overdue 件数に加算されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスク本体は余裕あり",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 0,
        title: "遅延中のサブ課題",
        value: "",
        dueDate: overdueDate,
      });

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.overdue).toBe(1);
    });

    it("4-8. タスク本体の期限は未来だが、紐づく未完了 Issue が期限当日の場合、asap 件数に加算されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスク本体は余裕あり",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 5,
        title: "本日対応のサブ課題",
        value: "",
        dueDate: asapDate,
      });

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.asap).toBe(1);
    });

    it("4-9. タスク本体の期限は未来だが、紐づく未完了 Issue が期限間近の場合、upcoming 件数に加算されること", async () => {
      const taskId = await db.tasks.add({
        name: "タスク本体は余裕あり",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 0,
        title: "明日対応のサブ課題",
        value: "",
        dueDate: upcomingDate,
      });

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.upcoming).toBe(1);
    });

    it("4-10. 完了タスク（statusCode: 9）に紐づく未完了 Issue が期限切れであっても、overdue 件数には加算されないこと", async () => {
      const taskId = await db.tasks.add({
        name: "完了タスク",
        statusCode: 9,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });
      await db.issues.add({
        taskId,
        statusCode: 0,
        title: "未完了だが親は完了",
        value: "",
        dueDate: overdueDate,
      });

      const counts = await query.getQuickAccessTaskCounts(2026);
      expect(counts.overdue).toBe(0);
    });
  });

  describe("5. calculateQuickAccessTaskCounts の直接単体テスト", () => {
    it("5-1. 未完了タスクの期限警告（overdue, asap, upcoming）が正確に集計され、完了タスク（statusCode: 9）は除外されること", () => {
      const dummyTasks = [
        {
          name: "期限切れタスク",
          statusCode: 0,
          dueDate: overdueDate,
          bookmark: false,
          labelId: 1,
        },
        {
          name: "当日タスク",
          statusCode: 5,
          dueDate: asapDate,
          bookmark: false,
          labelId: 1,
        },
        {
          name: "間近タスク",
          statusCode: 0,
          dueDate: upcomingDate,
          bookmark: false,
          labelId: 1,
        },
        {
          name: "完了済み期限切れタスク",
          statusCode: 9,
          dueDate: overdueDate,
          bookmark: false,
          labelId: 1,
        },
      ];

      const counts = calculateQuickAccessTaskCounts(
        dummyTasks as unknown as TaskRecord[],
      );
      expect(counts.overdue).toBe(1);
      expect(counts.asap).toBe(1);
      expect(counts.upcoming).toBe(1);
    });

    it("5-2. bookmark は未完了タスクのみ、未分類（labelId: undefined / 0）はステータスに関わらず正確に集計されること", () => {
      const dummyTasks = [
        {
          name: "ブックマーク付き未分類",
          statusCode: 0,
          dueDate: futureDate,
          bookmark: true,
          labelId: undefined,
        },
        {
          name: "完了済みブックマーク未分類",
          statusCode: 9,
          dueDate: futureDate,
          bookmark: true,
          labelId: 0,
        },
        {
          name: "分類済み非ブックマーク",
          statusCode: 0,
          dueDate: futureDate,
          bookmark: false,
          labelId: 10,
        },
      ];

      const counts = calculateQuickAccessTaskCounts(
        dummyTasks as unknown as TaskRecord[],
      );
      expect(counts.bookmark).toBe(1);
      expect(counts.uncategorized).toBe(2);
    });

    it("5-3. taskIssueDueStatusMap が渡された場合、未完了Issueの期限ステータスが overdue / asap / upcoming 件数に反映されること", () => {
      const dummyTasks = [
        {
          id: 1,
          name: "タスク1（本体未来だがIssueがoverdue）",
          statusCode: 0,
          dueDate: futureDate,
          bookmark: false,
          labelId: 1,
        },
        {
          id: 2,
          name: "タスク2（本体未来だがIssueがasap）",
          statusCode: 5,
          dueDate: futureDate,
          bookmark: false,
          labelId: 1,
        },
        {
          id: 3,
          name: "タスク3（本体未来だがIssueがupcoming）",
          statusCode: 0,
          dueDate: futureDate,
          bookmark: false,
          labelId: 1,
        },
        {
          id: 4,
          name: "タスク4（完了タスク・Issueがoverdue）",
          statusCode: 9,
          dueDate: futureDate,
          bookmark: false,
          labelId: 1,
        },
      ];
      const issueStatusMap = new Map([
        [1, "overdue" as const],
        [2, "asap" as const],
        [3, "upcoming" as const],
        [4, "overdue" as const],
      ]);

      const counts = calculateQuickAccessTaskCounts(
        dummyTasks as unknown as TaskRecord[],
        issueStatusMap,
      );
      expect(counts.overdue).toBe(1);
      expect(counts.asap).toBe(1);
      expect(counts.upcoming).toBe(1);
    });
  });

  describe("6. Issues 件数の集計機能（getTaskIssueCounts）", () => {
    it("6-1. 指定会計年度のタスクに紐づく Issue の完了件数（done）と総件数（total）をタスクIDごとの Map で取得できること", async () => {
      const task1Id = await db.tasks.add({
        name: "タスク1",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const task2Id = await db.tasks.add({
        name: "タスク2",
        statusCode: 5,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      // task1 に 2件のIssue（1件完了、1件未完了）
      await db.issues.add({
        taskId: task1Id,
        statusCode: 9,
        title: "完了Issue",
        value: "",
        dueDate: futureDate,
      });
      await db.issues.add({
        taskId: task1Id,
        statusCode: 0,
        title: "未完了Issue",
        value: "",
        dueDate: futureDate,
      });

      // task2 に 1件のIssue（完了）
      await db.issues.add({
        taskId: task2Id,
        statusCode: 9,
        title: "完了Issue2",
        value: "",
        dueDate: futureDate,
      });

      const countsMap = await query.getTaskIssueCounts(2026);

      expect(countsMap.get(task1Id)).toEqual({ done: 1, total: 2 });
      expect(countsMap.get(task2Id)).toEqual({ done: 1, total: 1 });
    });

    it("6-2. Issue が存在しないタスクは { done: 0, total: 0 } が返ること", async () => {
      const task3Id = await db.tasks.add({
        name: "タスク3",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      const countsMap = await query.getTaskIssueCounts(2026);
      expect(countsMap.get(task3Id)).toEqual({ done: 0, total: 0 });
    });

    it("6-3. 異なる会計年度のタスクに紐づく Issue は集計に含まれないこと", async () => {
      const otherYearTaskId = await db.tasks.add({
        name: "前年度タスク",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2025,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      await db.issues.add({
        taskId: otherYearTaskId,
        statusCode: 9,
        title: "前年度Issue",
        value: "",
        dueDate: futureDate,
      });

      const countsMap = await query.getTaskIssueCounts(2026);
      expect(countsMap.has(otherYearTaskId)).toBe(false);
    });

    it("6-4. 未完了Issueの期限ステータス（overdue > asap > upcoming）が集計され、dueIconInfo に最優先ステータス情報が格納されること", async () => {
      const task4Id = await db.tasks.add({
        name: "タスク4",
        statusCode: 0,
        dueDate: futureDate,
        contacts: [],
        description: "",
        fiscalYear: 2026,
        labelId: 1,
        bookmark: false,
        selected: false,
      });

      // 期限切れ（overdue）の未完了Issueを追加
      await db.issues.add({
        taskId: task4Id,
        statusCode: 0,
        title: "期限切れIssue",
        value: "",
        dueDate: overdueDate,
      });
      // 期限当日（asap）の未完了Issueを追加
      await db.issues.add({
        taskId: task4Id,
        statusCode: 5,
        title: "当日Issue",
        value: "",
        dueDate: asapDate,
      });

      const countsMap = await query.getTaskIssueCounts(2026);
      const task4Count = countsMap.get(task4Id);
      expect(task4Count).toBeDefined();
      expect(task4Count?.dueIconInfo).toEqual({
        icon: "fire-solid-full",
        status: "overdue",
      });
    });
  });
});
