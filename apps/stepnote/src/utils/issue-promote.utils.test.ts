import { describe, it, expect } from "vitest";
import type { IssueRecord, TaskRecord } from "@/db/models/task.model";
import {
  extractIssueDescription,
  appendTaskJumpTag,
  buildPromotedTaskInput,
  isPromotedIssue,
  resolveIssueStatusDisplay,
} from "./issue-promote.utils";

/**
 * 【issue-promote.utils 仕様 (Issue タスク昇格純粋関数群)】
 *
 * 1. Issue 概要（2行目以降）の抽出 (extractIssueDescription)
 *    - 1-1. 1行目タイトルと空行の後に本文がある場合、2行目以降の先頭空行を除いた本文を返すこと
 *    - 1-2. 複数行の Markdown 本文・見出し・リスト構造を維持して返すこと
 *    - 1-3. 1行目のみ、空行のみ、または空文字の場合に空文字を返すこと
 *
 * 2. ジャンプタグ追記 (appendTaskJumpTag)
 *    - 2-1. 既存本文の末尾に #{taskId}{taskName} 形式のジャンプタグを空行区切りで追記すること
 *    - 2-2. 1行目のみの本文や末尾改行を含む本文でも整形して末尾に追記すること
 *
 * 3. 昇格先タスク生成入力の構築 (buildPromotedTaskInput)
 *    - 3-1. Issue タイトル・2行目以降の概要・期限日、親タスクのラベル・タグ・年度を引き継いだ入力データを生成すること
 *    - 3-2. Issue の期限日が未設定の場合、親タスクの期限日を引き継ぐこと
 *    - 3-3. Issue タイトルが空の場合は本文1行目からタイトルを抽出し、選択状態 selected は false・初期ステータスは 0 に設定すること
 *
 * 4. 昇格ステータス判定および表示解決 (isPromotedIssue / resolveIssueStatusDisplay)
 *    - 4-1. statusCode が 9 かつ promotedTaskId が数値の場合、昇格済みと判定し code-branch-solid-full アイコンを返すこと
 *    - 4-2. 通常の完了（promotedTaskId なし）や未完了 Issue の場合は通常ステータスアイコン・ラベルを返すこと
 */
