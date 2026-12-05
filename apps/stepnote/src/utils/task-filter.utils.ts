import { isOverdue, isAsap, isWithinAnyDaysBefore } from "@shared/utils";
import type { IssueRecord, TaskRecord } from "@/db/models/task.model";
import type { Contact } from "@/types/domain/task-detail.type";
import type { QuickAccessRecord } from "@/db/models/navigation.model";
import { parseSearchTerms, type ParsedSearchTerm } from "./global-search.utils";
import {
  getCompositeTaskDueStatus,
  type TaskDueStatus,
} from "./task-due.utils";

/**
 * 期限属性フィルターの合致判定を行う。
 *
 * @param {Date} dueDate 判定対象タスクの期限日
 * @param {Partial<QuickAccessRecord>} qa クイックアクセス設定
 * @return {boolean} フィルター条件に合致する場合は true
 */
export function matchesDueDateFilter(
  dueDate: Date,
  qa: Partial<QuickAccessRecord>,
): boolean {
  if (qa.isOverdueSelected && !isOverdue(dueDate)) return false;
  if (qa.isAsapSelected && !isAsap(dueDate)) return false;
  if (qa.isUpcomingSelected && !isWithinAnyDaysBefore(dueDate, 3)) return false;
  return true;
}

/**
 * 総合期限ステータスに基づき、期限フィルター条件に合致するか判定する。
 *
 * @param {TaskDueStatus | null} dueStatus 判定対象の総合期限ステータス
 * @param {Partial<QuickAccessRecord>} qa クイックアクセス設定
 * @return {boolean} フィルター条件に合致する場合は true
 */
export function matchesCompositeDueStatusFilter(
  dueStatus: TaskDueStatus | null,
  qa: Partial<QuickAccessRecord>,
): boolean {
  if (qa.isOverdueSelected && dueStatus !== "overdue") return false;
  if (qa.isAsapSelected && dueStatus !== "asap") return false;
  if (qa.isUpcomingSelected && dueStatus !== "upcoming") return false;
  return true;
}

/**
 * ステータス表示/非表示フィルターの合致判定を行う。
 *
 * @param {number} statusCode 判定対象タスクのステータスコード
 * @param {Partial<QuickAccessRecord>} qa クイックアクセス設定
 * @return {boolean} フィルター条件に合致する場合は true
 */
export function matchesStatusFilter(
  statusCode: number,
  qa: Partial<QuickAccessRecord>,
): boolean {
  if (qa.isDoneSelected === false && statusCode === 9) return false;
  if (qa.isProgressSelected === false && statusCode === 5) return false;
  if (qa.isPendingSelected === false && statusCode === 0) return false;
  return true;
}

/**
 * QuickAccess フィルター条件をタスク一覧に適用し、該当タスクのみを抽出する。
 *
 * @param {TaskRecord[]} tasks フィルター対象のタスク配列
 * @param {Partial<QuickAccessRecord>} qa クイックアクセス設定
 * @param {Map<number, TaskDueStatus | null>} [taskIssueDueStatusMap] タスクIDごとの未完了Issue最優先期限ステータスMap
 * @return {TaskRecord[]} フィルター適用後のタスク配列
 */
export function applyQuickAccessFilter(
  tasks: TaskRecord[],
  qa: Partial<QuickAccessRecord>,
  taskIssueDueStatusMap?: Map<number, TaskDueStatus | null>,
): TaskRecord[] {
  return tasks.filter((task) => {
    if (qa.isBookmarkSelected && !task.bookmark) return false;
    if (qa.isUncategorizedSelected && task.labelId && task.labelId !== 0) {
      return false;
    }
    if (!matchesStatusFilter(task.statusCode, qa)) return false;

    if (!qa.isOverdueSelected && !qa.isAsapSelected && !qa.isUpcomingSelected) {
      return true;
    }

    if (taskIssueDueStatusMap) {
      const issueStatus =
        task.id !== undefined
          ? (taskIssueDueStatusMap.get(task.id) ?? null)
          : null;
      const compositeStatus = getCompositeTaskDueStatus(task, issueStatus);
      return matchesCompositeDueStatusFilter(compositeStatus, qa);
    }

    const dueDate =
      task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
    return matchesDueDateFilter(dueDate, qa);
  });
}

/**
 * 期限日（Date インスタンスまたは ISO 文字列）をエポックミリ秒に変換する。
 *
 * @param {Date | string} dueDate 期限日
 * @return {number} エポックミリ秒
 */
export function toDueDateTimestamp(dueDate: Date | string): number {
  return dueDate instanceof Date
    ? dueDate.getTime()
    : new Date(dueDate).getTime();
}

/**
 * 2つの期限日を比較し、昇順ソート用の差分値を返す。
 * 未設定（undefined または null）の場合は末尾として扱う。
 *
 * @param {Date | string | undefined | null} a 期限日A
 * @param {Date | string | undefined | null} b 期限日B
 * @return {number} 差分ミリ秒（a < b の場合は負数、a > b の場合は正数、同一は 0）
 */
