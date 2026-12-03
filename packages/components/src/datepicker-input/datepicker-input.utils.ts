import { format, getJapaneseEraYear } from "@shared/utils";

/**
 * カレンダーポップオーバーの表示モード
 */
export type CalendarViewMode = "days" | "months" | "years" | "time";

/**
 * 年選択グリッドの1ページあたり表示年数（3列 × 4行）
 */
export const YEAR_GRID_SIZE = 12;

/**
 * 選択可能な最小・最大西暦年
 */
export const MIN_PICKER_YEAR = 1;
export const MAX_PICKER_YEAR = 9999;
export const MAX_YEAR_RANGE_START = MAX_PICKER_YEAR - YEAR_GRID_SIZE + 1;

/**
 * 和暦表示対象とする開始西暦年（明治元年）
 */
const MEIJI_START_YEAR = 1868;

/**
 * 元号クイックジャンプのプリセット定義
 */
export interface EraPreset {
  readonly id: string;
  readonly label: string;
  readonly startYear: number;
}

/**
 * 元号クイックジャンプ一覧（新しい元号順）
 */
export const JAPANESE_ERA_PRESETS: readonly EraPreset[] = [
  { id: "reiwa", label: "令和", startYear: 2019 },
  { id: "heisei", label: "平成", startYear: 1989 },
  { id: "showa", label: "昭和", startYear: 1926 },
  { id: "taisho", label: "大正", startYear: 1912 },
  { id: "meiji", label: "明治", startYear: 1868 },
] as const;

/**
 * 年選択グリッドの単一セルデータ
 */
export interface YearCellData {
  year: number;
  eraLabel: string;
  isCurrent: boolean;
  isToday: boolean;
}

/**
 * 月選択グリッドの単一セルデータ
 */
export interface MonthCellData {
  month: number;
  label: string;
  isCurrent: boolean;
  isToday: boolean;
}

/**
 * 年選択グリッドの開始年を有効範囲（1〜9988）にクランプする
 */
export function clampYearRangeStart(startYear: number): number {
  const truncated = Math.trunc(startYear);
  if (truncated < MIN_PICKER_YEAR) return MIN_PICKER_YEAR;
  if (truncated > MAX_YEAR_RANGE_START) return MAX_YEAR_RANGE_START;
  return truncated;
}

/**
 * 指定された年を含むキリの良い12年グリッド開始年（10年区切り）を算出する
 */
export function getYearRangeStart(year: number): number {
  const decadeStart = Math.floor(year / 10) * 10;
  return clampYearRangeStart(decadeStart);
}

/**
 * 年選択グリッドの開始年を前後12年単位で移動する
 */
export function shiftYearRange(
  currentStart: number,
  direction: -1 | 1,
): number {
  return clampYearRangeStart(currentStart + direction * YEAR_GRID_SIZE);
}

/**
 * 指定年の和暦ラベル（1868年以降、改元年は12月31日基準）を取得する
 */
export function getYearEraLabel(year: number): string {
  if (year < MEIJI_START_YEAR) return "";
  return getJapaneseEraYear(new Date(year, 11, 31));
}

/**
 * 12年分の年選択セルデータを生成する
 */
export function getYearCells(
  rangeStart: number,
  currentYear: number,
  todayYear: number,
): YearCellData[] {
  const start = clampYearRangeStart(rangeStart);
  const cells: YearCellData[] = [];

  for (let offset = 0; offset < YEAR_GRID_SIZE; offset++) {
    const year = start + offset;
    cells.push({
      year,
      eraLabel: getYearEraLabel(year),
      isCurrent: year === currentYear,
      isToday: year === todayYear,
    });
  }

  return cells;
}

/**
 * 1月〜12月の月選択セルデータを生成する
 */
export function getMonthCells(
  currentYear: number,
  currentMonth: number,
  todayYear: number,
  todayMonth: number,
): MonthCellData[] {
  const cells: MonthCellData[] = [];

  for (let month = 1; month <= 12; month++) {
    cells.push({
      month,
      label: `${month}月`,
      isCurrent: month === currentMonth,
      isToday: currentYear === todayYear && month === todayMonth,
    });
  }

  return cells;
}

