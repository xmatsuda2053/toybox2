import { db } from "@/db/schema/database.schema";
import type { CreateTagSetInput, TagSetRecord } from "@/db/models/tag.model";
import {
  normalizeTagIds,
  normalizeTagSetName,
  sortTagSetsByNameAsc,
} from "@/utils/tag.utils";
import { NamedResourceRepository } from "./base.repository";

/**
 * TagSet に対する CRUD およびバリデーションを制御するリポジトリ
 *
 * @export
 * @class TagSetsRepository
 * @extends {NamedResourceRepository<TagSetRecord>}
 */
export class TagSetsRepository extends NamedResourceRepository<TagSetRecord> {
  constructor() {
    super(db.tagSets, {
      label: "タグセット",
      normalizeName: normalizeTagSetName,
      sortRecords: sortTagSetsByNameAsc,
    });
  }

  /**
   * 新規タグセットを正規化・重複検証のうえ登録する。
   */
  public addTagSet = async (input: CreateTagSetInput): Promise<number> => {
    const name = await this.validateUniqueName(input.name);
    const now = new Date();
    return await this.add({
      name,
      description: (input.description ?? "").trim(),
      tagIds: normalizeTagIds(input.tagIds),
      createdAt: now,
      updatedAt: now,
    });
  };

  /**
   * 既存タグセットを正規化・重複検証のうえ更新する。
   */
  public updateTagSet = async (
    id: number,
    partial: Partial<Omit<TagSetRecord, "id">>,
  ): Promise<void> => {
    const updatePayload = await this.buildNamedUpdatePayload(id, partial);
    if (partial.tagIds !== undefined) {
      updatePayload.tagIds = normalizeTagIds(partial.tagIds);
    }

    await this.update(id, updatePayload);
  };

  /**
   * 指定したIDのタグセットを削除する。
   */
  public deleteTagSet = async (id: number): Promise<void> => {
    await this.delete(id);
  };
}
