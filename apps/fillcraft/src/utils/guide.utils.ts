import { getCurrentFiscalYear } from "@shared/utils";
import {
  DEFAULT_AUTO_WRAP_LENGTH,
  DEFAULT_LEADING_SPACE_LENGTH,
  DEFAULT_RANGE_DAYS,
  DEFAULT_RANGE_HOURS,
} from "../constants/template.constants";
import type {
  ChoiceParameterDefinition,
  DateOutputFormat,
  DateParameterDefinition,
  FiscalYearOutputFormat,
  FiscalYearParameterDefinition,
  TextCaseMode,
  TextParameterDefinition,
} from "../types/domain/template.type";
import {
  addInlineOption,
  moveInlineOption,
  removeInlineOption,
} from "./parameter-editor.utils";
import {
  appendDateListItemValue,
  buildNextDateListItemValue,
  parseDateListValues,
  removeDateListItemValue,
  resolveParameterOutputText,
  updateDateListItemValue,
} from "./template-render.utils";
import { formatTextParameterValue } from "./text-format.utils";

/** 文字列属性インタラクティブプレビュー状態 */
export interface TextGuidePreviewState {
  rawValue: string;
  multiline: boolean;
  bulleted: boolean;
  textCaseMode: TextCaseMode;
  commaSeparated: boolean;
  autoWrapEnabled: boolean;
  autoWrapLength: number;
  leadingSpaceEnabled: boolean;
  leadingSpaceLength: number;
}

/** 選択肢属性インタラクティブプレビュー状態 */
export interface ChoiceGuidePreviewState {
  displayType: "radio" | "select";
  options: readonly string[];
  defaultValue: string;
  selectedValue: string;
}

/** 日付・日時属性インタラクティブプレビュー状態 */
export interface DateGuidePreviewState {
  type: "date" | "datetime";
  rawValue: string;
  dateOutputFormat: DateOutputFormat;
  includeWeekday: boolean;
  bulleted: boolean;
  rangeEnabled: boolean;
  rangeDays: number;
  rangeHours: number;
}

/** 年度属性インタラクティブプレビュー状態 */
export interface FiscalYearGuidePreviewState {
  rawValue: string;
  fiscalYearOutputFormat: FiscalYearOutputFormat;
  fullwidth: boolean;
}

/** パラメータ属性説明画面のプレビュー状態全体 */
export interface GuidePreviewState {
  text: TextGuidePreviewState;
  choice: ChoiceGuidePreviewState;
  date: DateGuidePreviewState;
  datetime: DateGuidePreviewState;
  fiscalYear: FiscalYearGuidePreviewState;
}

const SAMPLE_DATE = "2026-04-01";
const SAMPLE_DATETIME = "2026-04-01 09:00";

/** インタラクティブプレビュー用の初期状態を生成する */
export function createInitialGuidePreviewState(): GuidePreviewState {
  return {
    text: {
      rawValue: "売上合計: 12500円\nABC 123 ｱｲｳｴｵ",
      multiline: true,
      bulleted: true,
      textCaseMode: "default",
      commaSeparated: true,
      autoWrapEnabled: false,
      autoWrapLength: DEFAULT_AUTO_WRAP_LENGTH,
      leadingSpaceEnabled: false,
      leadingSpaceLength: DEFAULT_LEADING_SPACE_LENGTH,
    },
    choice: {
      displayType: "radio",
      options: ["承認", "差戻", "保留"],
      defaultValue: "承認",
      selectedValue: "承認",
    },
    date: {
      type: "date",
      rawValue: SAMPLE_DATE,
      dateOutputFormat: "western",
      includeWeekday: true,
      bulleted: false,
      rangeEnabled: true,
      rangeDays: 2,
      rangeHours: DEFAULT_RANGE_HOURS,
    },
    datetime: {
      type: "datetime",
      rawValue: SAMPLE_DATETIME,
      dateOutputFormat: "western",
      includeWeekday: true,
      bulleted: false,
      rangeEnabled: true,
      rangeDays: DEFAULT_RANGE_DAYS,
      rangeHours: 2,
    },
    fiscalYear: {
      rawValue: String(getCurrentFiscalYear()),
      fiscalYearOutputFormat: "western",
      fullwidth: false,
    },
  };
}

/** 文字列を1行入力向けに正規化する（改行を半角スペースへ置換） */
export function normalizeSingleLinePreviewText(rawValue: string): string {
  return rawValue.replace(/\r?\n/g, " ");
}