/**
 * ユーザー入力の西暦年文字列（全角数字許容）をパースして数値に変換する
 */
export function parseYearInput(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/[０-９]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
    );

  if (!/^\d{1,4}$/.test(normalized)) {
    return null;
  }

  const parsed = Number.parseInt(normalized, 10);
  if (parsed < MIN_PICKER_YEAR || parsed > MAX_PICKER_YEAR) {
    return null;
  }

  return parsed;
}

/**
 * パースされた日時情報
 */
export interface ParsedDateTimeValue {
  readonly dateStr: string;
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
}

/**
 * パースされた時刻情報
 */
export interface ParsedTimeValue {
  readonly hour: number;
  readonly minute: number;
}

const padTwoDigits = (n: number): string => String(n).padStart(2, "0");

const clampInt = (value: number, min: number, max: number): number => {
  const truncated = Number.isFinite(value) ? Math.trunc(value) : min;
  if (truncated < min) return min;
  if (truncated > max) return max;
  return truncated;
};

/**
 * 時刻文字列（HH:mm、秒付き HH:mm:ss も許容）をパース・検証する
 */
export function parseTimeValue(raw: string): ParsedTimeValue | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2})?$/);
  if (!match) return null;

  const hour = Number.parseInt(match[1], 10);
  const minute = Number.parseInt(match[2], 10);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  return { hour, minute };
}

/**
 * 時・分から HH:mm 形式の時刻文字列を生成する
 */
export function formatTimeValue(hour: number, minute: number): string {
  const h = clampInt(hour, 0, 23);
  const m = clampInt(minute, 0, 59);
  return `${padTwoDigits(h)}:${padTwoDigits(m)}`;
}

/**
 * 日時文字列（yyyy-MM-dd または yyyy-MM-dd HH:mm）をパース・検証する
 */
export function parseDateTimeValue(raw: string): ParsedDateTimeValue | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const match = trimmed.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?$/,
  );
  if (!match) return null;

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  const hour = match[4] !== undefined ? Number.parseInt(match[4], 10) : 0;
  const minute = match[5] !== undefined ? Number.parseInt(match[5], 10) : 0;

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  const checkDate = new Date(year, month - 1, day);
  checkDate.setFullYear(year);
  if (
    checkDate.getFullYear() !== year ||
    checkDate.getMonth() !== month - 1 ||
    checkDate.getDate() !== day
  ) {
    return null;
  }

  return {
    dateStr: `${String(year).padStart(4, "0")}-${padTwoDigits(month)}-${padTwoDigits(day)}`,
    year,
    month,
    day,
    hour,
    minute,
  };
}

/**
 * 日付文字列と時・分から yyyy-MM-dd HH:mm 形式の文字列を生成する
 */
export function formatDateTimeValue(
  dateStr: string,
  hour: number,
  minute: number,
): string {
  const trimmedDate = dateStr.trim();
  if (!trimmedDate) return "";

  const h = clampInt(hour, 0, 23);
  const m = clampInt(minute, 0, 59);
  return `${trimmedDate} ${padTwoDigits(h)}:${padTwoDigits(m)}`;
}

/**
 * 入力欄の表示用日時テキストをフォーマットする
 */
export function formatDisplayDateTime(
  value: string,
  enableTime: boolean,
): string {
  if (!value) return "";

  const parsed = parseDateTimeValue(value);
  if (!parsed) return value;

  const dateObj = new Date(parsed.year, parsed.month - 1, parsed.day);
  dateObj.setFullYear(parsed.year);
  if (Number.isNaN(dateObj.getTime())) return value;

  const dateText = format(dateObj, "yyyy-MM-dd (EEE)");
  if (!enableTime) return dateText;

  return `${dateText} ${padTwoDigits(parsed.hour)}:${padTwoDigits(parsed.minute)}`;
}
