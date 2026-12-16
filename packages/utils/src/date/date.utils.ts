function buildDateFormatters(date: Date): Record<string, () => string> {
  const pad = (n: number, len: number = 2) => String(n).padStart(len, "0");
  const year = date.getFullYear().toString();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const millis = pad(date.getMilliseconds(), 3);

  return {
    "yyyy/MM/dd HH:mm:ss": () =>
      `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`,
    "yyyy-MM-dd HH:mm:ss": () =>
      `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
    "yyyy-MM-dd HH:mm:ss.SSS": () =>
      `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${millis}`,
    "yyyy/MM/dd": () => `${year}/${month}/${day}`,
    "yyyy-MM-dd": () => `${year}-${month}-${day}`,
    "yyyy/MM/dd (EEE)": () =>
      `${year}/${month}/${day} (${getJapaneseWeekday(date, "short")})`,
    "yyyy/MM/dd (EEE) HH:mm": () =>
      `${year}/${month}/${day} (${getJapaneseWeekday(date, "short")}) ${hours}:${minutes}`,
    "yyyy-MM-dd (EEE)": () =>
      `${year}-${month}-${day} (${getJapaneseWeekday(date, "short")})`,
    yyyy年M月: () => `${year}年${date.getMonth() + 1}月`,
    yyyyMMdd: () => `${year}${month}${day}`,
    yyyyMMdd_HHmmss: () => `${year}${month}${day}_${hours}${minutes}${seconds}`,
    yyyyMMddHHmmssSSS: () =>
      `${year}${month}${day}${hours}${minutes}${seconds}${millis}`,
    "HH:mm:ss": () => `${hours}:${minutes}:${seconds}`,
  };
}

/**
 * 日時を指定されたフォーマットで文字列に変換する。
 * @param date - 変換対象の日時
 * @param format - フォーマット形式 (yyyy/MM/dd HH:mm:ss, yyyy-MM-dd HH:mm:ss, yyyy/MM/dd, yyyyMMdd, yyyyMMdd_HHmmss, yyyyMMddHHmmssSSS, HH:mm:ss 等)
 * @returns フォーマットされた日時文字列
 * @throws Error: formatがサポートされていない場合
 */
export function format(
  date: Date,
  format: string = "yyyy/MM/dd HH:mm:ss",
): string {
  const formatter = buildDateFormatters(date)[format];
  if (!formatter) {
    throw new Error(`Unsupported format: ${format}`);
  }
  return formatter();
}

/**
 * 指定した日数が経過した未来日時を返す。
 * @param days - 日数
 * @returns
 */
export function addDays(date: Date, days: number): Date {
  const newDate = new Date(date.getTime());
  newDate.setDate(newDate.getDate() + days);
  return newDate;
}

/**
 * 指定された日付の時刻部分（時・分・秒・ミリ秒）を 00:00:00.000 に正規化した新しい Date を返す。
 * 引数を省略した場合はシステム時刻当日を基準とする。元の Date は変更しない。
 * @param date - 基準日（省略時は現在日時）
 * @returns 00:00:00.000 に設定された新しい Date オブジェクト
 */
export function startOfDay(date: Date = new Date()): Date {
  const normalized = new Date(date.getTime());
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

/**
 * 指定された基準日がシステム日付から見て期限切れかどうかを判定する。
 * @param expiryDate - 期限日
 * @returns 期限切れであれば true、そうでなければ false
 */
export function isOverdue(expiryDate: Date): boolean {
  return startOfDay(expiryDate).getTime() < startOfDay().getTime();
}

/**
 * 指定された基準日がシステム日付から見て期限当日かどうかを判定する。
 * @param expiryDate - 期限日
 * @returns 期限当日であれば true、そうでなければ false
 */
export function isAsap(expiryDate: Date): boolean {
  return startOfDay(expiryDate).getTime() === startOfDay().getTime();
}

/**
 * 指定された基準日がシステム日付から見て指定日付前（当日除く）であるかを判定する。
 * @param referenceDate - 判定のベースとなる基準日
 * @param days - 日数
 * @returns 当日+1〜any日前なら true、それ以外は false
 */
export function isWithinAnyDaysBefore(
  referenceDate: Date,
  days: number,
): boolean {
  const today = startOfDay();
  const target = startOfDay(referenceDate);

  const start = new Date(target.getTime());
  start.setDate(start.getDate() - days);

  return (
    today.getTime() >= start.getTime() && today.getTime() < target.getTime()
  );
}

/**
 * 指定された範囲の年リストを取得する。
 * @param startYear - 開始年
 * @param endYear - 終了年
 * @param order - 並び順 ("asc" | "desc", デフォルト: "desc")
 * @returns 年のリスト
 */
export function getYearList(
  startYear: number,
  endYear: number,
  order: "asc" | "desc" = "desc",
): number[] {
  if (startYear > endYear) {
    return [];
  }
  const count = endYear - startYear + 1;
  if (order === "asc") {
    return Array.from({ length: count }, (_, i) => startYear + i);
  }
  return Array.from({ length: count }, (_, i) => endYear - i);
}

/**
 * 現在の年度（4月始まり）を返す。
 * @param date - 基準日時（省略時は現在時刻）
 * @returns 年度（YYYY形式）
 */
export function getCurrentFiscalYear(date: Date = new Date()): number {
  const month = date.getMonth();
  const year = date.getFullYear();

  return month < 3 ? year - 1 : year;
}

/**
 * 指定された日付の日本語の曜日を返す。
 * @param date - 対象の日付
 * @param format - 曜日の形式 ("long": 日曜日, 月曜日, ... "short": 日, 月, ...)
 * @returns 日本語の曜日文字列
 */
export function getJapaneseWeekday(
  date: Date,
  format: "long" | "short" = "long",
): string {
  return new Intl.DateTimeFormat("ja-JP", { weekday: format }).format(date);
}

/**
 * 基準年度からシステム年度の翌年度までの年度リストを取得する。
 * @param baseYear - 基準年度（デフォルト: 2025）
 * @param order - 並び順 ("asc" | "desc", デフォルト: "desc")
 * @returns 年度のリスト
 */
export function getFiscalYearRange(
  baseYear: number = 2025,
  order: "asc" | "desc" = "desc",
): number[] {
  const currentFiscalYear = getCurrentFiscalYear();
  const nextFiscalYear = currentFiscalYear + 1;
  return getYearList(baseYear, nextFiscalYear, order);
}

/**
 * 指定された日付の和暦の年表記（例: "令和8年"）を取得する。
 * @param date - 対象の日付
 * @returns 和暦の年表記文字列
 */
export function getJapaneseEraYear(date: Date): string {
  return new Intl.DateTimeFormat("ja-JP-u-ca-japanese", {
    era: "long",
    year: "numeric",
  }).format(date);
}

const JAPANESE_ERA_SHORT_MAP: Readonly<Record<string, string>> = {
  明治: "M",
  大正: "T",
  昭和: "S",
  平成: "H",
  令和: "R",
};

/** 和暦の元号・略称・和暦年情報 */
export interface JapaneseEraInfo {
  era: string;
  eraShort: string;
  year: number;
}

/**
 * 指定された日付の和暦情報（元号・略称・和暦年数）を取得する。
 * 明治改元前など対象外の日付の場合は null を返す。
 */
export function getJapaneseEraInfo(date: Date): JapaneseEraInfo | null {
  if (date.getFullYear() < 1868) return null;

  const parts = new Intl.DateTimeFormat("ja-JP-u-ca-japanese", {
    era: "long",
    year: "numeric",
  }).formatToParts(date);

  const era = parts.find((p) => p.type === "era")?.value ?? "";
  const rawYear = parts.find((p) => p.type === "year")?.value ?? "";
  const eraShort = JAPANESE_ERA_SHORT_MAP[era];
  if (!eraShort || !rawYear) return null;

  const year = rawYear === "元" || rawYear === "元年" ? 1 : Number(rawYear);
  if (!Number.isInteger(year) || year <= 0) return null;

  return { era, eraShort, year };
}

/**
 * 指定された日付の和暦年月日表記（例: "令和8年12月9日", 1年目は "元年"）を取得する。
 * 明治改元前など対象外の日付の場合は null を返す。
 */
export function formatJapaneseEraDate(date: Date): string | null {
  if (date.getFullYear() < 1868) return null;

  const parts = new Intl.DateTimeFormat("ja-JP-u-ca-japanese", {
    era: "long",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  const era = parts.find((p) => p.type === "era")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";

  if (!(era in JAPANESE_ERA_SHORT_MAP) || !year || !month || !day) {
    return null;
  }

  const yearLabel = year === "1" || year === "元年" ? "元年" : `${year}年`;
  return `${era}${yearLabel}${month}月${day}日`;
}