export function compareDueDates(
  a?: Date | string | null,
  b?: Date | string | null,
): number {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return toDueDateTimestamp(a) - toDueDateTimestamp(b);
}

/**
 * タスクリストのソートモード
 * - "dueDate": 期限日昇順（同一期限時はタスク名昇順）
 * - "name": タスク名昇順（日本語自然順・同一名時は期限日昇順）
 */
export type TaskSortMode = "dueDate" | "name";

/**
 * タスクリストのデフォルトソートモード
 */
export const DEFAULT_TASK_SORT_MODE: TaskSortMode = "dueDate";

/**
 * 外部入力・ストレージ保存値から安全な TaskSortMode へ正規化する。
 * 未指定または不正値の場合はデフォルト値（"dueDate"）を返す。
 *
 * @param {unknown} value 判定対象の値
 * @return {TaskSortMode} 正規化済みソートモード
 */
export function normalizeTaskSortMode(value: unknown): TaskSortMode {
  return value === "name" ? "name" : DEFAULT_TASK_SORT_MODE;
}

/**
 * タスク一覧を期限日昇順、タスク名五十音順でソートする。
 * 元の配列を変更せず、新しいソート済み配列を返す。
 *
 * @param {readonly TaskRecord[]} tasks ソート対象のタスク配列
 * @return {TaskRecord[]} ソート後のタスク配列
 */
export function sortTasksByDueDateAndName(
  tasks: readonly TaskRecord[],
): TaskRecord[] {
  return [...tasks].sort((a, b) => {
    const timeDiff = compareDueDates(a.dueDate, b.dueDate);
    return timeDiff !== 0 ? timeDiff : a.name.localeCompare(b.name, "ja");
  });
}

/**
 * タスク一覧をタスク名昇順（日本語自然順）、同名時は期限日昇順でソートする。
 * 元の配列を変更せず、新しいソート済み配列を返す。
 *
 * @param {readonly TaskRecord[]} tasks ソート対象のタスク配列
 * @return {TaskRecord[]} ソート後のタスク配列
 */
export function sortTasksByNameAndDueDate(
  tasks: readonly TaskRecord[],
): TaskRecord[] {
  return [...tasks].sort((a, b) => {
    const nameDiff = a.name.localeCompare(b.name, "ja", { numeric: true });
    return nameDiff !== 0 ? nameDiff : compareDueDates(a.dueDate, b.dueDate);
  });
}

/**
 * 指定されたソートモードに従ってタスク一覧をソートする。
 * 元の配列を変更せず、新しいソート済み配列を返す。
 *
 * @param {readonly TaskRecord[]} tasks ソート対象のタスク配列
 * @param {TaskSortMode} [sortMode=DEFAULT_TASK_SORT_MODE] ソートモード
 * @return {TaskRecord[]} ソート後のタスク配列
 */
export function sortTasks(
  tasks: readonly TaskRecord[],
  sortMode: TaskSortMode = DEFAULT_TASK_SORT_MODE,
): TaskRecord[] {
  return sortMode === "name"
    ? sortTasksByNameAndDueDate(tasks)
    : sortTasksByDueDateAndName(tasks);
}

/**
 * Issue（課題）一覧を期限日昇順、タイトル五十音順でソートする。
 * 元の配列を変更せず、新しいソート済み配列を返す。
 *
 * @param {readonly IssueRecord[]} issues ソート対象のIssue配列
 * @return {IssueRecord[]} ソート後のIssue配列
 */
export function sortIssuesByDueDateAndTitle(
  issues: readonly IssueRecord[],
): IssueRecord[] {
  return [...issues].sort((a, b) => {
    const timeDiff = compareDueDates(a.dueDate, b.dueDate);
    if (timeDiff !== 0) return timeDiff;
    const titleDiff = a.title.localeCompare(b.title, "ja");
    if (titleDiff !== 0) return titleDiff;
    return (a.id ?? 0) - (b.id ?? 0);
  });
}

/**
 * Issue（課題）一覧を検索キーワード（タイトルまたは本文）で絞り込む。
 * キーワードが空または空白のみの場合は全Issueをそのまま返す。
 * 元の配列を変更せず、新しい配列を返す。
 *
 * @param {readonly IssueRecord[]} issues 絞り込み対象のIssue配列
 * @param {string} keyword 検索キーワード
 * @return {IssueRecord[]} 絞り込み後のIssue配列
 */
export function filterIssuesByKeyword(
  issues: readonly IssueRecord[],
  keyword: string,
): IssueRecord[] {
  const trimmed = keyword.trim().toLowerCase();
  if (!trimmed) {
    return [...issues];
  }
  return issues.filter((issue) => {
    const titleMatch = issue.title.toLowerCase().includes(trimmed);
    const valueMatch = (issue.value ?? "").toLowerCase().includes(trimmed);
    return titleMatch || valueMatch;
  });
}

