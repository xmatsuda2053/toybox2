import {
  TAG_COLOR_VARIANTS,
  PARAMETER_TYPES,
} from "../../constants/template.constants";

/** タグカラーバリアント */
export type TagColorVariant = (typeof TAG_COLOR_VARIANTS)[number];

/** パラメータ属性種別（5属性） */
export type ParameterType = (typeof PARAMETER_TYPES)[number];

/** ラジオボタン・ドロップダウンリストの選択肢供給元 */
export type OptionSourceMode = "listSet" | "inline";

/** 日付・日時パラメータの作成画面初期値モード */
export type DateDefaultMode = "today" | "empty";

/** 文字列パラメータ定義 */
export interface TextParameterDefinition {
  name: string;
  type: "text";
  multiline: boolean;
  bulleted: boolean;
  defaultValue: string;
}

/** ラジオボタン・ドロップダウンリストパラメータ定義 */
export interface ChoiceParameterDefinition {
  name: string;
  type: "radio" | "select";
  optionSource: OptionSourceMode;
  listSetId?: number;
  inlineOptions: string[];
  defaultValue: string;
}

/** 日付・日時パラメータ定義 */
export interface DateParameterDefinition {
  name: string;
  type: "date" | "datetime";
  dateDefaultMode: DateDefaultMode;
}

/** パラメータ定義ユニオン型 */
export type ParameterDefinition =
  TextParameterDefinition | ChoiceParameterDefinition | DateParameterDefinition;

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
