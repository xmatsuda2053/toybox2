import type { ParameterDefinition, TagColorVariant } from "./template.type";

/** エクスポート用タグ項目 */
export interface ExportTagItem {
  id?: number;
  name: string;
  colorVariant: TagColorVariant;
  order: number;
}

/** エクスポート用リストセット項目 */
export interface ExportListSetItem {
  id?: number;
  name: string;
  options: string[];
}

/** 全量エクスポート用テンプレート項目 */
export interface ExportFullTemplateItem {
  title: string;
  content: string;
  tagIds: number[];
  parameters: ParameterDefinition[];
}

/** 1本単位エクスポート用テンプレート項目（タグ情報なし） */
export interface ExportSingleTemplateItem {
  title: string;
  content: string;
  parameters: ParameterDefinition[];
}

/** 全量エクスポート JSON ペイロード */
export interface FullExportPayload {
  kind: "fillcraft-full";
  version: 1;
  exportedAt: string;
  tags: ExportTagItem[];
  listSets: ExportListSetItem[];
  templates: ExportFullTemplateItem[];
}

/** 定型文1本単位エクスポート JSON ペイロード */
export interface SingleTemplateExportPayload {
  kind: "fillcraft-template";
  version: 1;
  exportedAt: string;
  template: ExportSingleTemplateItem;
}

/** インポート／エクスポート統合ペイロード型 */
export type TransferPayload = FullExportPayload | SingleTemplateExportPayload;
