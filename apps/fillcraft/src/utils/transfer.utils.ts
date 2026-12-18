import {
  FISCAL_YEAR_OUTPUT_FORMATS,
  TAG_COLOR_VARIANTS,
  TEXT_CASE_MODES,
} from "../constants/template.constants";
import type {
  ListSetRecord,
  TagRecord,
  TemplateRecord,
} from "../db/models/index";
import type {
  DateDefaultMode,
  DateOutputFormat,
  DateParameterDefinition,
  FiscalYearOutputFormat,
  FiscalYearParameterDefinition,
  ParameterDefinition,
  TagColorVariant,
  TextCaseMode,
  TextParameterDefinition,
} from "../types/domain/template.type";
import type {
  ExportFullTemplateItem,
  ExportListSetItem,
  ExportTagItem,
  FullExportPayload,
  SingleTemplateExportPayload,
  TransferPayload,
} from "../types/domain/transfer.type";
import { resolveChoiceOptions } from "./parameter-editor.utils";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback: string = ""): string {
  return typeof value === "string" ? value : fallback;
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function readNumberArray(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is number => typeof item === "number" && Number.isFinite(item),
  );
}

function normalizeTagColor(value: unknown): TagColorVariant {
  if (
    typeof value === "string" &&
    (TAG_COLOR_VARIANTS as readonly string[]).includes(value)
  ) {
    return value as TagColorVariant;
  }
  return "neutral";
}

function normalizeDateMode(value: unknown): DateDefaultMode {
  return value === "empty" ? "empty" : "today";
}

function normalizeDateOutputFormat(value: unknown): DateOutputFormat {
  if (value === "japanese" || value === "compact") {
    return value;
  }
  return "western";
}

function normalizeFiscalYearOutputFormat(
  value: unknown,
): FiscalYearOutputFormat {
  if (
    typeof value === "string" &&
    (FISCAL_YEAR_OUTPUT_FORMATS as readonly string[]).includes(value)
  ) {
    return value as FiscalYearOutputFormat;
  }
  return "western";
}

function parseFiscalYearParameter(
  name: string,
  raw: Record<string, unknown>,
): FiscalYearParameterDefinition {
  return {
    name,
    type: "fiscalYear",
    fiscalYearOutputFormat: normalizeFiscalYearOutputFormat(
      raw.fiscalYearOutputFormat,
    ),
    fullwidth: raw.fullwidth === true,
  };
}

function normalizeTextCaseMode(value: unknown): TextCaseMode {
  if (
    typeof value === "string" &&
    (TEXT_CASE_MODES as readonly string[]).includes(value)
  ) {
    return value as TextCaseMode;
  }
  return "default";
}

function readPositiveInt(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    return undefined;
  }
  return value;
}

function readNonNegativeInt(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return undefined;
  }
  return value;
}

function parseDateParameter(
  name: string,
  type: "date" | "datetime",
  raw: Record<string, unknown>,
): DateParameterDefinition {
  const dateParam: DateParameterDefinition = {
    name,
    type,
    dateDefaultMode: normalizeDateMode(raw.dateDefaultMode),
    dateOutputFormat: normalizeDateOutputFormat(raw.dateOutputFormat),
  };
  if (raw.includeWeekday === false) {
    dateParam.includeWeekday = false;
  }
  if (raw.bulleted === true) {
    dateParam.bulleted = true;
  }
  if (raw.rangeEnabled === true) {
    dateParam.rangeEnabled = true;
  }
  const rangeDays = readNonNegativeInt(raw.rangeDays);
  if (rangeDays !== undefined) {
    dateParam.rangeDays = rangeDays;
  }
  const rangeHours = readNonNegativeInt(raw.rangeHours);
  if (rangeHours !== undefined) {
    dateParam.rangeHours = rangeHours;
  }
  return dateParam;
}

function parseTextParameter(
  name: string,
  raw: Record<string, unknown>,
): TextParameterDefinition {
  const autoWrapLength = readPositiveInt(raw.autoWrapLength);
  const leadingSpaceLength = readPositiveInt(raw.leadingSpaceLength);
  const multiline = Boolean(raw.multiline);
  const result: TextParameterDefinition = {
    name,
    type: "text",
    multiline,
    bulleted: multiline && Boolean(raw.bulleted),
    defaultValue: readString(raw.defaultValue),
    textCaseMode: normalizeTextCaseMode(raw.textCaseMode),
    commaSeparated: raw.commaSeparated === true,
    autoWrapEnabled:
      raw.autoWrapEnabled === true && autoWrapLength !== undefined,
    leadingSpaceEnabled:
      raw.leadingSpaceEnabled === true && leadingSpaceLength !== undefined,
  };
  if (autoWrapLength !== undefined) {
    result.autoWrapLength = autoWrapLength;
  }
  if (leadingSpaceLength !== undefined) {
    result.leadingSpaceLength = leadingSpaceLength;
  }
  return result;
}

function parseParameterDefinition(raw: unknown): ParameterDefinition | null {
  if (!isRecord(raw)) return null;
  const name = readString(raw.name).trim();
  if (!name) return null;

  const type = raw.type;
  if (type === "radio" || type === "select") {
    return {
      name,
      type,
      listSetId:
        typeof raw.listSetId === "number" && Number.isFinite(raw.listSetId)
          ? raw.listSetId
          : undefined,
      inlineOptions: readStringArray(raw.inlineOptions),
      defaultValue: readString(raw.defaultValue),
    };
  }
  if (type === "date" || type === "datetime") {
    return parseDateParameter(name, type, raw);
  }
  if (type === "fiscalYear") {
    return parseFiscalYearParameter(name, raw);
  }
  return parseTextParameter(name, raw);
}

