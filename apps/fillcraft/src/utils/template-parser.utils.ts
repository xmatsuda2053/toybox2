import { PARAMETER_PLACEHOLDER_REGEX } from "../constants/template.constants";
import type { ParameterDefinition } from "../types/domain/template.type";

/**
 * 本文中から {{パラメータ名}} を出現順に重複除去して抽出する
 */
export function extractParameterNames(content: string): string[] {
  const regex = new RegExp(PARAMETER_PLACEHOLDER_REGEX.source, "g");
  const seen = new Set<string>();
  const names: string[] = [];

  let match = regex.exec(content);
  while (match !== null) {
    const name = match[1]?.trim() ?? "";
    if (name && !seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
    match = regex.exec(content);
  }

  return names;
}

/**
 * 指定名のパラメータに対するデフォルト定義（文字列・1行・箇条書きなし）を生成する
 */
export function createDefaultParameter(name: string): ParameterDefinition {
  return {
    name,
    type: "text",
    multiline: false,
    bulleted: false,
    defaultValue: "",
  };
}

/**
 * 本文内の {{パラメータ名}} 一覧と既存パラメータ設定を同期する
 */
export function syncParametersWithContent(
  content: string,
  existingParams: readonly ParameterDefinition[],
): ParameterDefinition[] {
  const existingMap = new Map<string, ParameterDefinition>();
  for (const param of existingParams) {
    existingMap.set(param.name, param);
  }

  const orderedNames = extractParameterNames(content);
  return orderedNames.map(
    (name) => existingMap.get(name) ?? createDefaultParameter(name),
  );
}
