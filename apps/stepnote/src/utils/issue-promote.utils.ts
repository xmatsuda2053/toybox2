import type { IssueRecord, TaskRecord } from "@/db/models/task.model";
import type { CreateTaskInput } from "@/types";
import {
  TASK_STATUS_ICON_MAP,
  TASK_STATUS_MAP,
  TASK_STATUS_TYPE_MAP,
} from "@/constants/task-status.constants";
import { extractIssueTitle } from "@/utils/task-filter.utils";
import { normalizeTagIds } from "@/utils/tag.utils";

/** Issue ステータス表示解決結果 */
export interface IssueStatusDisplay {
  iconName: string;
  typeName: string;
  label: string;
}

const PROMOTED_STATUS_ICON = "code-branch-solid-full";
const PROMOTED_STATUS_TYPE = "done";
const PROMOTED_STATUS_LABEL = "昇格";

/**
 * Issue 本文から2行目以降の概要テキストを抽出する純粋関数。
 * 先頭の連続空行のみを取り除き、以降の Markdown 構造を保持する。
 */
export function extractIssueDescription(value: string): string {
  if (!value || typeof value !== "string") {
    return "";
  }

  const lines = value.split(/\r?\n/);
  if (lines.length <= 1) {
    return "";
  }

  const bodyLines = lines.slice(1);
  let firstNonEmptyIdx = 0;
  while (
    firstNonEmptyIdx < bodyLines.length &&
    bodyLines[firstNonEmptyIdx].trim() === ""
  ) {
    firstNonEmptyIdx += 1;
  }

  if (firstNonEmptyIdx >= bodyLines.length) {
    return "";
  }

  return bodyLines.slice(firstNonEmptyIdx).join("\n").trimEnd();
}

/**
 * Issue 本文の末尾へ昇格先タスクへのジャンプ用タグ（#{taskId}{taskName}）を追記する純粋関数。
 */
export function appendTaskJumpTag(
  value: string,
  taskId: number,
  taskName: string,
): string {
  const jumpTag = `#{${taskId}}{${taskName}}`;
  const trimmedEnd = (value ?? "").trimEnd();
  if (!trimmedEnd) {
    return jumpTag;
  }
  return `${trimmedEnd}\n\n${jumpTag}`;
}

/**
 * Issue と親タスク情報から、昇格先の新規タスク作成用入力データを構築する純粋関数。
 */
export function buildPromotedTaskInput(
  issue: IssueRecord,
  parentTask: TaskRecord,
): CreateTaskInput {
  const name = issue.title?.trim() || extractIssueTitle(issue.value);
  return {
    name,
    description: extractIssueDescription(issue.value),
    dueDate: issue.dueDate ?? parentTask.dueDate,
    fiscalYear: parentTask.fiscalYear,
    labelId: parentTask.labelId,
    tagIds: normalizeTagIds(parentTask.tagIds),
    statusCode: 0,
    selected: false,
    ...(issue.id !== undefined
      ? { promotedFromIssue: { id: issue.id, title: name } }
      : {}),
  };
}

/**
 * Issue が昇格済みステータス（完了扱い＋promotedTaskId あり）か判定する純粋関数。
 */
export function isPromotedIssue(
  issue: Pick<IssueRecord, "statusCode" | "promotedTaskId">,
): boolean {
  return (
    issue.statusCode === 9 &&
    typeof issue.promotedTaskId === "number" &&
    !Number.isNaN(issue.promotedTaskId)
  );
}

/**
 * Issue の表示用ステータスアイコン名・タイプ・日本語ラベルを解決する純粋関数。
 */
export function resolveIssueStatusDisplay(
  issue: Pick<IssueRecord, "statusCode" | "promotedTaskId">,
): IssueStatusDisplay {
  if (isPromotedIssue(issue)) {
    return {
      iconName: PROMOTED_STATUS_ICON,
      typeName: PROMOTED_STATUS_TYPE,
      label: PROMOTED_STATUS_LABEL,
    };
  }

  return {
    iconName: TASK_STATUS_ICON_MAP[issue.statusCode] ?? TASK_STATUS_ICON_MAP[0],
    typeName: TASK_STATUS_TYPE_MAP[issue.statusCode] ?? TASK_STATUS_TYPE_MAP[0],
    label:
      TASK_STATUS_MAP[issue.statusCode]?.labelJa ?? TASK_STATUS_MAP[0].labelJa,
  };
}
