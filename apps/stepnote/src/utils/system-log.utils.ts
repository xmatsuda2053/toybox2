import type { TaskStatusCode } from "@/types/domain/task-status.type";
import { format } from "@shared/utils";

/**
 * Date オブジェクトを "YYYY-MM-DD" 形式の文字列に変換する。
 * 未指定または null、無効な日付の場合は "未設定" を返す。
 *
 * @export
 * @param {Date | null | undefined} date
 * @return {string} "YYYY-MM-DD" または "未設定"
 */
export function formatDateString(date?: Date | null): string {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return "未設定";
  }
  return format(date, "yyyy-MM-dd");
}

/**
 * TaskStatusCode に応じた日本語ラベル（開始待ち, 対応中, 完了）を返却する。
 *
 * @export
 * @param {TaskStatusCode} [code=0]
 * @return {string}
 */
export function getStatusLabel(code?: TaskStatusCode): string {
  switch (code) {
    case 5:
      return "対応中";
    case 9:
      return "完了";
    case 0:
    default:
      return "開始待ち";
  }
}

/**
 * タスク新規追加時のシステムログ文字列を生成する。
 *
 * @export
 * @param {{
 *   name: string;
 *   dueDate: Date;
 *   labelName: string;
 *   fiscalYear: number;
 *   statusCode?: TaskStatusCode;
  templateName?: string;
 * }} params
 * @return {string} Markdown文字列
 */
export function formatTaskCreatedLog(params: {
  name: string;
  dueDate: Date;
  labelName: string;
  fiscalYear: number;
  statusCode?: TaskStatusCode;
  templateName?: string;
  promotedFromIssue?: {
    id: number;
    title: string;
  };
}): string {
  const dueDateStr = formatDateString(params.dueDate);
  const statusLabel = getStatusLabel(params.statusCode);
  const heading = params.promotedFromIssue
    ? `### sys: タスク作成（Issueから昇格）: "${params.name}"`
    : `### sys: タスク作成: "${params.name}"`;
  const promotedLine = params.promotedFromIssue
    ? `\n- **昇格元Issue**: #[${params.promotedFromIssue.id}]{${params.promotedFromIssue.title?.trim() || `Issue #${params.promotedFromIssue.id}`}}`
    : "";

  return (
    `${heading}\n\n` +
    `- **タスク名**: ${params.name}\n` +
    `- **期日**: ${dueDateStr}\n` +
    `- **ラベル**: ${params.labelName}\n` +
    `- **年度**: ${params.fiscalYear}年度\n` +
    `- **初期ステータス**: ${statusLabel}` +
    (params.templateName
      ? `\n- **テンプレート**: ${params.templateName}`
      : "") +
    promotedLine
  );
}

/**
 * タスクステータス変更時のシステムログ文字列を生成する。
 *
 * @export
 * @param {TaskStatusCode} before 変更前コード
 * @param {TaskStatusCode} after 変更後コード
 * @return {string} Markdown文字列
 */
export function formatTaskStatusChangedLog(
  before: TaskStatusCode,
  after: TaskStatusCode,
): string {
  const beforeLabel = getStatusLabel(before);
  const afterLabel = getStatusLabel(after);

  return (
    `### sys: タスクステータス変更: ${beforeLabel} → ${afterLabel}\n\n` +
    `- **項目**: タスクステータス\n` +
    `- **変更前**: ${beforeLabel} (${before})\n` +
    `- **変更後**: ${afterLabel} (${after})`
  );
}

/**
 * タスク期日変更時のシステムログ文字列を生成する。
 *
 * @export
 * @param {Date} before 変更前期日
 * @param {Date} after 変更後期日
 * @return {string} Markdown文字列
 */
export function formatTaskDueDateChangedLog(before: Date, after: Date): string {
  const beforeStr = formatDateString(before);
  const afterStr = formatDateString(after);

  return (
    `### sys: タスク期日変更: ${beforeStr} → ${afterStr}\n\n` +
    `- **項目**: タスク期日\n` +
    `- **変更前**: ${beforeStr}\n` +
    `- **変更後**: ${afterStr}`
  );
}

/**
 * タスクラベル変更時のシステムログ文字列を生成する。
 *
 * @export
 * @param {string} beforeLabel 変更前ラベル名
 * @param {string} afterLabel 変更後ラベル名
 * @param {number} [beforeId] 変更前ラベルID
 * @param {number} [afterId] 変更後ラベルID
 * @return {string} Markdown文字列
 */
export function formatTaskLabelChangedLog(
  beforeLabel: string,
  afterLabel: string,
  beforeId?: number,
  afterId?: number,
): string {
  const beforeIdSuffix = beforeId !== undefined ? ` (ID: ${beforeId})` : "";
  const afterIdSuffix = afterId !== undefined ? ` (ID: ${afterId})` : "";

  return (
    `### sys: タスクラベル変更: ${beforeLabel} → ${afterLabel}\n\n` +
    `- **項目**: ラベル\n` +
    `- **変更前**: ${beforeLabel}${beforeIdSuffix}\n` +
    `- **変更後**: ${afterLabel}${afterIdSuffix}`
  );
}

/**
 * タスク年度変更時のシステムログ文字列を生成する。
 *
 * @export
 * @param {number} beforeYear 変更前年度
 * @param {number} afterYear 変更後年度
 * @return {string} Markdown文字列
 */
export function formatTaskFiscalYearChangedLog(
  beforeYear: number,
  afterYear: number,
): string {
  return (
    `### sys: タスク年度変更: ${beforeYear}年度 → ${afterYear}年度\n\n` +
    `- **項目**: 年度\n` +
    `- **変更前**: ${beforeYear}年度\n` +
    `- **変更後**: ${afterYear}年度`
  );
}

