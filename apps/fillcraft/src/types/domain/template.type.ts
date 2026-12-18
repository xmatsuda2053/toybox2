import {
  TAG_COLOR_VARIANTS,
  PARAMETER_TYPES,
  DATE_OUTPUT_FORMATS,
  FISCAL_YEAR_OUTPUT_FORMATS,
  TEXT_CASE_MODES,
} from "../../constants/template.constants";

/** タグカラーバリアント */
export type TagColorVariant = (typeof TAG_COLOR_VARIANTS)[number];

/** パラメータ属性種別（6属性） */
export type ParameterType = (typeof PARAMETER_TYPES)[number];

/** 文字列パラメータの文字種変換モード */
export type TextCaseMode = (typeof TEXT_CASE_MODES)[number];

/** 日付・日時パラメータの作成画面初期値モード */
export type DateDefaultMode = "today" | "empty";

/** 日付・日時パラメータの出力形式 */
export type DateOutputFormat = (typeof DATE_OUTPUT_FORMATS)[number];

/** 年度パラメータの出力形式 */
export type FiscalYearOutputFormat =
  (typeof FISCAL_YEAR_OUTPUT_FORMATS)[number];

/** 文字列パラメータ定義 */
export interface TextParameterDefinition {
  name: string;
  type: "text";
  multiline: boolean;
  bulleted: boolean;
  defaultValue: string;
  textCaseMode?: TextCaseMode;
  commaSeparated?: boolean;
  autoWrapEnabled?: boolean;
  autoWrapLength?: number;
  leadingSpaceEnabled?: boolean;
  leadingSpaceLength?: number;
}

/** ラジオボタン・ドロップダウンリストパラメータ定義 */
export interface ChoiceParameterDefinition {
  name: string;
  type: "radio" | "select";
  listSetId?: number;
  inlineOptions: string[];
  defaultValue: string;
}

/** 日付・日時パラメータ定義 */
export interface DateParameterDefinition {
  name: string;
  type: "date" | "datetime";
  dateDefaultMode: DateDefaultMode;
  dateOutputFormat?: DateOutputFormat;
  includeWeekday?: boolean;
  bulleted?: boolean;
  rangeEnabled?: boolean;
  rangeDays?: number;
  rangeHours?: number;
}

/** 年度パラメータ定義 */
export interface FiscalYearParameterDefinition {
  name: string;
  type: "fiscalYear";
  fiscalYearOutputFormat?: FiscalYearOutputFormat;
  fullwidth?: boolean;
}

/** パラメータ定義ユニオン型 */
export type ParameterDefinition =
  | TextParameterDefinition
  | ChoiceParameterDefinition
  | DateParameterDefinition
  | FiscalYearParameterDefinition;

/** テンプレート絞り込み条件 */
export interface TemplateFilterOptions {
  tagIds?: readonly number[];
  uncategorizedOnly?: boolean;
  keyword?: string;
}

/** 定型文出力プレビュー用の分割セグメント */
export type OutputSegment =
  | {
      text: string;
      isParameter: false;
    }
  | {
      text: string;
      isParameter: true;
      paramName: string;
      isActive: boolean;
      isEmpty: boolean;
    };

/** フッター等に表示する出力統計情報 */
export interface OutputMetrics {
  charCount: number;
  lineCount: number;
}