function parseParameterArray(raw: unknown): ParameterDefinition[] {
  if (!Array.isArray(raw)) return [];
  const result: ParameterDefinition[] = [];
  for (const item of raw) {
    const parsed = parseParameterDefinition(item);
    if (parsed) result.push(parsed);
  }
  return result;
}

/**
 * 外部リストセット参照を inlineOptions へ自己完結展開したパラメータ配列を返す
 */
export function normalizeImportedParameters(
  parameters: readonly ParameterDefinition[],
  listSets: readonly ListSetRecord[],
): ParameterDefinition[] {
  return parameters.map((param) => {
    if (param.type !== "radio" && param.type !== "select") {
      return { ...param };
    }
    const mergedOptions = [...resolveChoiceOptions(param, listSets)];
    return {
      name: param.name,
      type: param.type,
      inlineOptions: mergedOptions,
      defaultValue: param.defaultValue,
    };
  });
}

/**
 * 全量エクスポート用 JSON ペイロードを構築する
 */
export function buildFullExportPayload(
  tags: readonly TagRecord[],
  listSets: readonly ListSetRecord[],
  templates: readonly TemplateRecord[],
  now: Date = new Date(),
): FullExportPayload {
  return {
    kind: "fillcraft-full",
    version: 1,
    exportedAt: now.toISOString(),
    tags: tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      colorVariant: tag.colorVariant,
      order: tag.order,
    })),
    listSets: listSets.map((ls) => ({
      id: ls.id,
      name: ls.name,
      options: [...ls.options],
    })),
    templates: templates.map((tpl) => ({
      title: tpl.title,
      content: tpl.content,
      tagIds: [...tpl.tagIds],
      parameters: tpl.parameters.map((p) => ({ ...p })),
    })),
  };
}

/**
 * 定型文1本単位エクスポート用 JSON ペイロードを構築する（タグ除外・選択肢自己完結）
 */
export function buildSingleTemplateExportPayload(
  template: TemplateRecord,
  listSets: readonly ListSetRecord[],
  now: Date = new Date(),
): SingleTemplateExportPayload {
  return {
    kind: "fillcraft-template",
    version: 1,
    exportedAt: now.toISOString(),
    template: {
      title: template.title,
      content: template.content,
      parameters: normalizeImportedParameters(template.parameters, listSets),
    },
  };
}

function parseFullPayload(raw: Record<string, unknown>): FullExportPayload {
  if (
    !Array.isArray(raw.tags) ||
    !Array.isArray(raw.listSets) ||
    !Array.isArray(raw.templates)
  ) {
    throw new Error("全量インポートデータの必須フィールドが不足しています");
  }
  const tags: ExportTagItem[] = raw.tags.filter(isRecord).map((tag, idx) => ({
    id: typeof tag.id === "number" ? tag.id : undefined,
    name: readString(tag.name, `タグ${idx + 1}`),
    colorVariant: normalizeTagColor(tag.colorVariant),
    order: typeof tag.order === "number" ? tag.order : idx + 1,
  }));
  const listSets: ExportListSetItem[] = raw.listSets
    .filter(isRecord)
    .map((ls, idx) => ({
      id: typeof ls.id === "number" ? ls.id : undefined,
      name: readString(ls.name, `リストセット${idx + 1}`),
      options: readStringArray(ls.options),
    }));
  const templates: ExportFullTemplateItem[] = raw.templates
    .filter(isRecord)
    .map((tpl) => ({
      title: readString(tpl.title, "無題の定型文"),
      content: readString(tpl.content),
      tagIds: readNumberArray(tpl.tagIds),
      parameters: parseParameterArray(tpl.parameters),
    }));

  return {
    kind: "fillcraft-full",
    version: 1,
    exportedAt: readString(raw.exportedAt, new Date().toISOString()),
    tags,
    listSets,
    templates,
  };
}

function parseSinglePayload(
  raw: Record<string, unknown>,
): SingleTemplateExportPayload {
  if (!isRecord(raw.template)) {
    throw new Error("定型文1本単位データの template 定義が見つかりません");
  }
  const tpl = raw.template;
  const listSets: ListSetRecord[] = Array.isArray(raw.listSets)
    ? raw.listSets.filter(isRecord).map((ls) => ({
        id: typeof ls.id === "number" ? ls.id : undefined,
        name: readString(ls.name),
        options: readStringArray(ls.options),
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
    : [];

  return {
    kind: "fillcraft-template",
    version: 1,
    exportedAt: readString(raw.exportedAt, new Date().toISOString()),
    template: {
      title: readString(tpl.title, "無題の定型文"),
      content: readString(tpl.content),
      parameters: normalizeImportedParameters(
        parseParameterArray(tpl.parameters),
        listSets,
      ),
    },
  };
}

/**
 * インポート用 JSON テキストを検証・パースして正規化ペイロードを返す
 */
export function parseTransferImportJson(jsonText: string): TransferPayload {
  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    throw new Error("JSON ファイルの構文が正しくありません");
  }
  if (!isRecord(raw) || raw.version !== 1) {
    throw new Error("サポートされていないエクスポート形式です");
  }
  if (raw.kind === "fillcraft-full") {
    return parseFullPayload(raw);
  }
  if (raw.kind === "fillcraft-template") {
    return parseSinglePayload(raw);
  }
  throw new Error("FillCraft 用のデータ種別（kind）が不正です");
}
