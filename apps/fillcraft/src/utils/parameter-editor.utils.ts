import type { ListSetRecord } from "../db/models/index";
import type {
  ChoiceParameterDefinition,
  ParameterDefinition,
  ParameterType,
} from "../types/domain/template.type";

/**
 * パラメータ定義の属性種別を変更した新しい定義オブジェクトを返す
 */
export function changeParameterType(
  param: ParameterDefinition,
  nextType: ParameterType,
): ParameterDefinition {
  if (param.type === nextType) return param;

  if (nextType === "text") {
    return {
      name: param.name,
      type: "text",
      multiline: false,
      bulleted: false,
      defaultValue: "",
    };
  }

  if (nextType === "date" || nextType === "datetime") {
    if (param.type === "date" || param.type === "datetime") {
      return {
        ...param,
        type: nextType,
      };
    }
    return {
      name: param.name,
      type: nextType,
      dateDefaultMode: "today",
      dateOutputFormat: "western",
    };
  }

  if (nextType === "fiscalYear") {
    return {
      name: param.name,
      type: "fiscalYear",
      fiscalYearOutputFormat: "western",
      fullwidth: false,
    };
  }

  if (param.type === "radio" || param.type === "select") {
    return {
      ...param,
      type: nextType,
    };
  }

  return {
    name: param.name,
    type: nextType,
    inlineOptions: [],
    defaultValue: "",
  };
}

/**
 * インライン選択肢へ新しい項目を追加する（空文字・重複は無視）
 */
export function addInlineOption(
  param: ChoiceParameterDefinition,
  optionLabel: string,
): ChoiceParameterDefinition {
  return appendInlineOptions(param, [optionLabel]);
}

/**
 * インライン選択肢へ複数の項目を一括追加する（空文字・既存重複・配列内重複は無視。リストセット紐づけ中は変更しない）
 */
export function appendInlineOptions(
  param: ChoiceParameterDefinition,
  optionLabels: readonly string[],
): ChoiceParameterDefinition {
  if (param.listSetId !== undefined) return param;
  const seen = new Set(param.inlineOptions);
  const appended: string[] = [];
  for (const raw of optionLabels) {
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    appended.push(trimmed);
  }
  if (appended.length === 0) return param;
  return {
    ...param,
    inlineOptions: [...param.inlineOptions, ...appended],
  };
}

/**
 * 指定インデックスのインライン選択肢を削除する（defaultValue と一致時は空文字へ補正。リストセット紐づけ中は変更しない）
 */
export function removeInlineOption(
  param: ChoiceParameterDefinition,
  index: number,
): ChoiceParameterDefinition {
  if (param.listSetId !== undefined) return param;
  if (index < 0 || index >= param.inlineOptions.length) {
    return param;
  }
  const removed = param.inlineOptions[index];
  const nextOptions = param.inlineOptions.filter((_, i) => i !== index);
  const nextDefault = param.defaultValue === removed ? "" : param.defaultValue;
  return {
    ...param,
    inlineOptions: nextOptions,
    defaultValue: nextDefault,
  };
}

/**
 * インライン選択肢を指定方向（-1: 上 / 1: 下）へ移動する（リストセット紐づけ中は変更しない）
 */
export function moveInlineOption(
  param: ChoiceParameterDefinition,
  index: number,
  direction: -1 | 1,
): ChoiceParameterDefinition {
  if (param.listSetId !== undefined) return param;
  const targetIndex = index + direction;
  const count = param.inlineOptions.length;
  if (index < 0 || index >= count || targetIndex < 0 || targetIndex >= count) {
    return param;
  }
  const nextOptions = [...param.inlineOptions];
  const [moved] = nextOptions.splice(index, 1);
  if (moved === undefined) return param;
  nextOptions.splice(targetIndex, 0, moved);
  return {
    ...param,
    inlineOptions: nextOptions,
  };
}

function dedupeNonEmptyOptions(items: readonly string[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (item && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

/**
 * リストセットをパラメータへ単一紐づけする（インライン選択肢をクリアし、無効な defaultValue は空文字へ補正）
 */
export function bindListSet(
  param: ChoiceParameterDefinition,
  listSet: ListSetRecord,
): ChoiceParameterDefinition {
  if (listSet.id === undefined) return param;
  const validOptions = dedupeNonEmptyOptions(listSet.options);
  const nextDefault = validOptions.includes(param.defaultValue)
    ? param.defaultValue
    : "";
  return {
    ...param,
    listSetId: listSet.id,
    inlineOptions: [],
    defaultValue: nextDefault,
  };
}

/**
 * パラメータのリストセット紐づけを解除し、インライン選択肢および defaultValue をリセットする
 */
export function unbindListSet(
  param: ChoiceParameterDefinition,
): ChoiceParameterDefinition {
  return {
    ...param,
    listSetId: undefined,
    inlineOptions: [],
    defaultValue: "",
  };
}

/**
 * 選択肢系パラメータ（radio / select）の有効な選択肢配列を解決する（リストセット使用時はセット項目のみ）
 */
export function resolveChoiceOptions(
  param: ChoiceParameterDefinition,
  listSets: readonly ListSetRecord[],
): readonly string[] {
  if (param.listSetId !== undefined) {
    const boundOptions =
      listSets.find((ls) => ls.id === param.listSetId)?.options ?? [];
    return dedupeNonEmptyOptions(boundOptions);
  }
  return dedupeNonEmptyOptions(param.inlineOptions);
}
