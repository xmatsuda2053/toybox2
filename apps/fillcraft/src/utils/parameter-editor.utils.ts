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
 * インライン選択肢へ複数の項目を一括追加する（空文字・既存重複・配列内重複は無視）
 */
export function appendInlineOptions(
  param: ChoiceParameterDefinition,
  optionLabels: readonly string[],
): ChoiceParameterDefinition {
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
 * 指定インデックスのインライン選択肢を削除する（defaultValue と一致時は空文字へ補正）
 */
export function removeInlineOption(
  param: ChoiceParameterDefinition,
  index: number,
): ChoiceParameterDefinition {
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
 * インライン選択肢を指定方向（-1: 上 / 1: 下）へ移動する
 */
export function moveInlineOption(
  param: ChoiceParameterDefinition,
  index: number,
  direction: -1 | 1,
): ChoiceParameterDefinition {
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

/**
 * 選択肢系パラメータ（radio / select）の有効な選択肢配列を解決する（リストセット＋追加項目を重複除去結合）
 */
export function resolveChoiceOptions(
  param: ChoiceParameterDefinition,
  listSets: readonly ListSetRecord[],
): readonly string[] {
  const listSetOptions =
    param.listSetId !== undefined
      ? (listSets.find((ls) => ls.id === param.listSetId)?.options ?? [])
      : [];
  const merged: string[] = [];
  const seen = new Set<string>();
  for (const opt of [...listSetOptions, ...param.inlineOptions]) {
    if (opt && !seen.has(opt)) {
      seen.add(opt);
      merged.push(opt);
    }
  }
  return merged;
}
