import type {
  ParameterDefinition,
  TagColorVariant,
} from "../../types/domain/template.type";

/** タグの永続化エンティティ */
export interface TagRecord {
  id?: number;
  name: string;
  colorVariant: TagColorVariant;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

/** タグ新規作成時の入力型 */
export interface CreateTagInput {
  name: string;
  colorVariant: TagColorVariant;
  order: number;
}

/** リストセットの永続化エンティティ */
export interface ListSetRecord {
  id?: number;
  name: string;
  options: string[];
  createdAt: Date;
  updatedAt: Date;
}

/** リストセット新規作成時の入力型 */
export interface CreateListSetInput {
  name: string;
  options: string[];
}

/** 定型文テンプレートの永続化エンティティ */
export interface TemplateRecord {
  id?: number;
  title: string;
  content: string;
  tagIds: number[];
  parameters: ParameterDefinition[];
  createdAt: Date;
  updatedAt: Date;
}

/** 定型文テンプレート新規作成時の入力型 */
export interface CreateTemplateInput {
  title: string;
  content: string;
  tagIds: number[];
  parameters: ParameterDefinition[];
}
