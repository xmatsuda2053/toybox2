import { db } from "@/db/schema/database.schema";
import type { CreateTagInput, TagRecord } from "@/db/models/tag.model";
import {
  normalizeTagName,
  normalizeTagVariant,
  sortTagsByNameAsc,
} from "@/utils/tag.utils";
import { NamedResourceRepository } from "./base.repository";

/**
 * Tag に対する CRUD および関連タスクの整合性維持を制御するリポジトリ
 *
 * @export
 * @class TagsRepository
 * @extends {NamedResourceRepository<TagRecord>}
 */
export class TagsRepository extends NamedResourceRepository<TagRecord> {
  constructor() {
    super(db.tags, {
      label: "タグ",
      normalizeName: normalizeTagName,
      sortRecords: sortTagsByNameAsc,
    });
  }

  /**
   * 新規タグを正規化・重複検証のうえ登録する。
   */
  public addTag = async (input: CreateTagInput): Promise<number> => {
    const name = await this.validateUniqueName(input.name);
    const now = new Date();
    return await this.add({
      name,
      description: (input.description ?? "").trim(),
      variant: normalizeTagVariant(input.variant),
      createdAt: now,
      updatedAt: now,
    });
  };

  /**
   * 既存タグを正規化・重複検証のうえ更新する。
   */
  public updateTag = async (
    id: number,
    partial: Partial<Omit<TagRecord, "id">>,
  ): Promise<void> => {
    const updatePayload = await this.buildNamedUpdatePayload(id, partial);
    if (partial.variant !== undefined) {
      updatePayload.variant = normalizeTagVariant(partial.variant);
    }

    await this.update(id, updatePayload);
  };

  /**
   * 指定したタグIDが紐づいているタスクの件数を取得する。
   */
  public getTaskUsageCount = async (tagId: number): Promise<number> => {
    return await db.tasks.where("tagIds").equals(tagId).count();
  };

  /**
   * 指定テーブル内の対象タグID保持レコードから tagId を除去する共通ヘルパー
   */
  private async removeTagIdFromRecords(
    table: typeof db.tasks | typeof db.tagSets,
    tagId: number,
  ): Promise<void> {
    const records = await table.where("tagIds").equals(tagId).toArray();
    for (const record of records) {
      if (record.id === undefined) continue;
      const nextTagIds = (record.tagIds ?? []).filter((id) => id !== tagId);
      await table.update(record.id, { tagIds: nextTagIds });
    }
  }

  /**
   * 指定したタグを削除し、該当タグを保持する全タスクおよび全タグセットの tagIds からも対象IDを一括除去する。
   */
  public deleteTagWithCleanup = async (tagId: number): Promise<void> => {
    await db.transaction("rw", db.tags, db.tasks, db.tagSets, async () => {
      await db.tags.delete(tagId);
      await this.removeTagIdFromRecords(db.tasks, tagId);
      await this.removeTagIdFromRecords(db.tagSets, tagId);
    });
  };
}