/** 文字列属性プレビューの出力文字列を計算する */
export function resolveTextGuidePreviewOutput(
  state: TextGuidePreviewState,
): string {
  const normalizedInput = state.multiline
    ? state.rawValue
    : normalizeSingleLinePreviewText(state.rawValue);
  const param: TextParameterDefinition = {
    name: "preview",
    type: "text",
    multiline: state.multiline,
    bulleted: state.multiline && state.bulleted,
    defaultValue: "",
    textCaseMode: state.textCaseMode,
    commaSeparated: state.commaSeparated,
    autoWrapEnabled: state.autoWrapEnabled,
    autoWrapLength: state.autoWrapLength,
    leadingSpaceEnabled: state.leadingSpaceEnabled,
    leadingSpaceLength: state.leadingSpaceLength,
  };
  return formatTextParameterValue(normalizedInput, param);
}

function toChoiceGuideParamDefinition(
  state: ChoiceGuidePreviewState,
): ChoiceParameterDefinition {
  return {
    name: "preview",
    type: state.displayType,
    inlineOptions: [...state.options],
    defaultValue: state.defaultValue,
  };
}

/** 選択肢プレビューへ項目を追加する（空文字・重複は無視） */
export function addChoiceGuidePreviewOption(
  state: ChoiceGuidePreviewState,
  rawLabel: string,
): ChoiceGuidePreviewState {
  const nextParam = addInlineOption(
    toChoiceGuideParamDefinition(state),
    rawLabel,
  );
  return {
    ...state,
    options: nextParam.inlineOptions,
  };
}

/** 選択肢プレビューの項目を削除する（削除項目が選択中なら空文字へ補正） */
export function removeChoiceGuidePreviewOption(
  state: ChoiceGuidePreviewState,
  index: number,
): ChoiceGuidePreviewState {
  const removed = state.options[index];
  const nextParam = removeInlineOption(
    toChoiceGuideParamDefinition(state),
    index,
  );
  return {
    ...state,
    options: nextParam.inlineOptions,
    defaultValue: nextParam.defaultValue,
    selectedValue: state.selectedValue === removed ? "" : state.selectedValue,
  };
}

/** 選択肢プレビューの項目を上下に移動する */
export function moveChoiceGuidePreviewOption(
  state: ChoiceGuidePreviewState,
  index: number,
  direction: -1 | 1,
): ChoiceGuidePreviewState {
  const nextParam = moveInlineOption(
    toChoiceGuideParamDefinition(state),
    index,
    direction,
  );
  return {
    ...state,
    options: nextParam.inlineOptions,
  };
}

/** 日付・日時プレビュー状態からパラメータ定義オブジェクトを構築する */
export function toDateGuideParamDefinition(
  state: DateGuidePreviewState,
): DateParameterDefinition {
  return {
    name: "preview",
    type: state.type,
    dateDefaultMode: "today",
    dateOutputFormat: state.dateOutputFormat,
    includeWeekday: state.includeWeekday,
    bulleted: state.bulleted,
    rangeEnabled: state.rangeEnabled,
    rangeDays: state.rangeDays,
    rangeHours: state.rangeHours,
  };
}

/** 日付・日時属性プレビューの出力文字列を計算する */
export function resolveDateGuidePreviewOutput(
  state: DateGuidePreviewState,
): string {
  const effectiveRaw = state.bulleted
    ? state.rawValue
    : (parseDateListValues(state.rawValue)[0] ?? "");
  return resolveParameterOutputText(
    toDateGuideParamDefinition(state),
    effectiveRaw,
  );
}

/** 日付・日時プレビューの箇条書き行追加後の値を生成する */
export function appendGuideDatePreviewRow(
  state: DateGuidePreviewState,
): string {
  const def = toDateGuideParamDefinition(state);
  const nextItem = buildNextDateListItemValue(def, state.rawValue);
  return appendDateListItemValue(state.rawValue, nextItem);
}

/** 日付・日時プレビューの箇条書き行更新後の値を生成する */
export function updateGuideDatePreviewRow(
  rawValue: string,
  index: number,
  nextValue: string,
): string {
  return updateDateListItemValue(rawValue, index, nextValue);
}

/** 日付・日時プレビューの箇条書き行削除後の値を生成する */
export function removeGuideDatePreviewRow(
  rawValue: string,
  index: number,
): string {
  return removeDateListItemValue(rawValue, index);
}

/** 年度属性プレビューの出力文字列を計算する */
export function resolveFiscalYearGuidePreviewOutput(
  state: FiscalYearGuidePreviewState,
): string {
  const param: FiscalYearParameterDefinition = {
    name: "preview",
    type: "fiscalYear",
    fiscalYearOutputFormat: state.fiscalYearOutputFormat,
    fullwidth: state.fullwidth,
  };
  return resolveParameterOutputText(param, state.rawValue);
}
