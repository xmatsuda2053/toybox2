import {
  format,
  formatJapaneseEraDate,
  getCurrentFiscalYear,
  getJapaneseEraInfo,
  getJapaneseWeekday,
  getYearList,
} from "@shared/utils";
import {
  DATE_COMPACT_FORMAT,
  DATE_OUTPUT_FORMAT,
  DATE_OUTPUT_FORMAT_NO_WEEKDAY,
  DATE_RANGE_SEPARATOR,
  DATETIME_COMPACT_FORMAT,
  DATETIME_OUTPUT_FORMAT,
  DEFAULT_BULLET_PREFIX,
  FISCAL_YEAR_OFFSET_RANGE,
  PARAMETER_PLACEHOLDER_REGEX,
} from "../constants/template.constants";
import type {
  DateOutputFormat,
  DateParameterDefinition,
  FiscalYearOutputFormat,
  OutputMetrics,
  OutputSegment,
  ParameterDefinition,
} from "../types/domain/template.type";
import {
  convertToFullWidth,
  formatTextParameterValue,
} from "./text-format.utils";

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

function formatTimeHHmm(date: Date): string {
  const pad2 = (n: number) => String(n).padStart(2, "0");
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function formatWesternDateValue(
  date: Date,
  isDateTime: boolean,
  includeWeekday: boolean,
): string {
  if (includeWeekday) {
    return format(
      date,
      isDateTime ? DATETIME_OUTPUT_FORMAT : DATE_OUTPUT_FORMAT,
    );
  }
  const datePart = format(date, DATE_OUTPUT_FORMAT_NO_WEEKDAY);
  return isDateTime ? `${datePart} ${formatTimeHHmm(date)}` : datePart;
}

function formatJapaneseDateValue(
  date: Date,
  isDateTime: boolean,
  includeWeekday: boolean,
): string {
  const eraDate = formatJapaneseEraDate(date);
  if (!eraDate) {
    return formatWesternDateValue(date, isDateTime, includeWeekday);
  }
  const datePart = includeWeekday
    ? `${eraDate}（${getJapaneseWeekday(date, "short")}）`
    : eraDate;
  if (!isDateTime) return datePart;
  const timePart = formatTimeHHmm(date);
  return includeWeekday ? `${datePart}${timePart}` : `${datePart} ${timePart}`;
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

function formatParsedDateValue(
  date: Date,
  isDateTime: boolean,
  outputFormat: DateOutputFormat,
  includeWeekday: boolean = true,
): string {
  if (outputFormat === "japanese") {
    return formatJapaneseDateValue(date, isDateTime, includeWeekday);
  }
  if (outputFormat === "compact") {
    return format(
      date,
      isDateTime ? DATETIME_COMPACT_FORMAT : DATE_COMPACT_FORMAT,
    );
  }
  return formatWesternDateValue(date, isDateTime, includeWeekday);
}

function toNonNegativeInt(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return 0;
  }
  return value;
}

function addDateRangeOffset(
  start: Date,
  type: "date" | "datetime",
  rangeDays: number | undefined,
  rangeHours: number | undefined,
): Date {
  const end = new Date(start.getTime());
  const days = toNonNegativeInt(rangeDays);
  if (days > 0) {
    end.setDate(end.getDate() + days);
  }
  if (type === "datetime") {
    const hours = toNonNegativeInt(rangeHours);
    if (hours > 0) {
      end.setHours(end.getHours() + hours);
    }
  }
  return end;
}

/**
 * 日付・日時入力値を指定フォーマットの出力文字列へ変換する
 */
export function formatDateParameterValue(
  rawValue: string,
  type: "date" | "datetime",
  outputFormat: DateOutputFormat = "western",
  includeWeekday: boolean = true,
): string {
  if (!rawValue.trim()) return "";
  const isDateTime = type === "datetime";
  const parsed = parseLocalDateValue(rawValue, isDateTime);
  if (!parsed) return "";

  return formatParsedDateValue(
    parsed,
    isDateTime,
    outputFormat,
    includeWeekday,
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

function resolveDefaultDateInputValue(
  param: DateParameterDefinition,
  now: Date,
): string {
  return param.dateDefaultMode === "today"
    ? buildCurrentDateInputValue(param.type, now)
    : "";
}

/**
 * 箇条書き有効な日付・日時パラメータに新規行を追加する際の初期入力値を解決する
 * 範囲指定が有効かつ直前行が有効な日付・日時であれば「直前行＋経過量」を返し、それ以外は既定モードに従う
 */
export function buildNextDateListItemValue(
  param: DateParameterDefinition,
  currentRawValue: string,
  now: Date = new Date(),
): string {
  const fallback = resolveDefaultDateInputValue(param, now);
  if (!param.rangeEnabled) return fallback;

  const items = parseDateListValues(currentRawValue);
  const lastItem = items[items.length - 1] ?? "";
  const lastDate = parseLocalDateValue(lastItem, param.type === "datetime");
  if (!lastDate) return fallback;

  const nextDate = addDateRangeOffset(
    lastDate,
    param.type,
    param.rangeDays,
    param.rangeHours,
  );
  return buildCurrentDateInputValue(param.type, nextDate);
}

/**
 * 指定基準日の現在年度から前後5年（計11年分・昇順）の年度リストを返す
 */
export function getFiscalYearOptions(now: Date = new Date()): number[] {
  const current = getCurrentFiscalYear(now);
  return getYearList(
    current - FISCAL_YEAR_OFFSET_RANGE,
    current + FISCAL_YEAR_OFFSET_RANGE,
    "asc",
  );
}

function formatFiscalYearBase(
  fiscalYear: number,
  outputFormat: FiscalYearOutputFormat,
): string {
  if (outputFormat === "western") {
    return `${fiscalYear}年度`;
  }
  const eraInfo = getJapaneseEraInfo(new Date(fiscalYear, 11, 31));
  if (!eraInfo) {
    return `${fiscalYear}年度`;
  }
  if (outputFormat === "japaneseShort") {
    return `${eraInfo.eraShort}${eraInfo.year}年度`;
  }
  const yearLabel = eraInfo.year === 1 ? "元" : String(eraInfo.year);
  return `${eraInfo.era}${yearLabel}年度`;
}

/**
 * 年度数値を指定の出力形式および全角変換有無に従って整形する
 */
export function formatFiscalYearValue(
  fiscalYear: number,
  outputFormat: FiscalYearOutputFormat = "western",
  fullwidth: boolean = false,
): string {
  const base = formatFiscalYearBase(fiscalYear, outputFormat);
  return fullwidth ? convertToFullWidth(base) : base;
}

function resolveInitialParameterValue(
  param: ParameterDefinition,
  now: Date,
): string {
  switch (param.type) {
    case "date":
    case "datetime":
      return resolveDefaultDateInputValue(param, now);
    case "fiscalYear":
      return String(getCurrentFiscalYear(now));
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

function isSameCalendarDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatRangeEndValue(
  start: Date,
  end: Date,
  isDateTime: boolean,
  outputFormat: DateOutputFormat,
  includeWeekday: boolean,
): string {
  if (
    isDateTime &&
    outputFormat !== "compact" &&
    isSameCalendarDate(start, end)
  ) {
    return formatTimeHHmm(end);
  }
  return formatParsedDateValue(end, isDateTime, outputFormat, includeWeekday);
}

function formatDateLineOutput(
  rawLine: string,
  param: DateParameterDefinition,
): string {
  if (!rawLine.trim()) return "";
  const outputFormat = param.dateOutputFormat ?? "western";
  const includeWeekday = param.includeWeekday !== false;
  const isDateTime = param.type === "datetime";
  const start = parseLocalDateValue(rawLine, isDateTime);
  if (!start) return "";

  const startText = formatParsedDateValue(
    start,
    isDateTime,
    outputFormat,
    includeWeekday,
  );
  if (!param.rangeEnabled) return startText;

  const end = addDateRangeOffset(
    start,
    param.type,
    param.rangeDays,
    param.rangeHours,
  );
  const endText = formatRangeEndValue(
    start,
    end,
    isDateTime,
    outputFormat,
    includeWeekday,
  );
  return `${startText}${DATE_RANGE_SEPARATOR}${endText}`;
}

function resolveDateOutputText(
  param: DateParameterDefinition,
  rawValue: string,
): string {
  if (!param.bulleted) {
    return formatDateLineOutput(rawValue, param);
  }
  return rawValue
    .split("\n")
    .map((line) => formatDateLineOutput(line, param))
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
  if (param.type === "fiscalYear") {
    const trimmed = rawValue.trim();
    const parsedYear = Number(trimmed);
    if (!trimmed || !Number.isInteger(parsedYear)) return "";
    return formatFiscalYearValue(
      parsedYear,
      param.fiscalYearOutputFormat ?? "western",
      Boolean(param.fullwidth),
    );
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
