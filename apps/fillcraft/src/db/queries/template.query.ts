import type { FillCraftDatabase } from "../schema/database.schema";
import type { TemplateRecord } from "../models/index";
import type {
  ParameterDefinition,
  TemplateFilterOptions,
} from "../../types/domain/template.type";
import { sortTemplatesByFirstTagAndTitle } from "../../utils/sort.utils";

function matchesKeyword(
  template: TemplateRecord,
  normalizedQuery: string,
): boolean {
  if (template.title.toLowerCase().includes(normalizedQuery)) return true;
  if (template.content.toLowerCase().includes(normalizedQuery)) return true;
  return template.parameters.some((param) =>
    param.name.toLowerCase().includes(normalizedQuery),
  );
}

function matchesTemplateFilter(
  template: TemplateRecord,
  filter: TemplateFilterOptions,
): boolean {
  if (filter.uncategorizedOnly && template.tagIds.length > 0) {
    return false;
  }
  if (filter.tagIds && filter.tagIds.length > 0) {
    const hasAllTags = filter.tagIds.every((tagId) =>
      template.tagIds.includes(tagId),
    );
    if (!hasAllTags) return false;
  }
  const normalizedQuery = filter.keyword?.trim().toLowerCase() ?? "";
  if (normalizedQuery && !matchesKeyword(template, normalizedQuery)) {
    return false;
  }
  return true;
}

function fallbackParameterListSet(
  param: ParameterDefinition,
  listSetId: number,
  fallbackOptions: readonly string[],
): { param: ParameterDefinition; changed: boolean } {
  if (
    (param.type !== "radio" && param.type !== "select") ||
    param.listSetId !== listSetId
  ) {
    return { param, changed: false };
  }
  const merged = Array.from(
    new Set([...fallbackOptions, ...param.inlineOptions]),
  );
  return {
    param: {
      ...param,
      listSetId: undefined,
      inlineOptions: merged,
    },
    changed: true,
  };
}

/**
 * 複数テーブル横断の検索・整合性削除クエリを提供するクラス
 */
export class TemplateQuery {
  constructor(private readonly db: FillCraftDatabase) {}

  /** クエリが接続している Dexie データベースインスタンスを取得する */
  public get database(): FillCraftDatabase {
    return this.db;
  }

  /** タグ絞り込み・未分類・キーワード検索条件に一致するテンプレートを未分類先頭・第1タグ名昇順・テンプレート名昇順で取得する */
  public async findByFilter(
    filter: TemplateFilterOptions = {},
  ): Promise<TemplateRecord[]> {
    const [allTemplates, allTags] = await Promise.all([
      this.db.templates.toArray(),
      this.db.tags.toArray(),
    ]);
    const matched = allTemplates.filter((template) =>
      matchesTemplateFilter(template, filter),
    );
    return sortTemplatesByFirstTagAndTitle(matched, allTags);
  }

  /** タグを削除し、該当タグを参照している全テンプレートの tagIds から切り離す */
  public async deleteTagAndDetachFromTemplates(tagId: number): Promise<void> {
    await this.db.transaction(
      "rw",
      this.db.tags,
      this.db.templates,
      async () => {
        await this.db.tags.delete(tagId);
        const affected = await this.db.templates
          .where("tagIds")
          .equals(tagId)
          .toArray();
        const now = new Date();
        for (const template of affected) {
          if (template.id === undefined) continue;
          await this.db.templates.update(template.id, {
            tagIds: template.tagIds.filter((id) => id !== tagId),
            updatedAt: now,
          });
        }
      },
    );
  }

  /** リストセットを削除し、参照中パラメータを inline 選択肢へ安全に展開する */
  public async deleteListSetAndFallbackParameters(
    listSetId: number,
  ): Promise<void> {
    await this.db.transaction(
      "rw",
      this.db.listSets,
      this.db.templates,
      async () => {
        const listSet = await this.db.listSets.get(listSetId);
        const fallbackOptions = listSet?.options ?? [];
        await this.db.listSets.delete(listSetId);

        const templates = await this.db.templates.toArray();
        const now = new Date();
        for (const template of templates) {
          if (template.id === undefined) continue;
          const mapped = template.parameters.map((param) =>
            fallbackParameterListSet(param, listSetId, fallbackOptions),
          );
          if (!mapped.some((entry) => entry.changed)) continue;
          await this.db.templates.update(template.id, {
            parameters: mapped.map((entry) => entry.param),
            updatedAt: now,
          });
        }
      },
    );
  }
}