describe("issue-promote.utils", () => {
  const baseParentTask: TaskRecord = {
    id: 10,
    name: "親タスク",
    statusCode: 5,
    dueDate: new Date("2026-06-30T00:00:00.000Z"),
    contacts: [{ div: "開発", name: "田中", tel: "000" }],
    description: "親タスクの概要",
    fiscalYear: 2026,
    labelId: 3,
    bookmark: true,
    selected: true,
    tagIds: [1, 2, 1],
  };

  describe("1. Issue 概要（2行目以降）の抽出", () => {
    it("1-1. 1行目タイトルと空行の後に本文がある場合、先頭空行を除いた2行目以降を返すこと", () => {
      const value = "### 機能設計\n\n仕様書を作成する";
      expect(extractIssueDescription(value)).toBe("仕様書を作成する");
    });

    it("1-2. 複数行の Markdown 本文・見出し・リスト構造を維持して返すこと", () => {
      const value =
        "### API 実装\n\n\n## 背景\n- エンドポイント追加\n- バリデーション実装";
      expect(extractIssueDescription(value)).toBe(
        "## 背景\n- エンドポイント追加\n- バリデーション実装",
      );
    });

    it("1-3. 1行目のみ、空行のみ、または空文字の場合に空文字を返すこと", () => {
      expect(extractIssueDescription("### タイトルのみ")).toBe("");
      expect(extractIssueDescription("### タイトルのみ\n\n   \n")).toBe("");
      expect(extractIssueDescription("")).toBe("");
    });
  });

  describe("2. ジャンプタグ追記", () => {
    it("2-1. 既存本文の末尾に #{taskId}{taskName} 形式のジャンプタグを追記すること", () => {
      const value = "### 設計レビュー\n\nレビュー指摘を反映する";
      expect(appendTaskJumpTag(value, 42, "設計レビュー")).toBe(
        "### 設計レビュー\n\nレビュー指摘を反映する\n\n#{42}{設計レビュー}",
      );
    });

    it("2-2. 1行目のみの本文や末尾改行を含む本文でも整形して末尾に追記すること", () => {
      expect(appendTaskJumpTag("### 調査タスク\n\n", 99, "調査タスク")).toBe(
        "### 調査タスク\n\n#{99}{調査タスク}",
      );
      expect(appendTaskJumpTag("### 調査タスク", 99, "調査タスク")).toBe(
        "### 調査タスク\n\n#{99}{調査タスク}",
      );
    });
  });

  describe("3. 昇格先タスク生成入力の構築", () => {
    it("3-1. Issue のタイトル・2行目以降・期限日と親タスクのラベル・タグ・年度を引き継いだ入力データを生成すること", () => {
      const issueDueDate = new Date("2026-05-15T00:00:00.000Z");
      const issue: IssueRecord = {
        id: 5,
        taskId: 10,
        statusCode: 5,
        title: "外部API連携",
        value: "### 外部API連携\n\n認証フローを構築する",
        dueDate: issueDueDate,
      };

      const result = buildPromotedTaskInput(issue, baseParentTask);

      expect(result).toEqual({
        name: "外部API連携",
        description: "認証フローを構築する",
        dueDate: issueDueDate,
        fiscalYear: 2026,
        labelId: 3,
        tagIds: [1, 2],
        statusCode: 0,
        selected: false,
        promotedFromIssue: { id: 5, title: "外部API連携" },
      });
    });

    it("3-2. Issue の期限日が未設定の場合、親タスクの期限日を引き継ぐこと", () => {
      const issue: IssueRecord = {
        id: 6,
        taskId: 10,
        statusCode: 0,
        title: "期限なしIssue",
        value: "### 期限なしIssue\n\n詳細テキスト",
        dueDate: undefined,
      };

      const result = buildPromotedTaskInput(issue, baseParentTask);

      expect(result.dueDate).toEqual(baseParentTask.dueDate);
    });

    it("3-3. Issue タイトルが空の場合は本文1行目からタイトルを抽出し、selected は false・statusCode は 0 に設定すること", () => {
      const issue: IssueRecord = {
        id: 7,
        taskId: 10,
        statusCode: 0,
        title: "",
        value: "### タイトルフォールバック\n\n本文",
      };

      const result = buildPromotedTaskInput(issue, baseParentTask);

      expect(result.name).toBe("タイトルフォールバック");
      expect(result.statusCode).toBe(0);
      expect(result.selected).toBe(false);
    });
  });

  describe("4. 昇格ステータス判定および表示解決", () => {
    it("4-1. statusCode が 9 かつ promotedTaskId が数値の場合、昇格済みと判定し code-branch-solid-full アイコンを返すこと", () => {
      const promotedIssue: IssueRecord = {
        id: 8,
        taskId: 10,
        statusCode: 9,
        title: "昇格済みIssue",
        value: "### 昇格済みIssue",
        promotedTaskId: 77,
      };

      expect(isPromotedIssue(promotedIssue)).toBe(true);
      expect(resolveIssueStatusDisplay(promotedIssue)).toEqual({
        iconName: "code-branch-solid-full",
        typeName: "done",
        label: "昇格",
      });
    });

    it("4-2. 通常の完了（promotedTaskId なし）や未完了 Issue の場合は通常ステータスアイコン・ラベルを返すこと", () => {
      const doneIssue: IssueRecord = {
        id: 9,
        taskId: 10,
        statusCode: 9,
        title: "完了Issue",
        value: "### 完了Issue",
      };
      const openIssue: IssueRecord = {
        id: 10,
        taskId: 10,
        statusCode: 0,
        title: "未完了Issue",
        value: "### 未完了Issue",
      };

      expect(isPromotedIssue(doneIssue)).toBe(false);
      expect(resolveIssueStatusDisplay(doneIssue)).toEqual({
        iconName: "circle-check-solid-full",
        typeName: "done",
        label: "完了",
      });

      expect(isPromotedIssue(openIssue)).toBe(false);
      expect(resolveIssueStatusDisplay(openIssue)).toEqual({
        iconName: "circle-stop-solid-full",
        typeName: "pending",
        label: "開始待ち",
      });
    });
  });
});