/**
 * Issue新規追加時のシステムログ文字列を生成する。
 *
 * @export
 * @param {number} issueId 採番されたIssueID
 * @param {Date} [dueDate] 期日（未指定可）
 * @param {TaskStatusCode} [statusCode=0] 初期ステータスコード
 * @param {string} [title] Issueタイトル
 * @return {string} Markdown文字列
 */
export function formatIssueCreatedLog(
  issueId: number,
  dueDate?: Date,
  statusCode: TaskStatusCode = 0,
  title?: string,
): string {
  const dueDateStr = formatDateString(dueDate);
  const statusLabel = getStatusLabel(statusCode);
  const trimmedTitle = title?.trim();
  const tagLabel = trimmedTitle || `Issue #${issueId}`;
  const titleSuffix = trimmedTitle ? `: "${trimmedTitle}"` : "";

  return (
    `### sys: Issue #${issueId} 作成${titleSuffix}\n\n` +
    `- **対象**: #[${issueId}]{${tagLabel}}\n` +
    `- **期日**: ${dueDateStr}\n` +
    `- **初期ステータス**: ${statusLabel} (${statusCode})`
  );
}

/**
 * Issueステータス変更時のシステムログ文字列を生成する。
 *
 * @export
 * @param {number} issueId 対象IssueID
 * @param {string} title 対象Issueのタイトル
 * @param {TaskStatusCode} _before 変更前コード（非表示）
 * @param {TaskStatusCode} after 変更後コード
 * @return {string} Markdown文字列
 */
export function formatIssueStatusChangedLog(
  issueId: number,
  title: string,
  _before: TaskStatusCode,
  after: TaskStatusCode,
): string {
  const statusLabel = getStatusLabel(after);
  const titlePart = title?.trim() ? ` "${title.trim()}"` : "";

  return (
    `### sys: Issue #${issueId}${titlePart}: ${statusLabel}\n\n` +
    `- **対象**: #[${issueId}]{${title}}`
  );
}

/**
 * Issueタスク昇格時のシステムログ文字列を生成する。
 */
export function formatIssuePromotedLog(
  issueId: number,
  title: string,
  promotedTaskId: number,
  promotedTaskName: string,
): string {
  const titlePart = title?.trim() ? ` "${title.trim()}"` : "";
  const targetLabel = title?.trim() || `Issue #${issueId}`;
  const taskLabel = promotedTaskName?.trim() || `タスク #${promotedTaskId}`;

  return (
    `### sys: Issue #${issueId}${titlePart}: タスクへ昇格\n\n` +
    `- **対象**: #[${issueId}]{${targetLabel}}\n` +
    `- **昇格先タスク**: #{${promotedTaskId}}{${taskLabel}}`
  );
}

/**
 * Issue削除時のシステムログ文字列を生成する。
 *
 * @export
 * @param {{
 *   id: number;
 *   title: string;
 *   statusCode: TaskStatusCode;
 *   dueDate?: Date;
 * }} issue 削除対象Issue
 * @return {string} Markdown文字列
 */
export function formatIssueDeletedLog(issue: {
  id?: number;
  title: string;
  statusCode: TaskStatusCode;
  dueDate?: Date;
}): string {
  const statusLabel = getStatusLabel(issue.statusCode);
  const dueDateStr = formatDateString(issue.dueDate);
  const idDisplay = issue.id !== undefined ? ` #${issue.id}` : "";

  return (
    `### sys: Issue${idDisplay} 削除: "${issue.title}"\n\n` +
    `- **対象**: Issue${idDisplay}\n` +
    `- **タイトル**: ${issue.title}\n` +
    `- **削除時ステータス**: ${statusLabel} (${issue.statusCode})\n` +
    `- **削除時期日**: ${dueDateStr}`
  );
}

/**
 * Note新規追加時のシステムログ文字列を生成する。
 *
 * @export
 * @param {number} noteId 採番されたNoteID
 * @return {string} Markdown文字列
 */
export function formatNoteCreatedLog(noteId: number, title?: string): string {
  const trimmedTitle = title?.trim();
  const tagLabel = trimmedTitle || `Note #${noteId}`;
  const titleSuffix = trimmedTitle ? `: "${trimmedTitle}"` : "";
  return (
    `### sys: Note #${noteId} 作成${titleSuffix}\n\n` +
    `- **対象**: #(${noteId}){${tagLabel}}`
  );
}

/**
 * Note削除時のシステムログ文字列を生成する。
 *
 * @export
 * @param {number} noteId 削除対象NoteID
 * @param {string} [title] 削除前Noteのタイトル
 * @return {string} Markdown文字列
 */
export function formatNoteDeletedLog(noteId: number, title?: string): string {
  const titleDisplay = title?.trim() || "(無題のノート)";
  const headerSuffix = title?.trim() ? `: "${title.trim()}"` : "";

  return (
    `### sys: Note #${noteId} 削除${headerSuffix}\n\n` +
    `- **対象**: Note #${noteId}\n` +
    `- **削除時タイトル**: ${titleDisplay}`
  );
}

/**
 * 渡された文字列がシステムログ（"### sys:" で始まるフォーマット）であるかを判定する純粋関数
 *
 * @export
 * @param {string} value ログ文字列
 * @return {boolean} システムログの場合 true
 */
export function isSystemLog(value: string): boolean {
  return /^###\s+sys:/i.test(value.trimStart());
}
