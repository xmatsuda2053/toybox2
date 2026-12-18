/**
 * 定型文テンプレートで扱う定数マスタ定義
 */

export const TAG_COLOR_VARIANTS = [
  "neutral",
  "brand",
  "success",
  "warning",
  "danger",
  "purple",
  "pink",
  "cyan",
  "orange",
  "indigo",
] as const;

export const PARAMETER_TYPES = [
  "text",
  "radio",
  "select",
  "date",
  "datetime",
  "fiscalYear",
] as const;

export const PARAMETER_TYPE_LABELS = {
  text: "文字列",
  radio: "ラジオボタン",
  select: "ドロップダウンリスト",
  date: "日付",
  datetime: "日時",
  fiscalYear: "年度",
} as const;

export const DATE_OUTPUT_FORMATS = ["western", "japanese", "compact"] as const;

export const DATE_OUTPUT_FORMAT_LABELS = {
  date: {
    western: "西暦",
    japanese: "和暦",
    compact: "西暦8桁",
  },
  datetime: {
    western: "西暦",
    japanese: "和暦",
    compact: "タイムスタンプ",
  },
} as const;

export const DATE_OUTPUT_FORMAT = "yyyy/MM/dd (EEE)" as const;
export const DATE_OUTPUT_FORMAT_NO_WEEKDAY = "yyyy/MM/dd" as const;
export const DATETIME_OUTPUT_FORMAT = "yyyy/MM/dd (EEE) HH:mm" as const;
export const DATE_COMPACT_FORMAT = "yyyyMMdd" as const;
export const DATETIME_COMPACT_FORMAT = "yyyyMMddHHmmssSSS" as const;

export const DEFAULT_BULLET_PREFIX = "・" as const;
export const BULLET_CONTINUATION_SPACES = "  " as const;
export const BULLET_CONTINUATION_FULLWIDTH_SPACE = "　" as const;

export const TEXT_CASE_MODES = ["default", "fullwidth", "halfwidth"] as const;

export const TEXT_CASE_MODE_LABELS = {
  default: "デフォルト",
  fullwidth: "全角変換",
  halfwidth: "半角変換",
} as const;

export const DEFAULT_AUTO_WRAP_LENGTH = 20 as const;
export const DEFAULT_LEADING_SPACE_LENGTH = 2 as const;

export const DATE_RANGE_SEPARATOR = " ～ " as const;
export const DEFAULT_RANGE_DAYS = 0 as const;
export const DEFAULT_RANGE_HOURS = 0 as const;

export const FISCAL_YEAR_OUTPUT_FORMATS = [
  "western",
  "japanese",
  "japaneseShort",
] as const;

export const FISCAL_YEAR_OUTPUT_FORMAT_LABELS = {
  western: "西暦",
  japanese: "和暦",
  japaneseShort: "和暦略称",
} as const;

export const FISCAL_YEAR_OFFSET_RANGE = 5 as const;

export const PARAMETER_PLACEHOLDER_REGEX = /\{\{([^}\r\n]+)\}\}/g;
