import {
  format,
  formatJapaneseEraDate,
  getJapaneseWeekday,
} from "@shared/utils";
import {
  DATE_COMPACT_FORMAT,
  DATE_OUTPUT_FORMAT,
  DATETIME_COMPACT_FORMAT,
  DATETIME_OUTPUT_FORMAT,
  DEFAULT_BULLET_PREFIX,
  PARAMETER_PLACEHOLDER_REGEX,
} from "../constants/template.constants";
import type {
  DateOutputFormat,
  DateParameterDefinition,
  OutputMetrics,
  OutputSegment,
  ParameterDefinition,
} from "../types/domain/template.type";
import { formatTextParameterValue } from "./text-format.utils";

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

function parseTimeParts(
  match: RegExpExecArray,
  expectTime: boolean,
): { hours: number; minutes: number; seconds: number; ms: number } {
  if (!expectTime) return { hours: 0, minutes: 0, seconds: 0, ms: 0 };
  return {
    hours: Number(match[4]),
    minutes: Number(match[5]),
    seconds: match[6] ? Number(match[6]) : 0,
    ms: match[7] ? Number(match[7].padEnd(3, "0")) : 0,
  };
}

function parseLocalDateValue(
  rawValue: string,
  expectTime: boolean,
): Date | null {
  const trimmed = rawValue.trim();
  const match = (expectTime ? DATE_TIME_REGEX : DATE_ONLY_REGEX).exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const { hours, minutes, seconds, ms } = parseTimeParts(match, expectTime);

  const date = new Date(year, month - 1, day, hours, minutes, seconds, ms);
  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hours &&
    date.getMinutes() === minutes &&
    date.getSeconds() === seconds;

  return isValidDate ? date : null;
}

function formatJapaneseDateValue(date: Date, isDateTime: boolean): string {
  const eraDate = formatJapaneseEraDate(date);
  if (!eraDate) {
    return format(
      date,
      isDateTime ? DATETIME_OUTPUT_FORMAT : DATE_OUTPUT_FORMAT,
    );
  }
  const weekday = getJapaneseWeekday(date, "short");
  if (!isDateTime) {
    return `${eraDate}（${weekday}）`;
  }
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const timeText = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  return `${eraDate}（${weekday}）${timeText}`;
}

/**
 * 複数行テキストの各非空行の行頭に「・」を自動付与する（既付与行は二重付与しない）
 */
export function formatBulletedText(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      if (line.trim() === "") return line;
      if (line.startsWith(DEFAULT_BULLET_PREFIX)) return line;
      return `${DEFAULT_BULLET_PREFIX}${line}`;
    })
    .join("\n");
}

/**
 * 日付・日時入力値を指定フォーマットの出力文字列へ変換する
 */
export function formatDateParameterValue(
  rawValue: string,
  type: "date" | "datetime",
  outputFormat: DateOutputFormat = "western",
): string {
  if (!rawValue.trim()) return "";
  const isDateTime = type === "datetime";
  const parsed = parseLocalDateValue(rawValue, isDateTime);
  if (!parsed) return "";

  if (outputFormat === "japanese") {
    return formatJapaneseDateValue(parsed, isDateTime);
  }
  if (outputFormat === "compact") {
    return format(
      parsed,
      isDateTime ? DATETIME_COMPACT_FORMAT : DATE_COMPACT_FORMAT,
    );
  }
  return format(
    parsed,
    isDateTime ? DATETIME_OUTPUT_FORMAT : DATE_OUTPUT_FORMAT,
  );
}

/**
 * 日付・日時パラメータの現在時刻入力文字列を生成する（datetime はミリ秒まで保持）
 */
export function buildCurrentDateInputValue(
  type: "date" | "datetime",
  now: Date = new Date(),
): string {
  return type === "date"
    ? format(now, "yyyy-MM-dd")
    : format(now, "yyyy-MM-dd HH:mm:ss.SSS");
}

/**
 * 複数行日付・日時パラメータの入力文字列を行配列へパースする（空文字時は1行分の空要素）
 */
export function parseDateListValues(rawValue: string): string[] {
  if (rawValue === "") return [""];
  return rawValue.split("\n");
}

/**
 * 日付・日時行配列を改行区切り文字列へシリアライズする
 */
export function serializeDateListValues(values: readonly string[]): string {
  if (values.length === 0) return "";
  return values.join("\n");
}

/**
 * 日付・日時リスト文字列の指定インデックス値を更新する
 */
