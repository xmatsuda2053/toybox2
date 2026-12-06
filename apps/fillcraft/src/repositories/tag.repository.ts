import type { FillCraftDatabase } from "../db/schema/database.schema";
import type { CreateTagInput, TagRecord } from "../db/models/index";

/**
 * タグテーブル（tags）の単一テーブル CRUD を担当するリポジトリ
 */
export class TagRepository {
  constructor(private readonly db: FillCraftDatabase) {}

  /** 全タグを order 昇順・id 昇順で取得する */
  public async getAll(): Promise<TagRecord[]> {
    const rows = await this.db.tags.orderBy("order").toArray();
    return rows.sort((a, b) => a.order - b.order || (a.id ?? 0) - (b.id ?? 0));
  }

  /** ID 指定でタグを取得する */
  public async getById(id: number): Promise<TagRecord | undefined> {
    return this.db.tags.get(id);
  }

  /** タグを新規追加し、採番された ID を返す */
  public async add(input: CreateTagInput): Promise<number> {
    const now = new Date();
    return this.db.tags.add({
      ...input,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** 指定 ID のタグを部分更新する */
  public async update(
    id: number,
    changes: Partial<CreateTagInput>,
  ): Promise<number> {
    return this.db.tags.update(id, {
      ...changes,
      updatedAt: new Date(),
    });
  }

  /** 指定 ID のタグを削除する */
  public async delete(id: number): Promise<void> {
    await this.db.tags.delete(id);
  }
}