/**
 * Issue（課題）本文の1行目からタイトル文字列を抽出する。
 * 先頭の Markdown 見出し記号（# 等）は除外され、空文字または無効値の場合はデフォルト文字列を返す。
 *
 * @export
 * @param {string} value Issue本文（Markdown文字列）
 * @return {string} 抽出されたタイトル
 */
export function extractIssueTitle(value: string): string {
  if (!value || typeof value !== "string") {
    return "(無題のIssue)";
  }

  const firstLine = value.split(/\r?\n/)[0]?.trim() ?? "";
  const titleWithoutHeading = firstLine.replace(/^#+\s*/, "").trim();

  if (!titleWithoutHeading) {
    return "(無題のIssue)";
  }

  return titleWithoutHeading;
}

/**
 * 改行区切りの複数行テキストから、有効なIssueタイトル配列を抽出する。
 * 空行や空白文字のみの行を除外し、各行の前後の空白をトリムする。
 *
 * @export
 * @param {string} text 入力テキスト
 * @return {string[]} トリム済みタイトル配列
 */
export function parseBulkIssuesInput(text: string): string[] {
  if (!text || typeof text !== "string") {
    return [];
  }

  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Issue（課題）一覧をID昇順でソートする純粋関数。
 * 元の配列を変更せず、新しいソート済み配列を返す。
 *
 * @export
 * @param {readonly IssueRecord[]} issues ソート対象のIssue配列
 * @return {IssueRecord[]} ソート後のIssue配列
 */
export function sortIssuesById(issues: readonly IssueRecord[]): IssueRecord[] {
  return [...issues].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
}

/**
 * Issue配列を未完了（statusCode !== 9）と完了（statusCode === 9）に分離し、
 * それぞれの中でID昇順（作成順）にソートして返却する。
 *
 * @export
 * @param {readonly IssueRecord[]} issues ソート対象のIssue配列
 * @return {{ openIssues: IssueRecord[]; completedIssues: IssueRecord[] }} 分離・ソート済みオブジェクト
 */
export function groupAndSortIssues(issues: readonly IssueRecord[]): {
  openIssues: IssueRecord[];
  completedIssues: IssueRecord[];
} {
  const openIssues: IssueRecord[] = [];
  const completedIssues: IssueRecord[] = [];

  for (const issue of issues) {
    if (issue.statusCode === 9) {
      completedIssues.push(issue);
    } else {
      openIssues.push(issue);
    }
  }

  return {
    openIssues: sortIssuesById(openIssues),
    completedIssues: sortIssuesById(completedIssues),
  };
}

/**
 * 単一の関係者情報が検索キーワード（小文字化済み）に部分一致するか判定する。
 */
function matchesContactKeyword(
  contact: Contact | undefined,
  normalizedTerm: string,
): boolean {
  if (!contact) return false;
  return (
    (contact.div ?? "").toLowerCase().includes(normalizedTerm) ||
    (contact.name ?? "").toLowerCase().includes(normalizedTerm) ||
    (contact.tel ?? "").toLowerCase().includes(normalizedTerm)
  );
}

/**
 * タグ名一覧のいずれかに検索文字列（小文字化済み）が部分一致するか判定する。
 */
export function matchesTagNames(
  tagNames: readonly string[],
  normalizedTerm: string,
): boolean {
  return tagNames.some((name) => name.toLowerCase().includes(normalizedTerm));
}

/**
 * 単一の ParsedSearchTerm がタスク本体またはタグ名に一致するか判定する。
 */
function matchesSingleTaskTerm(
  task: TaskRecord,
  term: ParsedSearchTerm,
  tagNames: readonly string[],
): boolean {
  if (term.isNegated) {
    return !matchesTagNames(tagNames, term.value);
  }
  if (matchesTagNames(tagNames, term.value)) {
    return true;
  }
  if (term.isTagOnly) {
    return false;
  }
  if (
    task.name.toLowerCase().includes(term.value) ||
    (task.description ?? "").toLowerCase().includes(term.value)
  ) {
    return true;
  }
  return (
    Array.isArray(task.contacts) &&
    task.contacts.some((contact) => matchesContactKeyword(contact, term.value))
  );
}

/**
 * タスク本体（タスク名・詳細説明・関係者・タグ名）が検索キーワードに部分一致するか判定する。
 * '#タグ名' トークンはタグ名のみを対象とし、複数トークンは AND 条件で判定する。
 * キーワードが空文字または空白のみの場合は true を返す。
 *
 * @export
 * @param {TaskRecord} task 判定対象タスク
 * @param {string} keyword 検索キーワード
 * @param {readonly string[]} [tagNames=[]] タスクに付与されたタグ名配列
 * @return {boolean} 一致する場合は true
 */
export function matchesTaskKeyword(
  task: TaskRecord,
  keyword: string,
  tagNames: readonly string[] = [],
): boolean {
  const terms = parseSearchTerms(keyword);
  if (terms.length === 0) {
    return true;
  }

  return terms.every((term) => matchesSingleTaskTerm(task, term, tagNames));
}