export function updateDateListItemValue(
  rawValue: string,
  index: number,
  nextItemValue: string,
): string {
  const items = parseDateListValues(rawValue);
  if (index < 0 || index >= items.length) return rawValue;
  items[index] = nextItemValue;
  return serializeDateListValues(items);
}

/**
 * 日付・日時リスト文字列の末尾に新しい行を追加する
 */
export function appendDateListItemValue(
  rawValue: string,
  initialItemValue: string,
): string {
  const items = parseDateListValues(rawValue);
  return serializeDateListValues([...items, initialItemValue]);
}

/**
 * 日付・日時リスト文字列の指定インデックス行を削除する（1行のみのときは削除しない）
 */
export function removeDateListItemValue(
  rawValue: string,
  index: number,
): string {
  const items = parseDateListValues(rawValue);
  if (items.length <= 1 || index < 0 || index >= items.length) {
    return rawValue;
  }
  return serializeDateListValues(items.filter((_, i) => i !== index));
}

function resolveInitialParameterValue(
  param: ParameterDefinition,
  now: Date,
): string {
  switch (param.type) {
    case "date":
    case "datetime":
      return param.dateDefaultMode === "today"
        ? buildCurrentDateInputValue(param.type, now)
        : "";
    case "text":
    case "radio":
    case "select":
      return param.defaultValue;
  }
}

/**
 * パラメータ定義一覧と現在時刻から、作成モード初期値（およびリセット値）マップを生成する
 */
export function getInitialParameterValues(
  parameters: readonly ParameterDefinition[],
  now: Date = new Date(),
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const param of parameters) {
    values[param.name] = resolveInitialParameterValue(param, now);
  }
  return values;
}

function resolveDateOutputText(
  param: DateParameterDefinition,
  rawValue: string,
): string {
  const outputFormat = param.dateOutputFormat ?? "western";
  if (!param.bulleted) {
    return formatDateParameterValue(rawValue, param.type, outputFormat);
  }
  return rawValue
    .split("\n")
    .map((line) => formatDateParameterValue(line, param.type, outputFormat))
    .filter((formatted) => formatted !== "")
    .map((formatted) => `${DEFAULT_BULLET_PREFIX}${formatted}`)
    .join("\n");
}

/**
 * パラメータ属性に応じた最終出力文字列を解決する
 */
export function resolveParameterOutputText(
  param: ParameterDefinition | undefined,
  rawValue: string,
): string {
  if (!rawValue) return "";
  if (!param) return rawValue;

  if (param.type === "text") {
    return formatTextParameterValue(rawValue, param);
  }
  if (param.type === "date" || param.type === "datetime") {
    return resolveDateOutputText(param, rawValue);
  }
  return rawValue;
}

/**
 * 定型文本文を通常テキストとパラメータ置換セグメントに分割する（ハイライト表示用）
 */
export function buildTemplateOutputSegments(
  content: string,
  parameters: readonly ParameterDefinition[],
  values: Readonly<Record<string, string>>,
  activeParamName: string | null = null,
): OutputSegment[] {
  const paramMap = new Map(parameters.map((p) => [p.name, p]));
  const regex = new RegExp(PARAMETER_PLACEHOLDER_REGEX.source, "g");
  const segments: OutputSegment[] = [];
  let lastIndex = 0;

  let match = regex.exec(content);
  while (match !== null) {
    const paramName = match[1]?.trim() ?? "";
    if (!paramName) {
      match = regex.exec(content);
      continue;
    }
    if (match.index > lastIndex) {
      segments.push({
        text: content.slice(lastIndex, match.index),
        isParameter: false,
      });
    }
    const rawValue = values[paramName] ?? "";
    const resolved = resolveParameterOutputText(
      paramMap.get(paramName),
      rawValue,
    );
    const isEmpty = resolved === "";
    segments.push({
      text: isEmpty ? `{{${paramName}}}` : resolved,
      isParameter: true,
      paramName,
      isActive: activeParamName === paramName,
      isEmpty,
    });
    lastIndex = match.index + match[0].length;
    match = regex.exec(content);
  }

  if (lastIndex < content.length) {
    segments.push({ text: content.slice(lastIndex), isParameter: false });
  }
  return segments;
}

/**
 * 出力セグメント配列からプレーンテキストを結合生成する
 */
export function renderOutputPlainText(
  segments: readonly OutputSegment[],
): string {
  return segments.map((segment) => segment.text).join("");
}

/**
 * 出力テキストの文字数および行数を集計する
 */
export function countOutputMetrics(text: string): OutputMetrics {
  if (text.length === 0) {
    return { charCount: 0, lineCount: 0 };
  }
  return {
    charCount: text.length,
    lineCount: text.split("\n").length,
  };
}
