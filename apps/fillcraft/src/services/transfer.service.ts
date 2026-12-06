import type { FillCraftDatabase } from "../db/schema/database.schema";
import type { ParameterDefinition } from "../types/domain/template.type";
import type {
  ExportFullTemplateItem,
  ExportListSetItem,
  ExportTagItem,
  FullExportPayload,
  SingleTemplateExportPayload,
} from "../types/domain/transfer.type";

function remapParameters(
  parameters: readonly ParameterDefinition[],
  listSetIdMap: ReadonlyMap<number, number>,
): ParameterDefinition[] {
  return parameters.map((param) => {
    if (
      (param.type !== "radio" && param.type !== "select") ||
      param.listSetId === undefined
    ) {
      return { ...param };
    }
    return {
      ...param,
      listSetId: listSetIdMap.get(param.listSetId),
    };
  });
}

async function insertImportedTags(
  db: FillCraftDatabase,
  tags: readonly ExportTagItem[],
  now: Date,
): Promise<Map<number, number>> {
  const tagIdMap = new Map<number, number>();
  for (const tag of tags) {
    const newId = await db.tags.add({
      name: tag.name,
      colorVariant: tag.colorVariant,
      order: tag.order,
      createdAt: now,
      updatedAt: now,
    });
    if (tag.id !== undefined) {
      tagIdMap.set(tag.id, newId);
    }
  }
  return tagIdMap;
}

async function insertImportedListSets(
  db: FillCraftDatabase,
  listSets: readonly ExportListSetItem[],
  now: Date,
): Promise<Map<number, number>> {
  const listSetIdMap = new Map<number, number>();
  for (const ls of listSets) {
    const newId = await db.listSets.add({
      name: ls.name,
      options: [...ls.options],
      createdAt: now,
      updatedAt: now,
    });
    if (ls.id !== undefined) {
      listSetIdMap.set(ls.id, newId);
    }
  }
  return listSetIdMap;
}

async function insertImportedTemplates(
  db: FillCraftDatabase,
  templates: readonly ExportFullTemplateItem[],
  tagIdMap: ReadonlyMap<number, number>,
  listSetIdMap: ReadonlyMap<number, number>,
  now: Date,
): Promise<void> {
  for (const tpl of templates) {
    const mappedTags = tpl.tagIds
      .map((oldId) => tagIdMap.get(oldId))
      .filter((id): id is number => id !== undefined);
    await db.templates.add({
      title: tpl.title,
      content: tpl.content,
      tagIds: mappedTags,
      parameters: remapParameters(tpl.parameters, listSetIdMap),
      createdAt: now,
      updatedAt: now,
    });
  }
}

/**
 * 全量バックアップデータを IndexedDB へ洗い替え（全置換）インポートする
 */
export async function importFullBackup(
  db: FillCraftDatabase,
  payload: FullExportPayload,
): Promise<void> {
  await db.transaction("rw", db.tags, db.listSets, db.templates, async () => {
    await db.templates.clear();
    await db.tags.clear();
    await db.listSets.clear();

    const now = new Date();
    const tagIdMap = await insertImportedTags(db, payload.tags, now);
    const listSetIdMap = await insertImportedListSets(
      db,
      payload.listSets,
      now,
    );
    await insertImportedTemplates(
      db,
      payload.templates,
      tagIdMap,
      listSetIdMap,
      now,
    );
  });
}

/**
 * 定型文1本単位データをタグ未付与状態で IndexedDB へ追加インポートする
 */
export async function importSingleTemplate(
  db: FillCraftDatabase,
  payload: SingleTemplateExportPayload,
): Promise<number> {
  const now = new Date();
  return db.templates.add({
    title: payload.template.title,
    content: payload.template.content,
    tagIds: [],
    parameters: payload.template.parameters.map((p) => ({ ...p })),
    createdAt: now,
    updatedAt: now,
  });
}
